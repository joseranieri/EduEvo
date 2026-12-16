export function media(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function faixa(value: number | null) {
  if (value === null) return 'Sem dados';
  if (value >= 70) return 'Adequado';
  if (value >= 50) return 'Intermediário';
  return 'Crítico / Recomposição';
}

export function estatistica(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const mean = media(sorted);
  const minimo = sorted[0] ?? null;
  const maximo = sorted.at(-1) ?? null;
  const variancia = n < 2 || mean === null ? null : sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1);
  const quantil = (p: number) => {
    if (!n) return null;
    const pos = (n - 1) * p;
    const lower = Math.floor(pos);
    return sorted[lower] + (sorted[Math.ceil(pos)] - sorted[lower]) * (pos - lower);
  };
  const counts = new Map<number, number>();
  let highest = 1;
  for (const value of sorted) {
    const count = (counts.get(value) ?? 0) + 1;
    counts.set(value, count);
    highest = Math.max(highest, count);
  }
  return { n, media: mean, minimo, maximo, mediana: quantil(.5), q1: quantil(.25), q3: quantil(.75),
    p10: quantil(.1), p90: quantil(.9), amplitude: minimo === null || maximo === null ? null : maximo - minimo,
    variancia, desvio: variancia === null ? null : Math.sqrt(variancia),
    modas: highest === 1 ? [] : [...counts].filter(([, count]) => count === highest).map(([value]) => value) };
}

export function desempenho(items: { habilidade: string | null; percentual: number | null }[]) {
  const validos = items.filter((item): item is typeof item & { percentual: number } => item.percentual !== null);
  const mapeados = validos.filter((item) => item.habilidade);
  const base = mapeados.length ? mapeados : validos;
  return { percentual: media(base.map((item) => item.percentual)), usados: base.length, semMapa: !mapeados.length };
}

export function agrupar<T>(rows: T[], key: (row: T) => string) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const code = key(row);
    const group = groups.get(code);
    if (group) group.push(row);
    else groups.set(code, [row]);
  }
  return groups;
}

export function histograma(values: number[], maximo: number) {
  const contagens = Array<number>(10).fill(0);
  for (const valor of values) contagens[Math.min(9, Math.floor(valor / maximo * 10))]++;
  return contagens.map((valor, i) => ({
    nome: numero(maximo * i / 10) + '–' + numero(maximo * (i + 1) / 10), valor,
  }));
}

export const numero = (value: number | null | undefined) => value == null ? '—' : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);

