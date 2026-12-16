import Papa from 'papaparse';
import ExcelJS from 'exceljs';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { relatorio } from '@/server/edicoes';
import { numero } from '@/modules/indicadores/calcular';

type Dados = NonNullable<ReturnType<typeof relatorio>>;
type Celula = string | number | null;

function secoes(data: Dados): { nome: string; colunas: string[]; linhas: Celula[][] }[] {
  const descricoes: Record<string, string> = {
    escola: 'Escola', ano: 'Ano letivo', serie: 'Ano escolar', turma: 'Turma', edicao: 'Carga', coorte: 'Coorte de origem',
  };
  return [
    { nome: 'Resumo', colunas: ['Indicador', 'Valor'], linhas: [
      ['Disciplina', 'Matemática'],
      ['Recorte', data.filtro.estudante ? 'Individual' : data.filtro.coorte ? 'Coorte' : 'Agregado'],
      ...Object.entries(data.filtro).filter(([key, value]) => descricoes[key] && value).map(([key, value]) => [descricoes[key], value ?? null]),
      ['Aproveitamento (%)', data.percentual], ['Notas válidas', data.validas], ['Notas esperadas', data.esperadas],
      ['Metodologia', 'Média das questões mapeadas com notas válidas. Na ausência de mapeamento, entram todas as questões com notas. A média geral dá o mesmo peso a cada edição com dados. Variação em pontos percentuais.'],
    ] },
    { nome: 'Evolução', colunas: ['Escola','Ano letivo','Ano escolar','Edição','Estudantes','Questões usadas','Aproveitamento (%)','Variação (p.p.)'],
      linhas: data.evolucao.map((e) => [e.escola,e.ano,e.serie,e.numero,e.estudantes,e.usados,e.percentual,e.variacao]) },
    { nome: 'Turmas', colunas: ['Escola','Ano letivo','Edição','Turma','Estudantes','Aproveitamento (%)'],
      linhas: data.selecionadas.flatMap(({edicao, turmas}) => turmas.map((t) => [edicao.escola,edicao.ano_letivo,edicao.numero,t.nome,t.estudantes,t.percentual])) },
    ...([['Habilidades', data.habilidades], ['Unidades', data.unidades], ['Eixos cognitivos', data.eixos],
      ['Escolas', data.comparacoes.escolas], ['Anos letivos', data.comparacoes.anos], ['Anos escolares', data.comparacoes.series]] as const)
      .map(([nome, groups]) => ({ nome, colunas:['Grupo','Aproveitamento (%)'], linhas:groups.map((g) => [g.nome,g.percentual]) })),
    { nome: 'Habilidades recorrentes', colunas: ['Código', 'Avaliação', 'Aproveitamento (%)'],
      linhas: data.recorrentes.flatMap(([codigo, points]) => points.map((p) => [codigo,p.nome,p.percentual])) },
    { nome: 'Distribuição', colunas: ['Faixa','Frequência absoluta','Frequência relativa (%)'],
      linhas: data.distribuicao.map((d) => [d.nome,d.quantidade,d.percentual]) },
    { nome: 'Questões', colunas: ['Carga','Questão','Código','Nota máxima','Válidas','Esperadas','Aproveitamento (%)','Média','Mediana','Mínimo','Máximo','Amplitude','Variância','Desvio','Q1','Q3','P10','P90','Moda'],
      linhas: data.itens.map((q) => [q.edicao,q.questao,q.habilidade,q.maximo,q.n,q.total,q.percentual,q.media,q.mediana,q.minimo,q.maximo,q.amplitude,q.variancia,q.desvio,q.q1,q.q3,q.p10,q.p90,q.modas.map(numero).join(', ')]) },
  ];
}

async function gerarPdf(data: Dados) {
  const document = await PDFDocument.create();
  const fonte = await document.embedFont(StandardFonts.Helvetica);
  const destaque = await document.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(.09,.18,.17);
  const green = rgb(.03,.4,.34);
  let page = document.addPage([595,842]);
  let y = 800;
  function titulo() {
    page.drawText('EduEvo  |  Relatório de Matemática', { x: 40, y, size: 17, font: destaque, color: green });
    y -= 30;
  }
  function linha(value: string, bold = false) {
    const font = bold ? destaque : fonte;
    const safe = [...value].map((character) => {
      try { font.encodeText(character); return character; } catch { return '?'; }
    }).join('');
    let rest = safe;
    while (rest.length) {
      let count = 1;
      while (count < rest.length && font.widthOfTextAtSize(rest.slice(0, count + 1), 9) <= 515) count++;
      if (count < rest.length) {
        const space = rest.lastIndexOf(' ', count);
        if (space > 0) count = space;
      }
      if (y < 45) { page = document.addPage([595,842]); y = 800; titulo(); }
      page.drawText(rest.slice(0, count), { x: 40, y, size: 9, font, color: ink });
      y -= 14;
      rest = rest.slice(count).trimStart();
    }
  }
  titulo();
  for (const section of secoes(data)) {
    if (!section.linhas.length) continue;
    y -= 10;
    linha(section.nome, true);
    linha(section.colunas.join(' | '), true);
    for (const row of section.linhas) linha(row.map((value) => typeof value === 'number' ? numero(value) : value ?? '-').join(' | '));
  }
  document.setTitle('EduEvo - Relatório de Matemática');
  return document.save();
}

export async function exportar(data: Dados, formato: string) {
  if (formato === 'json') {
    const { estudante, ...filtro } = data.filtro;
    return { bytes: JSON.stringify({ ...data, filtro: { ...filtro, individual: Boolean(estudante) } }, null, 2), tipo: 'application/json' };
  }
  if (formato === 'pdf') return { bytes: Buffer.from(await gerarPdf(data)), tipo: 'application/pdf' };
  if (formato === 'xlsx') {
    const workbook = new ExcelJS.Workbook();
    for (const section of secoes(data)) {
      const sheet = workbook.addWorksheet(section.nome);
      sheet.addRow(section.colunas);
      sheet.getRow(1).font = { bold: true, color: { argb: 'FF087763' } };
      for (const row of section.linhas) sheet.addRow(row);
      for (const column of sheet.columns) column.width = 22;
    }
    return { bytes: Buffer.from(await workbook.xlsx.writeBuffer()), tipo: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
  }
  const rows = secoes(data).flatMap(({ nome, colunas, linhas }) =>
    linhas.flatMap((row, index) => row.map((value, cell) => [nome,index + 1,colunas[cell],value])));
  return { bytes: '\uFEFF' + Papa.unparse([['Seção','Registro','Campo','Valor'], ...rows], { delimiter: ';', escapeFormulae: true }), tipo: 'text/csv; charset=utf-8' };
}

