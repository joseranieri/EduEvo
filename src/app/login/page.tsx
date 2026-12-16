import { redirect } from 'next/navigation';
import { ArrowRight, ChartNoAxesCombined, GraduationCap } from 'lucide-react';
import { entrar } from '@/server/acesso';
import { prepararAdmin, usuarioAtual } from '@/server/sessao';
import { Campo, Marca } from '@/components/ui';

export const dynamic = 'force-dynamic';
export default async function Login({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await usuarioAtual()) redirect('/');
  const configurado = prepararAdmin();
  const { erro } = await searchParams;
  return <main className="grid min-h-screen lg:grid-cols-[1fr_1fr]">
    <section className="relative flex flex-col justify-between gap-12 overflow-hidden bg-[#102f2d] px-8 py-8 text-white lg:px-16 lg:py-12">
      <Marca />
      <div className="space-y-5">
        <GraduationCap size={38} className="text-[#86dec6]" />
        <h1 className="max-w-xl text-balance lg:text-6xl">Acompanhe a aprendizagem em Matemática</h1>
        <p className="max-w-md text-lg text-[#b8d8d0]">Consulte resultados por turma, habilidades do SAEB e a evolução dos estudantes.</p>
      </div>
      <div className="flex items-center gap-2 text-sm text-[#b8d8d0]"><ChartNoAxesCombined size={18} /> Acompanhamento pedagógico</div>
    </section>
    <section className="flex items-center justify-center px-6 py-14">
      <div className="panel w-full max-w-md !p-8">
        <h2 className="!text-3xl">Acessar o EduEvo</h2>
        <form action={entrar} className="mt-6 grid gap-4">
          {!configurado && <p className="alert">Configure EDUEVO_PASSWORD no arquivo .env.local para criar a primeira conta.</p>}
          {erro && <p role="alert" className="alert">{erro === 'limite' ? 'Aguarde um minuto para tentar novamente.' : 'Usuário ou senha inválidos.'}</p>}
          <Campo label="Usuário"><input name="login" required autoComplete="username" maxLength={40} /></Campo>
          <Campo label="Senha"><input name="senha" required type="password" autoComplete="current-password" maxLength={200} /></Campo>
          <button className="button mt-2" disabled={!configurado}>Entrar <ArrowRight size={16} /></button>
        </form>
      </div>
    </section>
  </main>;
}
