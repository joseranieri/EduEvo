import Papa from 'papaparse';
import { z } from 'zod';

export const metaSchema = z.object({
  escola: z.string().trim().min(1).max(120),
  titulo: z.string().trim().min(1).max(120),
  ano_letivo: z.coerce.number().int().min(1900).max(2200),
  ano_escolar: z.coerce.number().int().min(1).max(9),
  numero: z.coerce.number().int().min(1).max(999),
  maximo: z.coerce.number().positive().finite().default(1),
  colunaRef: z.string().trim().min(1).max(120).default('estudante_ref'),
  colunaTurma: z.string().trim().min(1).max(120).default('turma'),
  modo: z.enum(['catalogo', 'manual', 'habilidades']),
  mapa: z.string().max(40000).default(''),
});
export type Meta = z.infer<typeof metaSchema>;
export type Questao = { questao: string; habilidade: string | null; unidade: string | null; descricao: string | null; maximo: number; eixo: string | null };
const mapaSchema = z.record(z.string(), z.object({
  questao: z.string().trim().min(1).max(60).optional(),
  excluir: z.boolean().optional(),
  habilidade: z.string().trim().min(1).max(80).optional(),
  descricao: z.string().trim().max(1200).optional(),
  unidade: z.string().trim().max(120).optional(),
  maximo: z.number().positive().finite().optional(),
}));
const identificador = /(?:^|_)(nome|cpf|rg|matricula|prontuario|email|telefone|celular|endereco|nascimento|cns|sus)(?:_|$)/;
export const normalizar = (text: string) => text.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/\s+/g, '_');

export function decodificar(bytes: Uint8Array) {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('iso-8859-1').decode(bytes);
  }
}

export function revisar(bytes: Uint8Array, meta: Meta, catalogo: (Omit<Questao, 'maximo'> & { origem?: string })[]) {
  const text = decodificar(bytes);
  const parsed = Papa.parse<string[]>(text, { skipEmptyLines: 'greedy', delimitersToGuess: [',', ';', '\t', '|'] });
  const [headers = [], ...rows] = parsed.data;
  const columns = headers.map(normalizar);
  const excluded = new Set(columns.filter((item) => identificador.test(item)));
  const ref = columns.indexOf(normalizar(meta.colunaRef));
  const turma = columns.indexOf(normalizar(meta.colunaTurma));
  let mapa: z.infer<typeof mapaSchema> = {};
  const errors: string[] = [];
  let totalErros = 0;
  const report = (message: string) => { totalErros++; if (errors.length < 40) errors.push(message); };
  try {
    mapa = mapaSchema.parse(meta.mapa.trim() ? JSON.parse(meta.mapa) : {});
  } catch {
    report('O mapa de colunas precisa ser um objeto JSON com questão e máximo por coluna.');
  }
  if (parsed.errors.length) report('O CSV tem delimitador ambíguo ou campos com aspas inválidas.');
  if (!rows.length) report('Informe um CSV com cabeçalho e ao menos um registro.');
  if (columns.length > 250 || rows.length > 20000 || columns.some((column) => !column || column.length > 120) || new Set(columns).size !== columns.length)
    report('Cabeçalho inválido, colunas repetidas ou limite de 250 colunas e 20 mil registros excedido.');
  if (ref < 0 || turma < 0 || ref === turma || excluded.has(columns[ref]) || excluded.has(columns[turma]))
    report('Mapeie duas colunas autorizadas e distintas para referência e turma.');
  const questoes = columns.flatMap((column, index) => {
    if (excluded.has(column) || index === ref || index === turma) return [];
    const override = Object.hasOwn(mapa, column) ? mapa[column] : undefined;
    if (override?.excluir) return [];
    const bloco = /^b([1-4])_?q0*(\d+)$/.exec(column);
    const alias = bloco ? 'B' + bloco[1] + 'Q' + bloco[2].padStart(2, '0') : '';
    const ordinal = /^(?:q|questao_?)0*(\d+)$/.exec(column);
    const original = override?.questao?.toUpperCase() || alias || (ordinal ? 'Q' + ordinal[1].padStart(2, '0') : '');
    const key = original;
    if (!key) return [];
    const match = catalogo.find((item) => item.questao === key || item.origem === key);
    return [{ index, questao: match?.questao ?? key, habilidade: match?.habilidade ?? override?.habilidade ?? null, unidade: match?.unidade ?? override?.unidade ?? null,
      descricao: match?.descricao ?? override?.descricao ?? null, eixo: match?.eixo ?? null, maximo: override?.maximo ?? meta.maximo }];
  });
  if (!questoes.length) report('Mapeie ao menos uma coluna de questão.');
  if (new Set(questoes.map((q) => q.questao)).size !== questoes.length) report('Cada questão deve receber uma única coluna.');
  for (const column of Object.keys(mapa)) {
    if (!columns.includes(column) || excluded.has(column) || column === columns[ref] || column === columns[turma])
      report('O mapa contém coluna ausente ou reservada.');
  }
  const seen = new Set<string>();
  let duplicados = 0;
  let validas = 0;
  let vazias = 0;
  const cobertura = questoes.map(() => 0);
  const registros = rows.map((row, index) => {
    const linha = index + 2;
    if (row.length !== columns.length) report('Registro ' + linha + ' tem uma quantidade de campos diferente do cabeçalho.');
    const estudante = row[ref]?.trim() ?? '';
    const grupo = row[turma]?.trim() ?? '';
    if (!/^[a-z\d_-]{2,80}$/i.test(estudante) || !grupo || grupo.length > 100)
      report('Registro ' + linha + ' precisa de referência opaca e turma válida.');
    if (seen.has(estudante)) { duplicados++; report('Referência repetida no registro ' + linha + '.'); }
    seen.add(estudante);
    const notas = questoes.map((q, pos) => {
      const raw = row[q.index]?.trim() ?? '';
      if (!raw) { vazias++; return null; }
      const nota = /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(raw) ? Number(raw.replace(',', '.')) : NaN;
      if (!Number.isFinite(nota) || nota < 0 || nota > q.maximo) {
        report('Nota inválida no registro ' + linha + ', coluna ' + (q.index + 1) + '.');
        return null;
      }
      validas++;
      cobertura[pos]++;
      return nota;
    });
    return { estudante, grupo, notas };
  });
  if (!validas) report('O arquivo precisa conter ao menos uma nota válida.');
  const kept = new Set([ref, turma, ...questoes.map((q) => q.index)]);
  const ignoradas = columns.map((_, index) => index + 1).filter((index) => !kept.has(index - 1));
  return { errors, totalErros, registros, questoes, cobertura, qualidade: { duplicados, vazias, validas, ignoradas },
    colunas: columns.map((column, index) => excluded.has(column) ? 'Campo identificador ' + (index + 1) : column) };
}

