import { createHash } from 'node:crypto';
import { banco, transacao } from './banco';
import { metaSchema, revisar } from '@/modules/importacao/csv';
import { obterCatalogo } from '@/modules/matematica/catalogo';
import { usuarioAtual } from './sessao';

export async function importar(request: Request) {
  const user = await usuarioAtual();
  if (!user) return Response.json({ erro: 'Sessão encerrada.' }, { status: 401 });
  const protocolo = process.env.EDUEVO_HTTPS === '1' ? 'https' : 'http';
  const host = request.headers.get('host');
  if (!host || request.headers.get('origin') !== protocolo + '://' + host)
    return Response.json({ erro: 'Origem inválida.' }, { status: 403 });
  if (Number(request.headers.get('content-length')) > 5_500_000)
    return Response.json({ erro: 'O limite para o CSV é 5 MB.' }, { status: 413 });
  let form: FormData;
  try { form = await request.formData(); }
  catch { return Response.json({ erro: 'Envio inválido.' }, { status: 400 }); }
  const meta = metaSchema.safeParse({ ...Object.fromEntries(form), ...(user.escola === null ? {} : { escola: user.escola }) });
  const file = form.get('arquivo');
  if (!meta.success || !(file instanceof File) || file.size > 5_000_000)
    return Response.json({ erro: 'Verifique os campos obrigatórios e o limite de 5 MB do CSV.' }, { status: 400 });
  const data = meta.data;
  const catalogo = data.modo === 'catalogo' ? obterCatalogo(data.ano_escolar, data.numero) : [];
  if (data.modo === 'catalogo' && !catalogo.length)
    return Response.json({ erro: 'O catálogo cobre as edições 1 a 8 do 8º ano. Escolha o modo manual para outras avaliações.' }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const assinatura = createHash('sha256').update(bytes).update(JSON.stringify(data)).digest('hex');
  const { registros, questoes, ...previa } = revisar(bytes, data, catalogo);
  const confirmacao = form.get('confirmacao');
  if (!confirmacao) return Response.json({ ...previa, questoes, assinatura, linhas: registros.length,
    amostra: registros.slice(0, 6).map(({ grupo, notas }) => ({ grupo, notas })) });
  if (confirmacao !== assinatura || previa.totalErros)
    return Response.json({ erro: 'Revise novamente o arquivo e corrija as inconsistências.' }, { status: 400 });
  const { sqlite } = banco();
  try {
    const id = transacao(sqlite, () => {
      const existente = sqlite.prepare('SELECT id FROM edicoes WHERE escola=? AND ano_letivo=? AND ano_escolar=? AND numero=?')
        .get(data.escola, data.ano_letivo, data.ano_escolar, data.numero);
      if (existente) return null;
      const edicao = sqlite.prepare('INSERT INTO edicoes(escola,ano_letivo,ano_escolar,numero,versao_matriz,titulo,qualidade) VALUES (?,?,?,?,?,?,?)')
        .run(data.escola, data.ano_letivo, data.ano_escolar, data.numero, catalogo.length ? 'CC MAT v1' : 'Manual', data.titulo, JSON.stringify(previa.qualidade)).lastInsertRowid;
      const inserirQuestao = sqlite.prepare('INSERT INTO questoes(edicao,questao,habilidade,unidade,descricao,maximo,eixo_cognitivo) VALUES (?,?,?,?,?,?,?)');
      const inserirAluno = sqlite.prepare('INSERT INTO participacoes VALUES (?,?,?)');
      const inserirNota = sqlite.prepare('INSERT INTO notas VALUES (?,?,?,?,?)');
      for (const q of questoes) inserirQuestao.run(edicao, q.questao, q.habilidade, q.unidade, q.descricao, q.maximo, q.eixo);
      for (const { estudante, grupo, notas } of registros) {
        inserirAluno.run(edicao, estudante, grupo);
        notas.forEach((nota, index) => {
          if (nota !== null) inserirNota.run(edicao, estudante, questoes[index].questao, questoes[index].maximo, nota);
        });
      }
      return Number(edicao);
    });
    if (id === null) return Response.json({ erro: 'Esta edição já está no histórico.' }, { status: 409 });
    return Response.json({ id }, { status: 201 });
  } catch {
    return Response.json({ erro: 'A importação não foi gravada. Tente novamente.' }, { status: 500 });
  }
}

