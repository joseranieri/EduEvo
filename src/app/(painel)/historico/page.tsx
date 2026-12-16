import Link from 'next/link';
import { exigirUsuario } from '@/server/sessao';
import { edicoesVisiveis } from '@/server/edicoes';
import { Secao, Tabela } from '@/components/ui';

export default async function Historico({ searchParams }: { searchParams: Promise<{ pagina?: string }> }) {
  const edicoes = edicoesVisiveis(await exigirUsuario());
  const paginas = Math.max(1, Math.ceil(edicoes.length / 25));
  const pagina = Math.min(paginas, Math.max(1, Number.parseInt((await searchParams).pagina ?? '1', 10) || 1));
  return <><div><p className="kicker muted">Banco de avaliações</p><h1>Histórico de importações</h1></div>
    <Secao titulo="Edições salvas">
      <Tabela cabecalhos={['Carga', 'Escola', 'Ano / série', 'Edição', 'Matriz', 'Importada em', 'Ação']} linhas={
        edicoes.slice((pagina - 1) * 25, pagina * 25).map((e) => [
          e.titulo || '#' + e.id, e.escola, e.ano_letivo + ' / ' + e.ano_escolar + 'º', e.numero, e.versao_matriz,
          new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(new Date(e.importada_em.replace(' ', 'T') + 'Z')),
          <Link className="button secondary" key="abrir" href={'/?edicao=' + e.id}>Abrir</Link>,
        ])} />
      <div className="flex items-center gap-3">
        {pagina > 1 && <Link className="button secondary" href={'?pagina=' + (pagina - 1)}>Anterior</Link>}
        <span>Página {pagina} de {paginas}</span>
        {pagina < paginas && <Link className="button secondary" href={'?pagina=' + (pagina + 1)}>Próxima</Link>}
      </div>
    </Secao></>;
}
