import Image from 'next/image';
import type { ReactNode } from 'react';

export function Marca() {
  return <div className="flex items-center gap-3"><Image src="/eduevo.svg" width={42} height={42} alt="" priority />
    <span className="text-2xl font-bold tracking-tight">EduEvo</span></div>;
}

export function Campo({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}

export function Tabela({ cabecalhos, linhas }: { cabecalhos: string[]; linhas: ReactNode[][] }) {
  if (!linhas.length) return <p className="muted py-3">Sem resultados para esta seleção.</p>;
  return <div className="table-wrap"><table><thead><tr>
    {cabecalhos.map((name) => <th scope="col" key={name}>{name}</th>)}
  </tr></thead><tbody>{linhas.map((row, index) => <tr key={index}>
    {row.map((cell, column) => <td key={column}>{cell}</td>)}
  </tr>)}</tbody></table></div>;
}

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="panel space-y-3"><h2>{titulo}</h2>{children}</section>;
}

