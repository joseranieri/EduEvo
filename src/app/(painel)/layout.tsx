import { LogOut } from 'lucide-react';
import { Marca } from '@/components/ui';
import Navegacao from '@/components/navegacao';
import { sair } from '@/server/acesso';
import { exigirUsuario } from '@/server/sessao';

export const dynamic = 'force-dynamic';
export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await exigirUsuario();
  return <div className="shell min-h-screen md:grid md:grid-cols-[218px_minmax(0,1fr)]">
    <aside className="sidebar flex flex-col gap-6 px-4 py-5 md:sticky md:top-0 md:h-screen">
      <Marca /><Navegacao />
      <form action={sair} className="md:mt-auto"><button className="flex items-center gap-2 px-3 py-2 text-sm"><LogOut size={17} /> Sair</button></form>
    </aside>
    <div className="min-w-0">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dce8e5] bg-white px-5 py-3 text-sm md:px-8">
        <span className="font-semibold">Matemática <span className="muted font-normal"> / Ensino fundamental</span></span>
        <span className="muted">{user.login}{user.escola ? ' · ' + user.escola : ' · Administração'}</span>
      </header>
      <main className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-9">{children}</main>
    </div>
  </div>;
}
