import { edicoesVisiveis, filtros, relatorio, turmasVisiveis } from '@/server/edicoes';
import { exigirUsuario } from '@/server/sessao';
import { Exportacoes, Filtros } from '@/components/filtros';
import { GraficosEvolucao } from '@/components/grafico-evolucao';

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
    {!data ? <p className="alert">O recorte informado está indisponível para esta conta.</p>
      : <GraficosEvolucao evolucao={data.evolucao} recorrentes={data.recorrentes} />}
  </>;
}
