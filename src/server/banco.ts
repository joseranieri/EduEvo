import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { drizzle } from 'drizzle-orm/node-sqlite';

let connection: { sqlite: DatabaseSync; orm: ReturnType<typeof drizzle> } | undefined;

export function banco() {
  if (connection) return connection;
  const path = resolve(/* turbopackIgnore: true */ process.env.EDUEVO_DB || 'data/eduevo.sqlite');
  mkdirSync(dirname(path), { recursive: true });
  const sqlite = new DatabaseSync(path);
  try {
    sqlite.exec('PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL');
    sqlite.exec('CREATE TABLE IF NOT EXISTS migrations (nome TEXT PRIMARY KEY)');
    const folder = resolve('db/migrations');
    for (const file of readdirSync(folder).filter((name) => name.endsWith('.sql')).sort()) {
      transacao(sqlite, () => {
        if (sqlite.prepare('SELECT 1 FROM migrations WHERE nome=?').get(file)) return;
        const script = readFileSync(resolve(folder, file), 'utf8').replace(/^\uFEFF/, '')
          .split(/\r?\n/).filter((line) => !/^(PRAGMA foreign_keys|BEGIN;|COMMIT;)/.test(line.trim())).join('\n');
        sqlite.exec(script);
        sqlite.prepare('INSERT INTO migrations VALUES (?)').run(file);
      });
    }
    connection = { sqlite, orm: drizzle({ client: sqlite }) };
    return connection;
  } catch (error) {
    sqlite.close();
    throw error;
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


