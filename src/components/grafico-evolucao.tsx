'use client';

import { useState } from 'react';
import { agrupar, numero } from '@/modules/indicadores/calcular';
import { macroEixos } from '@/modules/matematica/macro-eixos';
import type { relatorio } from '@/server/edicoes';
import { GraficoLinhas } from './grafico';
import { Campo, Secao, Tabela } from './ui';

type Dados = NonNullable<ReturnType<typeof relatorio>>;
const pct = (value: number | null) => value === null ? '—' : numero(value) + '%';

export function GraficosEvolucao({ evolucao, recorrentes }: Pick<Dados, 'evolucao' | 'recorrentes'>) {
  const [grupo, escolherGrupo] = useState('');
  const [codigo, escolherCodigo] = useState('');
  const grupos = agrupar(evolucao, (item) => item.grupo);
  const atual = grupos.has(grupo) ? grupo : grupos.keys().next().value ?? '';
  const pontos = grupos.get(atual) ?? [];
  const habilidades = recorrentes.map(([id, valores]) => [id, new Map(valores.map((item) => [item.id, item.percentual]))] as const)
    .filter(([, valores]) => pontos.filter((item) => valores.has(item.id)).length > 1);
  const selecionada = habilidades.find(([id]) => id === codigo) ?? habilidades[0];
  const nome = (p: Dados['evolucao'][number]) => atual === 'Histórico selecionado'
    ? p.ano + ' / S' + p.numero + ' (#' + p.id + ')' : 'S' + p.numero;
  return <>
    {grupos.size > 1 && <div className="panel"><Campo label="Série dos gráficos de evolução">
      <select value={atual} onChange={(event) => escolherGrupo(event.target.value)}>
        {[...grupos.keys()].map((item) => <option key={item}>{item}</option>)}
      </select>
    </Campo></div>}
    <Secao titulo="Aproveitamento por edição">
      <GraficoLinhas dados={pontos.map((p) => ({ nome: nome(p), media: p.percentual }))}
        series={[{ id: 'media', nome: 'Aproveitamento', cor: '#087763' }]} />
      <Tabela cabecalhos={['Avaliação', 'Participações', 'Indicadores usados', 'Aproveitamento', 'Variação (p.p.)']} linhas={pontos.map((p) =>
        [p.nome, p.estudantes, p.usados + (p.semMapa && p.usados ? ' sem vínculo' : ''), pct(p.percentual), numero(p.variacao)])} />
    </Secao>
    <Secao titulo="Evolução por macro-eixo de aprendizagem">
      <p className="muted text-sm">Cada ponto é a média das habilidades com dados no macro-eixo. Lacunas indicam ausência de resultado comparável.</p>
      <GraficoLinhas dados={pontos.map((p) => ({
        nome: nome(p), ...Object.fromEntries(p.macroEixos.map((eixo) => [eixo.id, eixo.percentual])),
      }))} series={[...macroEixos]} />
      <Tabela cabecalhos={['Avaliação', ...macroEixos.map((eixo) => eixo.nome)]} linhas={pontos.map((p) =>
        [p.nome, ...p.macroEixos.map((eixo) => eixo.percentual === null ? '—' : pct(eixo.percentual) + ' · ' + eixo.habilidades + ' habilidades')])} />
      <details className="muted text-sm"><summary className="cursor-pointer">Definição dos macro-eixos</summary>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">{macroEixos.map((eixo) => <div key={eixo.id}>
          <dt className="font-semibold">{eixo.nome}</dt><dd>{eixo.descricao}</dd>
        </div>)}</dl>
      </details>
    </Secao>
    <Secao titulo="Habilidades recorrentes">
      {selecionada ? <>
        <Campo label="Habilidade"><select value={selecionada[0]} onChange={(event) => escolherCodigo(event.target.value)}>
          {habilidades.map(([id]) => <option key={id}>{id}</option>)}
        </select></Campo>
        <GraficoLinhas dados={pontos.map((p) => ({ nome: nome(p), valor: selecionada[1].get(p.id) ?? null }))}
          series={[{ id: 'valor', nome: selecionada[0], cor: '#326ca6' }]} />
        <Tabela cabecalhos={['Avaliação', 'Aproveitamento']} linhas={pontos.map((p) => [p.nome, pct(selecionada[1].get(p.id) ?? null)])} />
      </> : <p className="muted">Uma habilidade precisa de dados em pelo menos duas edições desta série.</p>}
    </Secao>
  </>;
}
