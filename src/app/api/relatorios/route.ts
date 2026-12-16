import { filtros, relatorio } from '@/server/edicoes';
import { usuarioAtual } from '@/server/sessao';
import { exportar } from '@/modules/relatorios/exportar';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const user = await usuarioAtual();
  if (!user) return new Response('Sessão encerrada.', { status: 401 });
  const params = new URL(request.url).searchParams;
  const formato = params.get('formato') ?? 'pdf';
  if (!['pdf','json','csv','xlsx'].includes(formato)) return new Response('Formato inválido.', { status: 400 });
  const data = relatorio(user, filtros(Object.fromEntries(params)));
  if (!data) return new Response('Recorte indisponível.', { status: 403 });
  try {
    const { bytes, tipo } = await exportar(data, formato);
    return new Response(typeof bytes === 'string' ? bytes : new Uint8Array(bytes), {
      headers: { 'Content-Type': tipo, 'Content-Disposition': 'attachment; filename="eduevo.' + formato + '"', 'Cache-Control': 'private, no-store' },
    });
  } catch {
    return new Response('Não foi possível gerar o relatório.', { status: 500 });
  }
}

