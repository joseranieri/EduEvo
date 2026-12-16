import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { relatorio } from '@/server/edicoes';
import { agrupar, faixa, numero } from '@/modules/indicadores/calcular';
import { macroEixos } from '@/modules/matematica/macro-eixos';

type Dados = NonNullable<ReturnType<typeof relatorio>>;
type Valor = string | number | null;
type Barra = { nome: string; valor: number | null };
const verde = rgb(.03, .43, .36);
const fundo = rgb(.93, .97, .95);
const escuro = rgb(.09, .2, .18);
const cinza = rgb(.3, .39, .38);
const linha = rgb(.83, .89, .87);
const branco = rgb(1, 1, 1);
const roxo = rgb(.44, .29, .67);
const vermelho = rgb(.67, .24, .31);
const ocre = rgb(.62, .35, .10);
const pct = (valor: number | null) => valor === null ? '—' : numero(valor) + '%';
const largura = 515;
const margem = 40;

class RelatorioPdf {
  private pagina!: PDFPage;
  private y = 0;

  constructor(private doc: PDFDocument, private fonte: PDFFont, private negrito: PDFFont) {
    this.novaPagina();
  }

  private novaPagina() {
    this.pagina = this.doc.addPage([595, 842]);
    this.pagina.drawRectangle({ x: 0, y: 768, width: 595, height: 74, color: escuro });
    this.pagina.drawSvgPath('M0 18 L9 9 L15 14 L26 2 M18 2 H26 V10 M0 25 Q8 22 13 27 Q19 22 27 25',
      { x: 42, y: 821, borderColor: branco, borderWidth: 1.8 });
    this.texto('EduEvo', 80, 803, 22, this.negrito, branco);
    this.texto('RELATÓRIO PEDAGÓGICO  /  MATEMÁTICA', 81, 784, 9, this.fonte, branco);
    this.y = 747;
  }

  private ajustar(altura: number) {
    if (this.y - altura < 52) this.novaPagina();
  }

  private compativel(texto: string, fonte: PDFFont) {
    return [...texto.replace(/\s/g, ' ')].map((caractere) => {
      try { fonte.encodeText(caractere); return caractere; } catch { return '?'; }
    }).join('');
  }

  private quebrar(texto: string, maximo: number, tamanho: number, fonte = this.fonte) {
    let restante = this.compativel(texto, fonte);
    const linhas: string[] = [];
    while (restante.length) {
      let fim = 1;
      while (fim < restante.length && fonte.widthOfTextAtSize(restante.slice(0, fim + 1), tamanho) <= maximo) fim++;
      if (fim < restante.length && restante.lastIndexOf(' ', fim) > 0) fim = restante.lastIndexOf(' ', fim);
      linhas.push(restante.slice(0, fim));
      restante = restante.slice(fim).trimStart();
    }
    return linhas;
  }

  private texto(valor: string, x: number, y: number, size = 9, font = this.fonte, color = escuro) {
    this.pagina.drawText(this.compativel(valor, font), { x, y, size, font, color });
  }

  secao(indice: string, nome: string, subtitulo: string, alturaConteudo = 50) {
    this.ajustar(59 + alturaConteudo);
    this.pagina.drawRectangle({ x: margem, y: this.y - 28, width: largura, height: 28, color: verde });
    this.texto(indice + '  ' + nome, margem + 10, this.y - 18, 12, this.negrito, branco);
    this.y -= 42;
    this.paragrafo(subtitulo);
  }

  paragrafo(texto: string) {
    for (const parte of this.quebrar(texto, largura, 9)) {
      this.ajustar(14);
      this.texto(parte, margem, this.y, 9, this.fonte, cinza);
      this.y -= 13;
    }
    this.y -= 8;
  }

  cartoes(cartoes: [string, string][]) {
    this.ajustar(73);
    const larguraCartao = (largura - (cartoes.length - 1) * 8) / cartoes.length;
    cartoes.forEach(([nome, valor], i) => {
      const x = margem + i * (larguraCartao + 8);
      this.pagina.drawRectangle({ x, y: this.y - 55, width: larguraCartao, height: 55, color: fundo });
      this.texto(nome, x + 9, this.y - 17, 8, this.fonte, cinza);
      this.texto(valor, x + 9, this.y - 39, 19, this.negrito, verde);
    });
    this.y -= 71;
  }

  tabela(cabecalhos: string[], larguras: number[], linhas: Valor[][]) {
    if (!linhas.length) return;
    const tamanho = 8;
    const calcular = (valores: Valor[], fonte: PDFFont) => valores.map((valor, i) =>
      this.quebrar(typeof valor === 'number' ? numero(valor) : valor ?? '—', larguras[i] - 12, tamanho, fonte));
    const medida = (partes: string[][]) => Math.max(1, ...partes.map((parte) => parte.length)) * 10 + 9;
    const desenhar = (partes: string[][], destaque: boolean, listrada: boolean) => {
      const altura = medida(partes);
      if (destaque || listrada) this.pagina.drawRectangle({
        x: margem, y: this.y - altura, width: largura, height: altura, color: destaque ? verde : fundo,
      });
      let x = margem;
      partes.forEach((partesCelula, i) => {
        partesCelula.forEach((parte, j) => this.texto(parte, x + 6, this.y - 12 - j * 10,
          tamanho, destaque ? this.negrito : this.fonte, destaque ? branco : escuro));
        x += larguras[i];
      });
      this.y -= altura;
      this.pagina.drawLine({ start: { x: margem, y: this.y }, end: { x: margem + largura, y: this.y }, color: linha, thickness: .35 });
    };
    const cabecalho = calcular(cabecalhos, this.negrito);
    this.ajustar(medida(cabecalho) + medida(calcular(linhas[0], this.fonte)));
    desenhar(cabecalho, true, false);
    linhas.forEach((item, i) => {
      const partes = calcular(item, this.fonte);
      if (this.y - medida(partes) < 52) {
        this.novaPagina();
        desenhar(cabecalho, true, false);
      }
      desenhar(partes, false, i % 2 === 0);
    });
    this.y -= 18;
  }

  barras(titulo: string, dados: Barra[], contagem = false, porFaixa = false) {
    const itens = dados.filter((item): item is { nome: string; valor: number } => item.valor !== null).slice(0, 12);
    if (!itens.length) return;
    const altura = itens.length * 18 + 42;
    const teto = contagem ? Math.max(1, ...itens.map((item) => item.valor)) : 100;
    this.ajustar(altura);
    this.texto(titulo, margem, this.y, 10, this.negrito);
    this.y -= 19;
    for (const item of itens) {
      this.texto(this.quebrar(item.nome, 155, 8)[0] ?? '', margem, this.y - 1, 8);
      const comprimento = item.valor / teto * 296;
      this.pagina.drawRectangle({ x: 202, y: this.y - 3, width: 296, height: 10, color: fundo });
      const cor = porFaixa ? (item.valor >= 70 ? verde : item.valor >= 50 ? ocre : vermelho) : verde;
      if (comprimento > 0) this.pagina.drawRectangle({ x: 202, y: this.y - 3, width: comprimento, height: 10, color: cor });
      this.texto(contagem ? numero(item.valor) : pct(item.valor), 504, this.y - 1, 8, this.negrito);
      this.y -= 18;
    }
    this.y -= 13;
  }

  evolucao(titulo: string, rotulos: string[], series: { nome: string; valores: (number | null)[] }[]) {
    if (!series.some((serie) => serie.valores.some((valor) => valor !== null))) return;
    const cores = [verde, roxo];
    this.ajustar(180);
    this.texto(this.quebrar(titulo, largura, 10, this.negrito)[0], margem, this.y, 10, this.negrito);
    const base = this.y - 129;
    const x0 = 72;
    const x = (i: number) => x0 + (rotulos.length === 1 ? 230 : 456 * i / (rotulos.length - 1));
    for (const valor of [0, 25, 50, 75, 100]) {
      const y = base + valor;
      this.texto(valor + '%', margem, y - 2, 8, this.fonte, cinza);
      this.pagina.drawLine({ start: { x: x0, y }, end: { x: 530, y }, color: linha, thickness: .5 });
    }
    const intervalo = Math.ceil(rotulos.length / 10);
    rotulos.forEach((rotulo, i) => {
      if (i % intervalo === 0 || i === rotulos.length - 1) this.texto(rotulo, x(i) - 7, base - 12, 7);
    });
    series.forEach((serie, index) => {
      const cor = cores[index % cores.length];
      serie.valores.forEach((valor, i) => {
        if (valor === null) return;
        const anterior = serie.valores[i - 1];
        if (anterior != null) this.pagina.drawLine({
          start: { x: x(i - 1), y: base + anterior }, end: { x: x(i), y: base + valor }, color: cor, thickness: 1.6,
        });
        this.pagina.drawCircle({ x: x(i), y: base + valor, size: 2.5, color: cor });
      });
      this.pagina.drawRectangle({ x: margem + index * 223, y: base - 32, width: 7, height: 7, color: cor });
      this.texto(serie.nome, margem + 12 + index * 223, base - 31, 8);
    });
    this.y = base - 51;
  }

  caixa(item: Dados['itens'][number]) {
    const { minimo, q1, mediana, q3, maximo, escala } = item;
    if (minimo === null || q1 === null || mediana === null || q3 === null || maximo === null) return;
    this.ajustar(66);
    this.texto('Diagrama de caixa', margem, this.y, 10, this.negrito);
    const x = (v: number) => margem + 15 + v / escala * 482;
    const y = this.y - 26;
    this.pagina.drawLine({ start: { x: x(minimo), y }, end: { x: x(maximo), y }, color: verde, thickness: 1.3 });
    this.pagina.drawRectangle({ x: x(q1), y: y - 8, width: Math.max(1, x(q3) - x(q1)), height: 16, color: fundo, borderColor: verde, borderWidth: 1 });
    for (const valor of [minimo, mediana, maximo]) this.pagina.drawLine({
      start: { x: x(valor), y: y - 8 }, end: { x: x(valor), y: y + 8 }, color: verde, thickness: 1.2,
    });
    this.texto('0', margem + 15, y - 20, 8);
    this.texto(numero(escala), margem + 497, y - 20, 8);
    this.y -= 66;
  }

  finalizar() {
    const paginas = this.doc.getPages();
    paginas.forEach((pagina, i) => {
      pagina.drawLine({ start: { x: margem, y: 39 }, end: { x: margem + largura, y: 39 }, color: linha, thickness: .6 });
      pagina.drawText('EduEvo  |  Indicadores de aprendizagem', { x: margem, y: 23, size: 8, font: this.fonte, color: cinza });
      pagina.drawText((i + 1) + ' / ' + paginas.length, { x: 515, y: 23, size: 8, font: this.fonte, color: cinza });
    });
    return this.doc.save();
  }
}

export async function gerarPdf(data: Dados) {
  const documento = await PDFDocument.create();
  documento.setTitle('EduEvo - Relatório pedagógico de Matemática');
  const pdf = new RelatorioPdf(documento, await documento.embedFont(StandardFonts.Helvetica), await documento.embedFont(StandardFonts.HelveticaBold));
  const turmas = data.selecionadas.flatMap(({ edicao, turmas }) => turmas.map((turma) => ({ edicao, ...turma })));
  const ranking = [...data.habilidades].sort((a, b) => (a.percentual ?? 101) - (b.percentual ?? 101));
  const cobertura = data.itens.map((q) => ({ nome: '#' + q.edicao + ' · ' + q.questao, valor: q.total ? q.n / q.total * 100 : null }));

  pdf.secao('01', 'Visão geral', [
    data.filtro.escola || 'Escolas autorizadas', data.filtro.ano || 'Todos os anos',
    data.filtro.serie ? data.filtro.serie + 'º ano' : '', data.filtro.turma ? 'Turma ' + data.filtro.turma : '',
    data.filtro.edicao ? 'Carga #' + data.filtro.edicao : '',
    data.filtro.estudante ? 'Recorte individual' : data.filtro.coorte ? 'Coorte #' + data.filtro.coorte : 'Recorte agregado',
  ].filter(Boolean).join(' · '));
  pdf.cartoes([['Aproveitamento', pct(data.percentual)], ['Avaliações', numero(data.selecionadas.length)],
    ['Completude', pct(data.cobertura)], ['Turmas', numero(data.turmas)]]);
  pdf.barras('Composição dos indicadores avaliados', [
    { nome: 'Questões com notas', valor: data.itens.filter((item) => item.histograma.length).length },
    { nome: 'Habilidades com médias agregadas', valor: data.itens.filter((item) => !item.histograma.length && item.n > 0).length },
  ], true);
  pdf.barras('Participações por faixa de desempenho', data.distribuicao.map((item) => ({ nome: item.nome, valor: item.quantidade })), true);
  if (data.participacoesAgregadas) pdf.paragrafo('As cargas agregadas contribuem para as médias de habilidades e excluem a distribuição de notas individuais.');

  pdf.secao('02', 'Evolução das avaliações', 'Histórico das séries no recorte. As linhas separam escola, ano, série e formato nas comparações agregadas.');
  for (const [grupo, edicoes] of agrupar(data.evolucao, (item) => item.grupo)) {
    const rotulos = edicoes.map((item) => grupo === 'Histórico selecionado' ? item.ano + '/S' + item.numero : 'S' + item.numero);
    pdf.paragrafo(grupo);
    pdf.evolucao('Aproveitamento por edição', rotulos, [{ nome: 'Aproveitamento', valores: edicoes.map((p) => p.percentual) }]);
    pdf.evolucao('Evolução dos macro-eixos', rotulos, macroEixos.map((eixo) => ({
      nome: eixo.nome, valores: edicoes.map((p) => p.macroEixos.find((item) => item.id === eixo.id)?.percentual ?? null),
    })));
    pdf.tabela(['Avaliação', 'Participações', 'Média', 'Variação (p.p.)', 'Conceitos', 'Problemas'],
      [175, 70, 57, 75, 69, 69], edicoes.map((p) => [p.nome, p.estudantes, pct(p.percentual), p.variacao,
        ...p.macroEixos.map((eixo) => pct(eixo.percentual))]));
    const ids = new Set(edicoes.map((item) => item.id));
    const recorrente = data.recorrentes.find(([, pontos]) => pontos.filter((p) => ids.has(p.id)).length > 1);
    if (recorrente) {
      const valores = new Map(recorrente[1].map((p) => [p.id, p.percentual]));
      pdf.evolucao('Habilidade recorrente em destaque', rotulos, [{
        nome: recorrente[0], valores: edicoes.map((edicao) => valores.get(edicao.id) ?? null),
      }]);
    }
  }

  pdf.secao('03', 'Habilidades e macro-eixos', 'A média do macro-eixo atribui o mesmo peso a cada habilidade com dados.');
  pdf.barras('Habilidades com menor aproveitamento', ranking.map((item) => ({ nome: item.nome, valor: item.percentual })), false, true);
  pdf.barras('Aproveitamento por macro-eixo', data.macroEixos.map((item) => ({ nome: item.nome, valor: item.percentual })));
  pdf.barras('Habilidades por faixa pedagógica', [...agrupar(ranking, (item) => faixa(item.percentual))]
    .map(([nome, itens]) => ({ nome, valor: itens.length })), true);
  pdf.tabela(['Código', 'Indicadores', 'Aproveitamento', 'Faixa pedagógica'], [118, 70, 103, 224],
    ranking.map((item) => [item.nome, item.questoes, pct(item.percentual), faixa(item.percentual)]));
  for (const eixo of macroEixos) pdf.paragrafo(eixo.nome + '. ' + eixo.descricao);

  pdf.secao('04', 'Estatística descritiva', 'Notas por questão na escala original. Cargas agregadas exibem médias e cobertura.');
  const candidatos = data.itens.filter((item) => item.histograma.length);
  const exemplo = candidatos.find((item) => (item.amplitude ?? 0) > 0) ?? candidatos[0];
  if (exemplo) {
    pdf.barras('Histograma · carga #' + exemplo.edicao + ' / ' + exemplo.questao, exemplo.histograma, true);
    pdf.caixa(exemplo);
  }
  pdf.tabela(['Carga', 'Indicador', 'Escala', 'Válidas', 'Média', 'Mediana', 'Mín.', 'Máx.', 'Desvio'],
    [52, 102, 48, 53, 52, 55, 47, 49, 57], data.itens.map((q) => [
      '#' + q.edicao, q.questao, q.escala, q.n, q.media, q.mediana, q.minimo, q.maximo, q.desvio,
    ]));

  pdf.secao('05', 'Frequência e comparação por turma', 'Os gráficos destacam até 12 grupos. As tabelas incluem todo o recorte.');
  pdf.barras('Participações por turma', turmas.map((t) => ({ nome: '#' + t.edicao.id + ' · ' + t.nome, valor: t.estudantes })), true);
  pdf.barras('Aproveitamento por turma', turmas.map((t) => ({ nome: '#' + t.edicao.id + ' · ' + t.nome, valor: t.percentual })));
  pdf.tabela(['Escola', 'Carga', 'Turma', 'Participações', 'Aproveitamento'], [165, 53, 105, 87, 105],
    turmas.map((t) => [t.edicao.escola, '#' + t.edicao.id, t.nome, t.estudantes, pct(t.percentual)]));

  pdf.secao('06', 'Qualidade dos dados', 'A completude considera o número de notas válidas em relação ao esperado no recorte.',
    Math.min(12, cobertura.filter((item) => item.valor !== null).length) * 18 + 42);
  pdf.barras('Completude por indicador', cobertura);
  pdf.tabela(['Carga', 'Indicador', 'Válidas', 'Esperadas', 'Completude'], [64, 191, 74, 85, 101],
    data.itens.map((q, i) => ['#' + q.edicao, q.questao, q.n, q.total, pct(cobertura[i].valor)]));
  return pdf.finalizar();
}
