import assert from 'node:assert/strict';
import { test } from 'node:test';
import { revisarHabilidades } from '../../src/modules/importacao/habilidades';

function arquivo(linhas: string[]) {
  return new TextEncoder().encode(
    ';Avaliacao;Escola;Turma;Aluno;Nota;Padrao;9N1.5.A;9N1.5.B\n' + linhas.join('\n'),
  );
}

test('agrega percentuais e descarta identificadores e combinações reveladoras', () => {
  const notas = ['0', '0', '25,5', '25,5', '50', '50', '75', '75', '100%', '100'];
  const linhas = notas.map((nota, i) =>
    [i + 1, 'Teste', 'Escola fictícia', '8A', 'Nome reservado ' + i, '8,5', 'Padrão reservado', nota, '100'].join(';'));
  linhas.push('11;Teste;Escola fictícia;8B;Nome reservado;9;Padrão reservado;100;100');
  const resultado = revisarHabilidades(arquivo(linhas));
  assert.equal(resultado.totalErros, 0);
  assert.deepEqual(resultado.grupos, [{ turma: '8A', quantidade: 10, habilidades: [{ codigo: '9N1.5.A', media: 50, validas: 10 }] }]);
  assert.equal(resultado.suprimidas, 3);
  assert.doesNotMatch(JSON.stringify(resultado), /reservado|Escola fictícia|8B/);
});

test('rejeita escalas inválidas, índices repetidos e avaliações misturadas', () => {
  const resultado = revisarHabilidades(arquivo([
    '1;Teste;Escola;8A;Aluno A;8;Padrão;101;0',
    '1;Outro teste;Escola;8A;Aluno B;8;Padrão;50;0',
  ]));
  assert.equal(resultado.totalErros, 3);
  assert.equal(resultado.duplicados, 1);
});
