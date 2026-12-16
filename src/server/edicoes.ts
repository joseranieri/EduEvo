import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { banco } from './banco';
import type { Usuario } from './sessao';
import { agrupar, desempenho, estatistica, faixa, histograma, media } from '@/modules/indicadores/calcular';
import { calcularMacroEixos, classificarDescritor } from '@/modules/matematica/macro-eixos';
import { VERSAO_HABILIDADES, type TurmaAgregada } from '@/modules/importacao/habilidades';

const opcional = z.string().trim().max(120).optional();
const filterSchema = z.object({
  escola: opcional, ano: opcional, serie: opcional, turma: opcional, edicao: opcional,
  estudante: opcional, coorte: opcional, pagina: opcional,
});
export type Filtros = z.infer<typeof filterSchema>;
export type Edicao = { id: number; escola: string; ano_letivo: number; ano_escolar: number; numero: number;
  titulo: string; importada_em: string; versao_matriz: string; qualidade: string };
type Questao = { questao: string; habilidade: string | null; unidade: string | null; descricao: string | null; maximo: number; eixo_cognitivo: string | null };
type Participante = { estudante_ref: string; turma: string };
type Nota = { estudante_ref: string; questao: string; valor: number };

export function filtros(input: Record<string, unknown>): Filtros {
  return filterSchema.parse(Object.fromEntries(Object.entries(input).filter(([, value]) => typeof value === 'string' && value.length <= 120)));
}

export function edicoesVisiveis(user: Usuario) {
  return banco().orm.all<Edicao>(sql`SELECT * FROM edicoes WHERE (${user.escola} IS NULL OR escola=${user.escola})
    ORDER BY ano_letivo DESC, numero DESC, escola, ano_escolar`);
}

function dadosEdicao(edicao: Edicao, filtro: Filtros, coorte?: Set<string>) {
  const { orm } = banco();
  const turma = filtro.turma || null;
  const estudante = filtro.estudante || null;
  const pessoas = orm.all<Participante>(sql`SELECT estudante_ref,turma FROM participacoes
    WHERE edicao=${edicao.id} AND (${turma} IS NULL OR turma=${turma}) AND (${estudante} IS NULL OR estudante_ref=${estudante})`)
    .filter((p) => !coorte || coorte.has(p.estudante_ref));
  const ids = new Set(pessoas.map((p) => p.estudante_ref));
  const questoes = orm.all<Questao>(sql`SELECT questao,habilidade,unidade,descricao,maximo,eixo_cognitivo FROM questoes WHERE edicao=${edicao.id} ORDER BY questao`);
  const notas = orm.all<Nota>(sql`SELECT n.estudante_ref,n.questao,n.valor FROM notas n JOIN participacoes p
    USING(edicao,estudante_ref) WHERE n.edicao=${edicao.id} AND (${turma} IS NULL OR p.turma=${turma})
    AND (${estudante} IS NULL OR n.estudante_ref=${estudante})`).filter((n) => ids.has(n.estudante_ref));
  const porQuestao = agrupar(notas, (n) => n.questao);
  const questaoMap = new Map(questoes.map((q) => [q.questao, q]));
  const itens = questoes.map((q) => {
    const valores = (porQuestao.get(q.questao) ?? []).map((n) => n.valor);
    const stats = estatistica(valores);
    return { ...q, ...stats, escala: q.maximo, histograma: valores.length ? histograma(valores, q.maximo) : [],
      percentual: stats.media === null ? null : 100 * stats.media / q.maximo, total: pessoas.length };
  });
  const porPessoa = agrupar(notas, (n) => n.estudante_ref);
  const distribuicao = pessoas.map((p) => {
    const resultados = (porPessoa.get(p.estudante_ref) ?? []).flatMap((n) => {
      const q = questaoMap.get(n.questao);
      return q ? [{ habilidade: q.habilidade, percentual: n.valor / q.maximo * 100 }] : [];
    });
    return faixa(desempenho(resultados).percentual);
  });
  const participantes = new Map(pessoas.map((p) => [p.estudante_ref, p.turma]));
  const porTurma = agrupar(notas, (n) => participantes.get(n.estudante_ref) ?? '');
  const turmas = [...agrupar(pessoas, (p) => p.turma)].map(([nome, membros]) => {
    const notasTurma = agrupar(porTurma.get(nome) ?? [], (n) => n.questao);
    const resultados = questoes.map((q) => {
      const valor = media((notasTurma.get(q.questao) ?? []).map((n) => n.valor));
      return { habilidade: q.habilidade, percentual: valor === null ? null : valor / q.maximo * 100 };
    });
    return { nome, estudantes: membros.length, ...desempenho(resultados) };
  });
  return { edicao, itens, pessoas, turmas, distribuicao, participacoesAgregadas: 0, ...desempenho(itens) };
}

function dadosAgregados(edicao: Edicao, filtro: Filtros) {
  const salvo = banco().orm.get<{ grupos: string }>(sql`SELECT grupos FROM habilidades_agregadas WHERE edicao=${edicao.id}`);
  const grupos = (JSON.parse(salvo?.grupos ?? '[]') as TurmaAgregada[]).filter((grupo) => !filtro.turma || filtro.turma === grupo.turma);
  const porCodigo = agrupar(grupos.flatMap((grupo) =>
    grupo.habilidades.map((item) => ({ ...item, total: grupo.quantidade }))), (item) => item.codigo);
  const itens = [...porCodigo].map(([codigo, valores]) => {
    const n = valores.reduce((soma, item) => soma + item.validas, 0);
    const percentual = valores.reduce((soma, item) => soma + item.media * item.validas, 0) / n;
    const descritor = classificarDescritor(codigo);
    return { ...estatistica([]), questao: codigo, habilidade: codigo, unidade: descritor?.unidade ?? null, descricao: null,
      eixo_cognitivo: descritor?.macro.nome ?? null, histograma: [], escala: 100, media: percentual, percentual, n,
      total: valores.reduce((soma, item) => soma + item.total, 0) };
  });
  const turmas = grupos.map((grupo) => ({
    nome: grupo.turma, estudantes: grupo.quantidade,
    ...desempenho(grupo.habilidades.map((item) => ({ habilidade: item.codigo, percentual: item.media }))),
  }));
  return { edicao, itens, pessoas: [], turmas, distribuicao: [],
    participacoesAgregadas: grupos.reduce((soma, grupo) => soma + grupo.quantidade, 0), ...desempenho(itens) };
}

function porGrupo<T extends { percentual: number | null }>(rows: T[], key: (item: T) => string) {
  return [...agrupar(rows, key)].map(([nome, items]) => ({
    nome, percentual: media(items.flatMap((item) => item.percentual === null ? [] : [item.percentual])),
    questoes: items.length,
  }));
}

export function relatorio(user: Usuario, filtro: Filtros, visiveis = edicoesVisiveis(user)) {
  const privado = Boolean(filtro.estudante || filtro.coorte);
  if (privado && !user.individual) return null;
  const lista = visiveis.filter((e) => (!privado || e.versao_matriz !== VERSAO_HABILIDADES)
    && (!filtro.escola || e.escola === filtro.escola)
    && (!filtro.ano || String(e.ano_letivo) === filtro.ano) && (!filtro.serie || String(e.ano_escolar) === filtro.serie));
  const coorteEdicao = filtro.coorte ? visiveis.find((item) => String(item.id) === filtro.coorte) : undefined;
  if (filtro.coorte && (!coorteEdicao || coorteEdicao.versao_matriz === VERSAO_HABILIDADES)) return null;
  const coorte = coorteEdicao ? new Set(banco().orm.all<{ estudante_ref: string }>(sql`SELECT estudante_ref FROM participacoes
    WHERE edicao=${coorteEdicao.id}`).map((p) => p.estudante_ref)) : undefined;
  const serie = lista.map((edicao) => edicao.versao_matriz === VERSAO_HABILIDADES
    ? dadosAgregados(edicao, filtro) : dadosEdicao(edicao, filtro, coorte));
  const selecionadas = filtro.edicao ? serie.filter((row) => String(row.edicao.id) === filtro.edicao) : serie;
  const itens = selecionadas.flatMap((row) => row.itens.map((q) => ({ ...q, edicao: row.edicao.id })));
  const habilidades = porGrupo(itens.filter((item) => item.habilidade), (item) => item.habilidade!);
  const unidades = porGrupo(itens.filter((item) => item.habilidade && item.unidade), (item) => item.unidade!);
  const eixos = porGrupo(itens.filter((item) => item.habilidade && item.eixo_cognitivo), (item) => item.eixo_cognitivo!);
  const cronologica = [...serie].sort((a, b) => a.edicao.ano_letivo - b.edicao.ano_letivo || a.edicao.numero - b.edicao.numero);
  const anteriores = new Map<string, number | null>();
  const evolucao = cronologica.map((row) => {
    const e = row.edicao;
    const key = privado ? 'privado' : JSON.stringify([e.escola, e.ano_letivo, e.ano_escolar, e.versao_matriz === VERSAO_HABILIDADES]);
    const anterior = anteriores.get(key);
    anteriores.set(key, row.percentual);
    return { id: e.id, escola: e.escola, ano: e.ano_letivo, serie: e.ano_escolar, numero: e.numero,
      grupo: privado ? 'Histórico selecionado' : [e.escola, e.ano_letivo, e.ano_escolar + 'º ano',
        e.versao_matriz === VERSAO_HABILIDADES ? 'Habilidades agregadas' : 'Notas por questão'].join(' · '),
      macroEixos: calcularMacroEixos(row.itens),
      nome: e.escola + ' · ' + e.ano_letivo + ' · ' + e.ano_escolar + 'º / S' + e.numero,
      estudantes: row.pessoas.length + row.participacoesAgregadas, usados: row.usados, percentual: row.percentual, semMapa: row.semMapa,
      variacao: anterior == null || row.percentual === null ? null : row.percentual - anterior };
  });
  const recorrentes = new Map<string, { id: number; nome: string; percentual: number }[]>();
  for (const row of cronologica) {
    for (const item of porGrupo(row.itens.filter((q) => q.habilidade), (q) => q.habilidade!)) {
      if (item.percentual === null) continue;
      const points = recorrentes.get(item.nome) ?? [];
      points.push({ id: row.edicao.id, nome: row.edicao.escola + ' · ' + row.edicao.ano_letivo + ' / S' + row.edicao.numero, percentual: item.percentual });
      recorrentes.set(item.nome, points);
    }
  }
  const totais = selecionadas.flatMap((row) => row.itens);
  const validas = totais.reduce((sum, q) => sum + q.n, 0);
  const esperadas = totais.reduce((sum, q) => sum + q.total, 0);
  const bandas = selecionadas.flatMap((row) => row.distribuicao);
  const cobertura = esperadas ? validas / esperadas * 100 : null;
  return { filtro, selecionadas: selecionadas.map(({ edicao, percentual, turmas }) => ({ edicao, percentual, turmas })),
    itens, habilidades, unidades, eixos, macroEixos: calcularMacroEixos(itens), evolucao,
    recorrentes: [...recorrentes].filter(([, points]) => points.length > 1),
    validas, esperadas, cobertura, percentual: media(selecionadas.flatMap((row) => row.percentual === null ? [] : [row.percentual])),
    estudantes: new Set(selecionadas.flatMap((row) => row.pessoas.map((p) => p.estudante_ref))).size,
    participacoesAgregadas: selecionadas.reduce((soma, row) => soma + row.participacoesAgregadas, 0),
    escolas: new Set(selecionadas.map((row) => row.edicao.escola)).size,
    turmas: new Set(selecionadas.flatMap((row) => row.turmas.map((t) => JSON.stringify([row.edicao.escola,row.edicao.ano_letivo,row.edicao.ano_escolar,t.nome])))).size,
    comparacoes: {
      escolas: porGrupo(selecionadas.map((row) => ({ nome: row.edicao.escola, percentual: row.percentual })), (row) => row.nome),
      anos: porGrupo(selecionadas.map((row) => ({ nome: String(row.edicao.ano_letivo), percentual: row.percentual })), (row) => row.nome),
      series: porGrupo(selecionadas.map((row) => ({ nome: row.edicao.ano_escolar + 'º ano', percentual: row.percentual })), (row) => row.nome),
    },
    distribuicao: [...agrupar(bandas, (item) => item)].map(([nome, values]) => ({ nome, quantidade: values.length, percentual: values.length / bandas.length * 100 })),
  };
}

export function turmasVisiveis(user: Usuario) {
  return banco().orm.all<{ turma: string }>(sql`SELECT p.turma FROM participacoes p JOIN edicoes e ON e.id=p.edicao
    WHERE (${user.escola} IS NULL OR e.escola=${user.escola})
    UNION
    SELECT json_extract(g.value, '$.turma') FROM habilidades_agregadas a JOIN edicoes e ON e.id=a.edicao
      CROSS JOIN json_each(a.grupos) g WHERE (${user.escola} IS NULL OR e.escola=${user.escola})
    ORDER BY turma`).map((row) => row.turma);
}

