'use client';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { numero } from '@/modules/indicadores/calcular';
const palette = ['#087763', '#7756b5', '#326ca6', '#b76c21'];

export function Grafico({ dados, contagem = false, horizontal = false, porFaixa = false, rotulo }: {
  dados: { nome: string; valor: number | null }[]; contagem?: boolean; horizontal?: boolean; porFaixa?: boolean; rotulo?: string;
}) {
  const points = dados.filter((row) => row.valor !== null);
  if (!points.length) return null;
  return <div className="min-w-0" style={{ height: horizontal ? Math.max(200, points.length * 27 + 35) : 256 }}
    aria-label={contagem ? 'Gráfico de frequências' : 'Gráfico em porcentagem'}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart layout={horizontal ? 'vertical' : 'horizontal'} data={points} margin={{ left: 0, bottom: 15, right: 15 }}>
        <CartesianGrid stroke="#e2ece9" vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? <>
          <XAxis type="number" domain={contagem ? [0, 'auto'] : [0, 100]} tickFormatter={(value) => value + (contagem ? '' : '%')} />
          <YAxis type="category" dataKey="nome" tick={{ fontSize: 11 }} width={116} interval={0} />
        </> : <>
          <XAxis dataKey="nome" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
          <YAxis domain={contagem ? [0, 'auto'] : [0,100]} tickFormatter={(value) => value + (contagem ? '' : '%')} />
        </>}
        <Tooltip formatter={(value) => numero(Number(value)) + (contagem ? '' : '%')} />
        <Bar dataKey="valor" name={rotulo ?? (contagem ? 'Frequência' : 'Aproveitamento')} radius={[6,6,0,0]} maxBarSize={66}>
          {points.map((point, i) => <Cell key={point.nome + i} fill={porFaixa
            ? point.valor! >= 70 ? '#087763' : point.valor! >= 50 ? '#b76c21' : '#b44050'
            : palette[i % palette.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>;
}

export function GraficoLinhas({ dados, series }: {
  dados: { nome: string; [key: string]: string | number | null }[];
  series: { id: string; nome: string; cor: string }[];
}) {
  if (!dados.some((ponto) => series.some((serie) => ponto[serie.id] != null))) {
    return <p className="muted text-sm">Sem resultados para este recorte.</p>;
  }
  return <div className="h-72 min-w-0" aria-label="Evolução do aproveitamento em porcentagem">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={dados} margin={{ right: 20, top: 12 }}>
        <CartesianGrid stroke="#e2ece9" vertical={false} />
        <XAxis dataKey="nome" tick={{ fontSize: 11 }} />
        <YAxis domain={[0, 100]} tickFormatter={(value) => value + '%'} />
        <Tooltip formatter={(value) => numero(Number(value)) + '%'} />
        <Legend />
        {series.map((serie) => <Line key={serie.id} dataKey={serie.id} name={serie.nome}
          stroke={serie.cor} strokeWidth={2.5} dot={{ r: 4 }} connectNulls={false} />)}
      </LineChart>
    </ResponsiveContainer>
  </div>;
}

