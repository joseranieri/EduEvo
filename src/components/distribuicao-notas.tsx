'use client';

import { useState } from 'react';
import type { relatorio } from '@/server/edicoes';
import { numero } from '@/modules/indicadores/calcular';
import { Grafico } from './grafico';
import { Campo, Secao, Tabela } from './ui';

type Item = NonNullable<ReturnType<typeof relatorio>>['itens'][number];

export function DistribuicaoNotas({ itens }: { itens: Item[] }) {
  const [selecao, escolher] = useState(0);
  const opcoes = itens.filter((item) => item.histograma.length);
  const item = opcoes[selecao] ?? opcoes[0];
  return <Secao titulo="Histograma e diagrama de caixa">
    {!item ? <p className="muted">Disponível para questões com notas individuais válidas.</p> : <>
      <Campo label="Questão da avaliação"><select value={opcoes.indexOf(item)} onChange={(event) => escolher(Number(event.target.value))}>
        {opcoes.map((opcao, index) => <option key={opcao.edicao + '/' + opcao.questao} value={index}>#{opcao.edicao} · {opcao.questao}</option>)}
      </select></Campo>
      <Grafico dados={item.histograma} contagem />
      <details><summary className="cursor-pointer">Frequências por intervalo</summary>
        <Tabela cabecalhos={['Intervalo de nota', 'Registros']} linhas={item.histograma.map((faixa) => [faixa.nome, faixa.valor])} />
      </details>
      <Caixa item={item} />
    </>}
  </Secao>;
}

function Caixa({ item }: { item: Item }) {
  const { minimo, q1, mediana, q3, maximo, escala } = item;
  if (minimo === null || q1 === null || mediana === null || q3 === null || maximo === null) return null;
  const posicao = (valor: number) => 24 + valor / escala * 552;
  return <div>
    <svg viewBox="0 0 600 80" className="w-full" role="img" aria-label="Diagrama de caixa com mínimo, quartis, mediana e máximo">
      <line x1="24" y1="62" x2="576" y2="62" stroke="#cbdcda" />
      <line x1={posicao(minimo)} y1="30" x2={posicao(maximo)} y2="30" stroke="#087763" strokeWidth="2" />
      {[minimo, maximo].map((v, i) => <line key={i} x1={posicao(v)} y1="20" x2={posicao(v)} y2="40" stroke="#087763" strokeWidth="2" />)}
      <rect x={posicao(q1)} y="16" width={Math.max(2, posicao(q3) - posicao(q1))} height="28" fill="#c0e8dc" stroke="#087763" />
      <line x1={posicao(mediana)} y1="16" x2={posicao(mediana)} y2="44" stroke="#102f2d" strokeWidth="2" />
      <text x="24" y="77" fontSize="12">0</text><text x="576" y="77" textAnchor="end" fontSize="12">{numero(escala)}</text>
    </svg>
    <Tabela cabecalhos={['Mínimo', 'Q1', 'Mediana', 'Q3', 'Máximo']} linhas={[[minimo, q1, mediana, q3, maximo].map(numero)]} />
  </div>;
}
