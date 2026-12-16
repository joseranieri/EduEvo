'use server';

import { redirect } from 'next/navigation';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { banco, transacao } from './banco';
import { abrirSessao, confereSenha, encerrarSessao, exigirUsuario, hashSenha, loginValido, prepararAdmin } from './sessao';

const loginSchema = z.string().trim().toLowerCase().regex(loginValido);
const novaSenha = z.string().min(10).max(200);

export async function entrar(form: FormData) {
  const login = loginSchema.safeParse(form.get('login'));
  const senha = z.string().min(1).max(200).safeParse(form.get('senha'));
  if (!login.success || !senha.success || !prepararAdmin()) redirect('/login?erro=1');
  const { orm } = banco();
  const agora = Date.now();
  orm.run(sql`DELETE FROM tentativas WHERE ate <= ${agora}`);
  const tentativa = orm.get<{ total: number }>(sql`SELECT total FROM tentativas WHERE login=${login.data}`);
  if ((tentativa?.total ?? 0) >= 8) redirect('/login?erro=limite');
  const row = orm.get<{ id: number; senha: string }>(sql`SELECT id,senha FROM usuarios WHERE ativo=1 AND login=${login.data}`);
  const dummy = 'eduevo' + ':' + '0'.repeat(128);
  const valida = confereSenha(senha.data, row?.senha ?? dummy);
  if (!row || !valida) {
    orm.run(sql`INSERT INTO tentativas VALUES (${login.data}, 1, ${agora + 60_000})
      ON CONFLICT(login) DO UPDATE SET total=total+1`);
    redirect('/login?erro=1');
  }
  orm.run(sql`DELETE FROM tentativas WHERE login=${login.data}`);
  await abrirSessao(row.id);
  redirect('/');
}

export async function sair() {
  await encerrarSessao();
  redirect('/login');
}

export async function alterarSenha(form: FormData) {
  const user = await exigirUsuario();
  const atual = z.string().max(200).safeParse(form.get('atual'));
  const nova = novaSenha.safeParse(form.get('senha'));
  const { orm, sqlite } = banco();
  const row = orm.get<{ senha: string }>(sql`SELECT senha FROM usuarios WHERE id=${user.id}`);
  if (!row || !atual.success || !nova.success || !confereSenha(atual.data, row.senha)) redirect('/configuracoes?erro=senha');
  transacao(sqlite, () => {
    orm.run(sql`UPDATE usuarios SET senha=${hashSenha(nova.data)} WHERE id=${user.id}`);
    orm.run(sql`DELETE FROM sessoes WHERE usuario=${user.id}`);
  });
  await encerrarSessao();
  redirect('/login');
}

export async function criarUsuario(form: FormData) {
  const user = await exigirUsuario();
  if (user.escola !== null) redirect('/configuracoes');
  const data = z.object({ login: loginSchema, senha: novaSenha, escola: z.string().trim().min(1).max(120) })
    .safeParse(Object.fromEntries(form));
  if (!data.success) redirect('/configuracoes?erro=usuario');
  const { login, senha, escola } = data.data;
  const result = banco().orm.run(sql`INSERT OR IGNORE INTO usuarios(login,senha,escola,individual)
    VALUES (${login},${hashSenha(senha)},${escola},${form.get('individual') === 'on' ? 1 : 0})`);
  redirect(result.changes ? '/configuracoes?ok=1' : '/configuracoes?erro=usuario');
}

export async function alternarUsuario(form: FormData) {
  const user = await exigirUsuario();
  const id = z.coerce.number().int().positive().safeParse(form.get('id'));
  if (user.escola !== null || !id.success) redirect('/configuracoes');
  const { orm, sqlite } = banco();
  transacao(sqlite, () => {
    orm.run(sql`UPDATE usuarios SET ativo=1-ativo WHERE id=${id.data} AND escola IS NOT NULL`);
    orm.run(sql`DELETE FROM sessoes WHERE usuario=${id.data} AND usuario IN (SELECT id FROM usuarios WHERE ativo=0)`);
  });
  redirect('/configuracoes');
}

