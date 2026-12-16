'use client';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { numero } from '@/modules/indicadores/calcular';
const palette = ['#087763', '#7756b5', '#326ca6', '#b76c21'];

export function Grafico({ dados, contagem = false }: { dados: { nome: string; valor: number | null }[]; contagem?: boolean }) {
  const points = dados.filter((row) => row.valor !== null);
  if (!points.length) return null;
  return <div className="h-64 min-w-0" aria-label={contagem ? 'Gráfico de frequências' : 'Gráfico de aproveitamento em porcentagem'}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={points} margin={{ left: 0, bottom: 15, right: 15 }}>
        <CartesianGrid stroke="#e2ece9" vertical={false} />
        <XAxis dataKey="nome" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
        <YAxis domain={contagem ? [0, 'auto'] : [0,100]} tickFormatter={(value) => value + (contagem ? '' : '%')} />
        <Tooltip formatter={(value) => numero(Number(value)) + (contagem ? '' : '%')} />
        <Bar dataKey="valor" name={contagem ? 'Participações' : 'Aproveitamento'} radius={[6,6,0,0]} maxBarSize={66}>
          {points.map((point, i) => <Cell key={point.nome + i} fill={palette[i % palette.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>;
}

