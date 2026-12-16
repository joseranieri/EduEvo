import { agrupar, media } from '../indicadores/calcular';

export const macroEixos = [
  { id: 'conceitos', nome: 'Conceitos e procedimentos', cor: '#087763',
    descricao: 'Reconhecer representações, identificar propriedades e aplicar procedimentos matemáticos.' },
  { id: 'problemas', nome: 'Resolução de problemas e argumentação', cor: '#7756b5',
    descricao: 'Interpretar situações, selecionar estratégias, modelar problemas e justificar resultados.' },
] as const;

const unidades: Record<string, string> = {
  N: 'Números', A: 'Álgebra', G: 'Geometria', M: 'Grandezas e medidas', E: 'Probabilidade e estatística',
};

export function classificarDescritor(codigo: string | null) {
  const partes = /^9([NAGME])\.?([12])\.\d+(?:\.[A-Z])?$/.exec(codigo?.trim().toUpperCase() ?? '');
  return partes ? { macro: macroEixos[Number(partes[2]) - 1], unidade: unidades[partes[1]] } : null;
}

export function calcularMacroEixos(itens: { habilidade: string | null; percentual: number | null }[]) {
  const habilidades = [...agrupar(itens.filter((item) => item.habilidade && item.percentual !== null),
    (item) => item.habilidade!.trim().toUpperCase().replace(/^9([NAGME])\./, '9$1'))];
  return macroEixos.map((macro) => {
    const valores = habilidades.filter(([codigo]) => classificarDescritor(codigo)?.macro.id === macro.id)
      .map(([, items]) => media(items.map((item) => item.percentual!))!);
    return { id: macro.id, nome: macro.nome, percentual: media(valores), habilidades: valores.length };
  });
}
