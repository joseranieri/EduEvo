import { edicoesVisiveis, filtros, relatorio, turmasVisiveis } from '@/server/edicoes';
import { exigirUsuario } from '@/server/sessao';
import { numero } from '@/modules/indicadores/calcular';
import { Exportacoes, Filtros } from '@/components/filtros';
import { Secao, Tabela } from '@/components/ui';
import { Grafico } from '@/components/grafico';

const pct = (v: number | null) => v === null ? '—' : numero(v) + '%';
export default async function Evolucao({ searchParams }: { searchParams: Promise<Record<string, unknown>> }) {
  const user = await exigirUsuario();
  const valores = filtros(await searchParams);
  delete valores.edicao;
  const edicoes = edicoesVisiveis(user);
  const data = relatorio(user, valores, edicoes);
  const tipo = valores.estudante ? 'Histórico individual' : valores.coorte ? 'Coorte da edição de origem' : 'Comparação agregada';
  return <>
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="kicker muted">Análise longitudinal</p><h1>Evolução</h1>
      <p className="muted mt-2">{tipo}. Considere a cobertura e a composição do grupo ao comparar provas.</p></div>
      {data && <Exportacoes valores={valores} />}</div>
    <Filtros edicoes={edicoes} valores={valores} turmas={turmasVisiveis(user)} evolucao individual={Boolean(user.individual)} />
    {!data ? <p className="alert">O recorte informado está indisponível para esta conta.</p> : <>
      <Secao titulo="Aproveitamento por edição">
        <Grafico dados={data.evolucao.map((p) => ({ nome: p.nome, valor: p.percentual }))} />
        <Tabela cabecalhos={['Avaliação', 'Estudantes', 'Questões usadas', 'Aproveitamento', 'Variação (p.p.)']} linhas={data.evolucao.map((p) =>
          [p.nome, p.estudantes, p.usados + (p.semMapa && p.usados ? ' sem vínculo' : ''), pct(p.percentual), numero(p.variacao)])} />
      </Secao>
      <Secao titulo="Habilidades recorrentes">
        <Tabela cabecalhos={['Código SAEB', 'Resultados por edição']} linhas={data.recorrentes.map(([codigo, points]) =>
          [codigo, points.map((p) => p.nome + ' · ' + pct(p.percentual)).join(' | ')])} />
      </Secao>
    </>}
  </>;
}
