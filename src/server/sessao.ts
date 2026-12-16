import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from 'drizzle-orm';
import { banco } from './banco';

export type Usuario = { id: number; login: string; escola: string | null; individual: number };
const cookie = 'eduevo_session';
const duration = 8 * 60 * 60;
const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export const loginValido = /^[a-z0-9._-]{3,40}$/;

export function hashSenha(password: string) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}

export function confereSenha(password: string, stored: string) {
  const [salt, key] = stored.split(':');
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(key, 'hex'));
}

export function prepararAdmin() {
  const { orm } = banco();
  const login = process.env.EDUEVO_ADMIN?.trim().toLowerCase() || 'admin';
  const password = process.env.EDUEVO_PASSWORD;
  if (orm.get(sql`SELECT 1 FROM usuarios WHERE escola IS NULL`)) return true;
  if (!password || password.length < 10 || password.length > 200 || !loginValido.test(login)) return false;
  orm.run(sql`INSERT OR IGNORE INTO usuarios(login, senha, individual) VALUES (${login}, ${hashSenha(password)}, 1)`);
  return true;
}

export async function usuarioAtual() {
  const token = (await cookies()).get(cookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return undefined;
  return banco().orm.get<Usuario>(sql`SELECT u.id,u.login,u.escola,u.individual FROM usuarios u
    JOIN sessoes s ON s.usuario=u.id WHERE s.token=${digest(token)} AND u.ativo=1 AND s.expira>${Date.now()}`);
}

export async function exigirUsuario() {
  const user = await usuarioAtual();
  if (!user) redirect('/login');
  return user;
}

export async function abrirSessao(id: number) {
  const token = randomBytes(32).toString('hex');
  const { orm } = banco();
  orm.run(sql`DELETE FROM sessoes WHERE expira <= ${Date.now()}`);
  orm.run(sql`INSERT INTO sessoes VALUES (${digest(token)}, ${id}, ${Date.now() + duration * 1000})`);
  (await cookies()).set(cookie, token, {
    httpOnly: true, secure: process.env.EDUEVO_HTTPS === '1', sameSite: 'lax', path: '/', maxAge: duration,
  });
}

export async function encerrarSessao() {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  if (token) banco().orm.run(sql`DELETE FROM sessoes WHERE token=${digest(token)}`);
  jar.delete(cookie);
}

