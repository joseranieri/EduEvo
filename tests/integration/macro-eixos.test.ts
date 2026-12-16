import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularMacroEixos, classificarDescritor } from '../../src/modules/matematica/macro-eixos';
import { edicoesMatriz, obterCatalogo } from '../../src/modules/matematica/catalogo';
import { histograma } from '../../src/modules/indicadores/calcular';

test('classifica os descritores dos oito simulados pelos dois eixos da matriz', () => {
  const itens = edicoesMatriz.flatMap((edicao) => obterCatalogo(8, edicao));
  assert.equal(itens.filter((item) => classificarDescritor(item.habilidade)?.macro.id === 'conceitos').length, 117);
  assert.equal(itens.filter((item) => classificarDescritor(item.habilidade)?.macro.id === 'problemas').length, 91);
  assert.equal(classificarDescritor('9A.2.3')?.unidade, 'Álgebra');
  assert.equal(classificarDescritor('MAT-01'), null);
});

test('cada descritor tem o mesmo peso e a ausência de notas gera lacuna', () => {
  const eixos = calcularMacroEixos([
    { habilidade: '9N1.5.A', percentual: 0 },
    { habilidade: '9N1.5.A', percentual: 20 },
    { habilidade: '9N1.6', percentual: 100 },
    { habilidade: '9N2.1', percentual: null },
    { habilidade: 'MAT-01', percentual: 100 },
  ]);
  assert.deepEqual(eixos.map(({ id, percentual, habilidades }) => [id, percentual, habilidades]),
    [['conceitos', 55, 2], ['problemas', null, 0]]);
});

test('histograma conserva frequências e inclui o limite máximo na última faixa', () => {
  const faixas = histograma([0, 1, 2, 9, 10], 10);
  assert.equal(faixas.reduce((total, faixa) => total + faixa.valor, 0), 5);
  assert.equal(faixas[0].valor, 1);
  assert.equal(faixas[9].valor, 2);
});
