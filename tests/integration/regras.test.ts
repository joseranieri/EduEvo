import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { revisar, metaSchema } from '../../src/modules/importacao/csv';
import { desempenho, estatistica, faixa } from '../../src/modules/indicadores/calcular';
import { obterCatalogo } from '../../src/modules/matematica/catalogo';

const meta = metaSchema.parse({ escola: 'A', titulo:'Teste', ano_letivo:2026, ano_escolar:8, numero:1,
  maximo:1, colunaRef:'estudante_ref', colunaTurma:'turma', modo:'manual',
  mapa:'{"q01":{"habilidade":"MAT-01"},"q02":{"habilidade":"MAT-02","maximo":10},"q03":{"habilidade":"MAT-01","maximo":100}}' });

test('os exemplos preservam ausência, zero e as escalas declaradas', () => {
  const result = revisar(readFileSync('examples/notas.csv'), meta, []);
  assert.equal(result.totalErros, 0);
  assert.deepEqual(result.cobertura, [3,3,2]);
  const itens = result.questoes.map((q,i) => {
    const values = result.registros.flatMap((row) => row.notas[i] === null ? [] : [row.notas[i]]);
    return { habilidade:q.habilidade, percentual: estatistica(values).media! / q.maximo * 100 };
  });
  assert.equal(desempenho(itens).percentual?.toFixed(2), '58.89');
  assert.equal(faixa(50), 'Intermediário');
  assert.equal(faixa(70), 'Adequado');
  assert.equal(estatistica([5]).desvio, null);
});

test('as oito matrizes conservam 26 questões e a numeração por bloco', () => {
  for (let n = 1; n <= 8; n++) {
    const items = obterCatalogo(8,n);
    assert.equal(items.length,26);
    assert.equal(new Set(items.map((q) => q.questao)).size,26);
  }
  const catalogo = obterCatalogo(8,1);
  const bytes = new TextEncoder().encode('estudante_ref;turma;B2Q01;cpf\nE01;A;1;000');
  const result = revisar(bytes,{ ...meta, mapa:'' },catalogo);
  assert.equal(result.totalErros,0);
  assert.equal(result.questoes[0].questao,'Q14');
  assert.deepEqual(result.qualidade.ignoradas,[4]);
});

test('duplicidade e notas inválidas impedem a carga', () => {
  const bytes = new TextEncoder().encode('estudante_ref;turma;q01\nE01;A;2\nE01;A;0');
  const result = revisar(bytes,{ ...meta, mapa:'' },[]);
  assert.equal(result.totalErros,2);
  assert.equal(result.qualidade.duplicados,1);
});

test('SQLite aplica limites, vínculos e unicidade da edição', () => {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('db/migrations/001_inicial.sql','utf8').replace(/^\uFEFF/,''));
  db.exec(readFileSync('db/migrations/002_acesso.sql','utf8'));
  db.exec("INSERT INTO edicoes(id,escola,ano_letivo,ano_escolar,numero,versao_matriz) VALUES (1,'A',2026,8,1,'x')");
  db.exec("INSERT INTO questoes(edicao,questao,maximo) VALUES (1,'Q01',1)");
  db.exec("INSERT INTO participacoes VALUES (1,'E01','A')");
  assert.throws(() => db.exec("INSERT INTO notas VALUES (1,'E01','Q01',1,2)"));
  assert.throws(() => db.exec("INSERT INTO notas VALUES (1,'E01','Q01',2,1)"));
  assert.throws(() => db.exec("INSERT INTO notas VALUES (1,'E02','Q01',1,1)"));
  assert.throws(() => db.exec("INSERT INTO edicoes(escola,ano_letivo,ano_escolar,numero,versao_matriz) VALUES ('A',2026,8,1,'x')"));
  db.close();
});
