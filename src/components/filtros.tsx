import Link from 'next/link';
import { ListFilter } from 'lucide-react';
import type { Edicao, Filtros as Dados } from '@/server/edicoes';
import { Campo } from './ui';

export function Filtros({ valores, edicoes, turmas, evolucao, individual }: {
  valores: Dados; edicoes: Edicao[]; turmas: string[]; evolucao?: boolean; individual?: boolean;
}) {
  const unique = (list: (string | number)[]) => [...new Set(list.map(String))];
  const select = (name: keyof Dados, label: string, options: string[]) =>
    <Campo label={label}><select name={name} defaultValue={valores[name] || ''}>
      <option value="">Todos</option>{options.map((item) => <option key={item}>{item}</option>)}
    </select></Campo>;
  return <form action={evolucao ? '/evolucao' : '/'} className="panel noprint space-y-4">
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {select('ano', 'Ano letivo', unique(edicoes.map((e) => e.ano_letivo)))}
      {select('escola', 'Escola', unique(edicoes.map((e) => e.escola)))}
      {select('serie', 'Ano escolar', unique(edicoes.map((e) => e.ano_escolar)))}
      {select('turma', 'Turma', turmas)}
      {!evolucao && <Campo label="Edição"><select name="edicao" defaultValue={valores.edicao ?? ''}>
        <option value="">Todas</option>{edicoes.map((e) => <option key={e.id} value={e.id}>{e.ano_letivo} · S{e.numero} · {e.escola}</option>)}
      </select></Campo>}
    </div>
    {evolucao && individual && <div className="grid gap-3 sm:grid-cols-2">
      <Campo label="Referência individual"><input name="estudante" maxLength={80} defaultValue={valores.estudante} placeholder="Referência pseudonimizada" /></Campo>
      <Campo label="Coorte pela edição de origem"><select name="coorte" defaultValue={valores.coorte ?? ''}>
        <option value="">Sem coorte</option>{edicoes.map((e) => <option key={e.id} value={e.id}>{e.escola} · {e.ano_letivo} · S{e.numero}</option>)}
      </select></Campo>
    </div>}
    <div className="flex gap-2"><button className="button"><ListFilter size={16} /> Aplicar filtros</button>
      <Link href={evolucao ? '/evolucao' : '/'} className="button secondary">Limpar</Link></div>
  </form>;
}

export function query(valores: Dados, extra: Record<string, string> = {}) {
  const params = new URLSearchParams(Object.entries({ ...valores, ...extra }).filter((pair): pair is [string, string] => Boolean(pair[1])));
  return '?' + params.toString();
}

export function Exportacoes({ valores }: { valores: Dados }) {
  return <div className="noprint flex flex-wrap gap-2" aria-label="Exportar relatório">
    {['pdf', 'csv', 'xlsx', 'json'].map((format) =>
      <a key={format} className="button secondary" href={'/api/relatorios' + query(valores, { formato: format })}>{format.toUpperCase()}</a>)}
  </div>;
}

