import { sql } from 'drizzle-orm';
import { Campo, Secao, Tabela } from '@/components/ui';
import { alterarSenha, alternarUsuario, criarUsuario } from '@/server/acesso';
import { banco } from '@/server/banco';
import { exigirUsuario } from '@/server/sessao';

export default async function Configuracoes({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const user = await exigirUsuario();
  const { erro, ok } = await searchParams;
  const equipe = user.escola === null ? banco().orm.all<{ id: number; login: string; escola: string; individual: number; ativo: number }>(
    sql`SELECT id,login,escola,individual,ativo FROM usuarios WHERE escola IS NOT NULL ORDER BY login`) : [];
  return <><h1>Configurações</h1>
    {erro && <p className="alert" role="alert">{erro === 'senha' ? 'Verifique a senha atual e use pelo menos 10 caracteres na nova.' : 'Revise os dados ou escolha um usuário ainda não cadastrado.'}</p>}
    {ok && <p className="panel" role="status">Usuário criado.</p>}
    <Secao titulo="Alterar senha">
      <form action={alterarSenha} className="grid max-w-lg gap-3">
        <Campo label="Senha atual"><input required name="atual" type="password" maxLength={200} autoComplete="current-password" /></Campo>
        <Campo label="Nova senha (mínimo de 10 caracteres)"><input required name="senha" type="password" minLength={10} maxLength={200} autoComplete="new-password" /></Campo>
        <button className="button justify-self-start">Alterar senha</button>
      </form>
    </Secao>
    {user.escola === null && <>
      <Secao titulo="Criar acesso escolar">
        <form action={criarUsuario} className="grid max-w-lg gap-3">
          <Campo label="Usuário"><input name="login" minLength={3} maxLength={40} required /></Campo>
          <Campo label="Escola (mesmo nome usado nas importações)"><input name="escola" maxLength={120} required /></Campo>
          <Campo label="Senha inicial"><input name="senha" type="password" minLength={10} maxLength={200} required autoComplete="new-password" /></Campo>
          <label className="flex gap-2 text-sm"><input type="checkbox" name="individual" /> Autorizar análise individual e de coorte</label>
          <button className="button justify-self-start">Criar usuário</button>
        </form>
      </Secao>
      <Secao titulo="Acessos escolares">
        <Tabela cabecalhos={['Usuário', 'Escola', 'Acesso individual', 'Situação', 'Ação']} linhas={equipe.map((p) => [
          p.login, p.escola, p.individual ? 'Sim' : 'Não', p.ativo ? 'Ativo' : 'Desativado',
          <form key="estado" action={alternarUsuario}><input type="hidden" name="id" value={p.id} />
            <button className="button secondary">{p.ativo ? 'Desativar' : 'Reativar'}</button></form>,
        ])} />
      </Secao>
    </>}
  </>;
}
