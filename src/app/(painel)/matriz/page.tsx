import Link from 'next/link';
import { edicoesMatriz, obterCatalogo } from '@/modules/matematica/catalogo';
import { exigirUsuario } from '@/server/sessao';
import { Secao, Tabela } from '@/components/ui';

export default async function Matriz({ searchParams }: { searchParams: Promise<{ edicao?: string }> }) {
  await exigirUsuario();
  const escolhido = Number((await searchParams).edicao) || 1;
  const items = obterCatalogo(8, escolhido);
  return <>
    <div><p className="kicker muted">Matemática · 8º ano</p><h1>Matriz SAEB</h1><p className="muted mt-2">Questões e descritores das chaves de correção dos simulados de 2026.</p></div>
    <nav aria-label="Simulados" className="flex flex-wrap gap-2">{edicoesMatriz.map((n) =>
      <Link key={n} className={'button ' + (n === escolhido ? '' : 'secondary')} href={'/matriz?edicao=' + n}
        aria-current={n === escolhido ? 'page' : undefined}>{n}º simulado</Link>)}</nav>
    <Secao titulo={'Questões do ' + escolhido + 'º simulado'}>
      <Tabela cabecalhos={['CSV', 'Questão no PDF', 'Código', 'Unidade e eixo cognitivo', 'Descritor', 'Gabarito']}
        linhas={items.map((q) => [q.questao, 'Bloco ' + q.bloco + ' / ' + q.numeroOriginal, q.habilidade,
          <span key="eixo">{q.unidade}<br/><small className="muted">{q.eixo}</small></span>, q.descricao, q.gabarito])} />
    </Secao>
  </>;
}
