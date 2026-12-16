import Papa from 'papaparse';
import { decodificar, normalizar } from './csv';

export const VERSAO_HABILIDADES = 'Habilidades agregadas v1';
const minimo = 5;
const descritor = /^\d{1,2}[A-Z]\.?[12]\.\d+(?:\.[A-Z])?$/;
export type TurmaAgregada = {
  turma: string;
  quantidade: number;
  habilidades: { codigo: string; media: number; validas: number }[];
};

export function revisarHabilidades(bytes: Uint8Array) {
  const parsed = Papa.parse<string[]>(decodificar(bytes), {
    skipEmptyLines: 'greedy', delimitersToGuess: [';', ',', '\t', '|'],
  });
  const [cabecalho = [], ...linhas] = parsed.data;
  const colunas = cabecalho.map(normalizar);
  const turmaIndex = colunas.indexOf('turma');
  const escolaIndex = colunas.indexOf('escola');
  const avaliacaoIndex = colunas.indexOf('avaliacao');
  const habilidades = colunas.flatMap((coluna, index) => {
    const codigo = coluna.toUpperCase();
    return descritor.test(codigo) ? [{ codigo, index }] : [];
  });
  const erros: string[] = [];
  let totalErros = 0;
  function erro(mensagem: string) {
    totalErros++;
    if (erros.length < 40) erros.push(mensagem);
  }
  if (parsed.errors.length || !linhas.length || linhas.length > 20_000 || colunas.length > 250 ||
      new Set(colunas).size !== colunas.length || colunas.slice(1).includes('')) {
    erro('CSV inválido, cabeçalhos repetidos ou limites do formato excedidos.');
  }
  if ([turmaIndex, escolaIndex, avaliacaoIndex].some((index) => index < 0) || !habilidades.length) {
    erro('O formato requer Avaliação, Escola, Turma e pelo menos uma coluna com código de habilidade.');
  }
  const turmas = new Map<string, { quantidade: number; valores: number[][] }>();
  const escolas = new Set<string>();
  const avaliacoes = new Set<string>();
  const indices = new Set<string>();
  let duplicados = 0;
  for (const [posicao, linha] of linhas.entries()) {
    if (totalErros && (turmaIndex < 0 || escolaIndex < 0 || avaliacaoIndex < 0)) break;
    if (linha.length !== colunas.length) {
      erro('Quantidade de campos inválida no registro ' + (posicao + 2) + '.');
      continue;
    }
    const turma = linha[turmaIndex]?.trim();
    const escola = linha[escolaIndex]?.trim();
    const avaliacao = linha[avaliacaoIndex]?.trim();
    if (!turma || turma.length > 100 || !escola || !avaliacao) {
      erro('Turma, escola ou avaliação inválida no registro ' + (posicao + 2) + '.');
      continue;
    }
    escolas.add(escola);
    avaliacoes.add(avaliacao);
    if (colunas[0] === '' && linha[0].trim()) {
      const indice = linha[0].trim();
      if (indices.has(indice)) {
        duplicados++;
        erro('Índice de linha repetido no registro ' + (posicao + 2) + '.');
        continue;
      }
      indices.add(indice);
    }
    const grupo = turmas.get(turma) ?? { quantidade: 0, valores: habilidades.map(() => []) };
    turmas.set(turma, grupo);
    grupo.quantidade++;
    habilidades.forEach(({ index }, posicaoHabilidade) => {
      const valor = linha[index].trim();
      if (!valor) return;
      const percentual = /^\d+(?:[.,]\d+)?\s*%?$/.test(valor) ? Number(valor.replace('%', '').replace(',', '.')) : NaN;
      if (!Number.isFinite(percentual) || percentual > 100) {
        erro('Percentual inválido no registro ' + (posicao + 2) + ', coluna ' + (index + 1) + '.');
        return;
      }
      grupo.valores[posicaoHabilidade].push(percentual);
    });
  }
  if (escolas.size > 1 || avaliacoes.size > 1) erro('Envie um arquivo por escola e avaliação.');

  const grupos: TurmaAgregada[] = [];
  let suprimidas = 0;
  for (const [turma, grupo] of turmas) {
    if (grupo.quantidade < minimo) {
      suprimidas += habilidades.length;
      continue;
    }
    const resultados = habilidades.flatMap(({ codigo }, posicao) => {
      const valores = grupo.valores[posicao];
      const frequencias = new Map<number, number>();
      let maiorFrequencia = 0;
      for (const valor of valores) {
        const frequencia = (frequencias.get(valor) ?? 0) + 1;
        frequencias.set(valor, frequencia);
        maiorFrequencia = Math.max(maiorFrequencia, frequencia);
      }
      if (valores.length < minimo || valores.length - maiorFrequencia < minimo) {
        suprimidas++;
        return [];
      }
      return [{ codigo, media: Math.round(valores.reduce((total, valor) => total + valor, 0) / valores.length), validas: valores.length }];
    });
    if (resultados.length) grupos.push({ turma, quantidade: grupo.quantidade, habilidades: resultados });
  }
  if (!grupos.length && !totalErros) erro('Nenhum agregado atende aos critérios de volume e diversidade.');
  return { grupos, linhas: linhas.length, totalErros, errors: erros, suprimidas, duplicados };
}
