import Link from 'next/link';
import { BookOpen, Building2, ChartNoAxesCombined, ClipboardCheck, Users } from 'lucide-react';
import { edicoesVisiveis, filtros, relatorio, turmasVisiveis } from '@/server/edicoes';
import { exigirUsuario } from '@/server/sessao';
import { agrupar, faixa, numero } from '@/modules/indicadores/calcular';
import { Exportacoes, Filtros, query } from '@/components/filtros';
import { Secao, Tabela } from '@/components/ui';
import { Grafico } from '@/components/grafico';
import { DistribuicaoNotas } from '@/components/distribuicao-notas';

const pct = (v: number | null) => v === null ? '—' : numero(v) + '%';

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const user = await exigirUsuario();
  const valores = filtros(await searchParams);
  delete valores.estudante;
  delete valores.coorte;
  const edicoes = edicoesVisiveis(user);
  const data = relatorio(user, valores, edicoes)!;
  const frequencias = [...agrupar(data.habilidades, (item) => faixa(item.percentual))]
    .map(([nome, itens]) => ({ nome, valor: itens.length }));
  const turmas = data.selecionadas.flatMap(({ edicao, turmas }) => turmas.map((turma) => ({
    nome: '#' + edicao.id + ' · ' + turma.nome, percentual: turma.percentual, estudantes: turma.estudantes,
  })));
  const pagina = Math.min(Math.max(1, Number.parseInt(valores.pagina ?? '1', 10) || 1), Math.max(1, Math.ceil(data.itens.length / 20)));
  const grupos = [
    ['Unidades temáticas', data.unidades], ['Macro-eixos de aprendizagem', data.macroEixos], ['Habilidades SAEB', data.habilidades],
    ['Comparação por escola', data.comparacoes.escolas], ['Comparação por ano letivo', data.comparacoes.anos],
    ['Comparação por ano escolar', data.comparacoes.series],
  ] as const;
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3"><div>
      <p className="kicker muted">Painel pedagógico</p><h1>Visão geral</h1>
      <p className="muted mt-2">Desempenho em Matemática por avaliação, escola e turma.</p></div>
      {edicoes.length > 0 && <Exportacoes valores={valores} />}
    </div>
    <Filtros valores={valores} edicoes={edicoes} turmas={turmasVisiveis(user)} />
    {!data.selecionadas.length ? <section className="panel space-y-3">
      <h2>{edicoes.length ? 'Nenhuma edição corresponde aos filtros' : 'Nenhum resultado importado'}</h2>
      <p className="muted">As notas validadas aparecem aqui após a confirmação da carga.</p>
      <Link className="button" href="/importar">Importar notas</Link>
    </section> : <>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {([
          ['Aproveitamento', pct(data.percentual), ChartNoAxesCombined],
          [data.participacoesAgregadas ? 'Participações agregadas' : 'Estudantes',
            data.participacoesAgregadas || data.estudantes, Users], ['Escolas', data.escolas, Building2],
          ['Turmas', data.turmas, BookOpen], ['Avaliações', data.selecionadas.length, ClipboardCheck],
        ] as const).map(([label, value, Icon]) => <div className="panel" key={label}>
          <Icon size={20} className="mb-2 text-[#087763]" /><p className="muted text-sm">{label}</p><p className="metric">{value}</p>
        </div>)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Secao titulo="Indicadores por faixa pedagógica">
          <Grafico contagem horizontal rotulo="Habilidades" dados={frequencias} />
          <Tabela cabecalhos={['Faixa', 'Habilidades']} linhas={frequencias.map((grupo) => [grupo.nome, grupo.valor])} />
        </Secao>
        <Secao titulo="Distribuição de desempenho">
          {data.participacoesAgregadas > 0 && <p className="muted">A distribuição usa apenas as cargas com registros individuais.</p>}
          <Grafico contagem dados={data.distribuicao.map((item) => ({ nome: item.nome, valor: item.quantidade }))} />
          <Tabela cabecalhos={['Faixa', 'Participações', 'Frequência relativa']} linhas={data.distribuicao.map((d) => [d.nome,d.quantidade,pct(d.percentual)])} />
        </Secao>
        <Secao titulo="Qualidade das notas">
          <p className="metric">{pct(data.cobertura)}</p>
          <p className="muted">{data.validas} notas válidas de {data.esperadas} esperadas. {data.esperadas - data.validas} células vazias.</p>
          <p className="muted">Duplicidades e inconsistências bloqueiam a carga. A completude acompanha os filtros aplicados.</p>
          <Grafico horizontal rotulo="Completude" dados={data.itens.slice((pagina - 1) * 20, pagina * 20).map((item) => ({
            nome: '#' + item.edicao + ' · ' + item.questao, valor: item.total ? item.n / item.total * 100 : null,
          }))} />
        </Secao>
        {grupos.map(([title, rows]) => <Secao titulo={title} key={title}>
          <Grafico horizontal porFaixa={title === 'Habilidades SAEB'} dados={[...rows]
            .sort((a, b) => (a.percentual ?? 101) - (b.percentual ?? 101)).slice(0, 16)
            .map((row) => ({ nome: row.nome, valor: row.percentual }))} />
          {rows.length > 16 && <p className="muted text-sm">O gráfico destaca os indicadores de menor aproveitamento. A tabela inclui todos.</p>}
          <Tabela cabecalhos={['Grupo', 'Aproveitamento', 'Faixa']} linhas={rows.map((row) => [row.nome, pct(row.percentual), faixa(row.percentual)])} />
        </Secao>)}
      </div>
      <Secao titulo="Desempenho por turma">
        <h3>Aproveitamento</h3>
        <Grafico horizontal dados={turmas.slice(0, 16).map((turma) => ({ nome: turma.nome, valor: turma.percentual }))} />
        <h3>Frequência de participações</h3>
        <Grafico horizontal contagem rotulo="Participações"
          dados={turmas.slice(0, 16).map((turma) => ({ nome: turma.nome, valor: turma.estudantes }))} />
        {turmas.length > 16 && <p className="muted text-sm">Os gráficos mostram as primeiras 16 turmas do recorte.</p>}
        <Tabela cabecalhos={['Escola', 'Ano / avaliação', 'Turma', 'Estudantes', 'Aproveitamento']} linhas={data.selecionadas.flatMap(({ edicao, turmas }) =>
          turmas.map((t) => [edicao.escola, edicao.ano_letivo + ' / S' + edicao.numero, t.nome, t.estudantes, pct(t.percentual)]))} />
      </Secao>
      <DistribuicaoNotas itens={data.itens.filter((item) => item.histograma.length)} />
      <Secao titulo="Estatística por questão ou habilidade">
        <p className="muted text-sm">Cargas agregadas exibem a média e a cobertura dos resultados liberados. As demais estatísticas usam notas na escala original.</p>
        <Tabela cabecalhos={['Carga', 'Questão ou habilidade', 'Descritor', 'Cobertura', 'Aproveitamento', 'Média', 'Mediana', 'Mín.', 'Máx.', 'Amplitude', 'Variância', 'Desvio', 'Q1 / Q3', 'P10 / P90', 'Moda']} linhas={
          data.itens.slice((pagina - 1) * 20, pagina * 20).map((q) => [
            '#' + q.edicao, q.questao, q.habilidade ?? 'Pendente', q.n + '/' + q.total, pct(q.percentual), numero(q.media), numero(q.mediana),
            numero(q.minimo), numero(q.maximo), numero(q.amplitude), numero(q.variancia), numero(q.desvio),
            numero(q.q1) + ' / ' + numero(q.q3), numero(q.p10) + ' / ' + numero(q.p90), q.modas.map(numero).join(', ') || '—'])} />
        <div className="flex items-center gap-3 text-sm">
          {pagina > 1 && <Link className="button secondary" href={query(valores, { pagina: String(pagina - 1) })}>Anterior</Link>}
          <span>Página {pagina} de {Math.max(1, Math.ceil(data.itens.length / 20))}</span>
          {pagina * 20 < data.itens.length && <Link className="button secondary" href={query(valores, { pagina: String(pagina + 1) })}>Próxima</Link>}
        </div>
      </Secao>
    </>}
  </>;
}
