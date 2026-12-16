import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { aplicarMigracoes } from '../../src/server/banco';

test('aplica a migração de habilidades em uma conexão aberta e preserva os dados anteriores', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'eduevo-migracoes-'));
  const copiar = (nome: string) => copyFileSync(join('db', 'migrations', nome), join(pasta, nome));
  const db = new DatabaseSync(':memory:');
  const aplicadas = new Set<string>();
  try {
    copiar('001_inicial.sql');
    copiar('002_acesso.sql');
    db.exec('CREATE TABLE migrations (nome TEXT PRIMARY KEY)');
    aplicarMigracoes(db, aplicadas, pasta);
    db.exec("INSERT INTO usuarios(login, senha) VALUES ('teste', 'fixture')");
    db.exec("INSERT INTO edicoes(escola, ano_letivo, ano_escolar, numero, versao_matriz) VALUES ('Teste', 2026, 8, 1, 'Manual')");
    assert.throws(() => db.prepare('SELECT * FROM habilidades_agregadas'), /no such table/);

    copiar('003_habilidades_agregadas.sql');
    aplicarMigracoes(db, aplicadas, pasta);
    db.prepare('INSERT INTO habilidades_agregadas VALUES (?, ?)').run(1, '[{"turma":"8A"}]');
    aplicarMigracoes(db, new Set(), pasta);

    assert.equal(db.prepare("SELECT json_extract(grupos, '$[0].turma') AS turma FROM habilidades_agregadas").get()?.turma, '8A');
    assert.equal(db.prepare('SELECT login FROM usuarios').get()?.login, 'teste');
    assert.equal(db.prepare('SELECT count(*) AS total FROM migrations').get()?.total, 3);
  } finally {
    db.close();
    for (const nome of ['001_inicial.sql', '002_acesso.sql', '003_habilidades_agregadas.sql']) {
      rmSync(join(pasta, nome), { force: true });
    }
    rmdirSync(pasta);
  }
});
