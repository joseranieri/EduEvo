'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, BookOpen, FileUp, History, LayoutDashboard, Settings } from 'lucide-react';
const links = [
  ['/', 'Visão geral', LayoutDashboard], ['/importar', 'Importar notas', FileUp], ['/historico', 'Histórico', History],
  ['/evolucao', 'Evolução', Activity], ['/matriz', 'Matriz SAEB', BookOpen], ['/configuracoes', 'Configurações', Settings],
] as const;

export default function Navegacao() {
  const path = usePathname();
  return <nav aria-label="Principal" className="grid grid-cols-2 gap-1 md:grid-cols-1">
    {links.map(([href, label, Icon]) => <Link className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm" href={href}
      key={href} aria-current={path === href ? 'page' : undefined}><Icon size={18} />{label}</Link>)}
  </nav>;
}
