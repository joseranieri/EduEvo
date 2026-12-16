import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { drizzle } from 'drizzle-orm/node-sqlite';

type Conexao = { sqlite: DatabaseSync; orm: ReturnType<typeof drizzle>; migracoes: Set<string> };
let connection: Conexao | undefined;

export function banco() {
  if (connection) {
    // O Next pode manter esta conexão aberta ao adicionar uma migração durante o desenvolvimento.
    if (process.env.NODE_ENV === 'development') {
      aplicarMigracoes(connection.sqlite, connection.migracoes);
    }
    return connection;
  }
  const path = resolve(/* turbopackIgnore: true */ process.env.EDUEVO_DB || 'data/eduevo.sqlite');
  mkdirSync(dirname(path), { recursive: true });
  const sqlite = new DatabaseSync(path);
  try {
    sqlite.exec('PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL');
    sqlite.exec('CREATE TABLE IF NOT EXISTS migrations (nome TEXT PRIMARY KEY)');
    const migracoes = new Set(sqlite.prepare('SELECT nome FROM migrations').all().map(({ nome }) => String(nome)));
    aplicarMigracoes(sqlite, migracoes);
    connection = { sqlite, orm: drizzle({ client: sqlite }), migracoes };
    return connection;
  } catch (error) {
    sqlite.close();
    throw error;
  }
}

export function aplicarMigracoes(sqlite: DatabaseSync, aplicadas: Set<string>, pasta = resolve('db/migrations')) {
  for (const arquivo of readdirSync(/* turbopackIgnore: true */ pasta).filter((nome) => nome.endsWith('.sql')).sort()) {
    if (aplicadas.has(arquivo)) continue;
    transacao(sqlite, () => {
      // Reconfere após obter o bloqueio de escrita, pois outro processo pode ter aplicado o arquivo.
      if (sqlite.prepare('SELECT 1 FROM migrations WHERE nome=?').get(arquivo)) return;
      const script = readFileSync(/* turbopackIgnore: true */ resolve(pasta, arquivo), 'utf8').replace(/^\uFEFF/, '')
        .split(/\r?\n/).filter((line) => !/^(PRAGMA foreign_keys|BEGIN;|COMMIT;)/.test(line.trim())).join('\n');
      sqlite.exec(script);
      sqlite.prepare('INSERT INTO migrations VALUES (?)').run(arquivo);
    });
    aplicadas.add(arquivo);
  }
}

export function transacao<T>(sqlite: DatabaseSync, operation: () => T): T {
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    const result = operation();
    sqlite.exec('COMMIT');
    return result;
  } catch (error) {
    sqlite.exec('ROLLBACK');
    throw error;
  }
}


