import matriz from './saeb-2026.json';

const unidades: Record<string, string> = {
  N: 'Números', A: 'Álgebra', G: 'Geometria', M: 'Grandezas e medidas', E: 'Probabilidade e estatística',
};
export const edicoesMatriz = Object.keys(matriz).map(Number);

export function obterCatalogo(ano: number, edicao: number) {
  if (ano !== 8 || !edicoesMatriz.includes(edicao)) return [];
  return matriz[String(edicao) as keyof typeof matriz].map((row) => {
    const numero = row.bloco === 2 && row.numero <= 13 ? row.numero + 13 : row.numero;
    return {
      questao: 'Q' + String(numero).padStart(2, '0'),
      origem: 'B' + row.bloco + 'Q' + String(row.numero).padStart(2, '0'),
      bloco: row.bloco, numeroOriginal: row.numero, habilidade: row.codigo,
      unidade: unidades[row.codigo[1]], descricao: row.descricao,
      eixo: /^9[A-Z]\.?1/.test(row.codigo) ? 'Compreender e aplicar conceitos e procedimentos' : 'Resolver problemas e argumentar',
      gabarito: row.gabarito,
    };
  });
}

