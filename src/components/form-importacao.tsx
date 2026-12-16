'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CloudUpload, Check } from 'lucide-react';
import { Campo, Secao, Tabela } from './ui';

type Previa = { assinatura: string; totalErros: number; errors: string[]; linhas: number; colunas: string[];
  cobertura: number[]; qualidade: { validas: number; vazias: number; duplicados: number; ignoradas: number[] };
  amostra: { grupo: string; notas: (number | null)[] }[];
  questoes: { questao: string; habilidade: string | null; maximo: number }[] };

export default function FormImportacao({ escola, ano }: { escola: string | null; ano: number }) {
  const [previa, setPrevia] = useState<Previa>();
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();

  async function enviar(confirmar: boolean) {
    if (!form.current || !form.current.reportValidity()) return;
    const payload = new FormData(form.current);
    if (confirmar && previa) payload.set('confirmacao', previa.assinatura);
    setOcupado(true);
    setErro('');
    try {
      const resposta = await fetch('/api/importacoes', { method: 'POST', body: payload });
      if (!resposta.ok) {
        const body = await resposta.json().catch(() => ({}));
        setErro(body.erro ?? 'Falha ao processar a importação.');
      } else if (confirmar) {
        const { id } = await resposta.json();
        router.push('/?edicao=' + id);
        router.refresh();
      } else {
        setPrevia(await resposta.json() as Previa);
      }
    } catch {
      setErro('Não foi possível enviar o arquivo.');
    } finally {
      setOcupado(false);
    }
  }

  return <>
    <form ref={form} className="panel space-y-4" onSubmit={(e) => { e.preventDefault(); void enviar(false); }} onChange={() => setPrevia(undefined)}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Campo label="Nome da importação"><input name="titulo" maxLength={120} required placeholder="Simulado de Matemática" /></Campo>
        <Campo label="Escola"><input name="escola" required maxLength={120} defaultValue={escola ?? ''} readOnly={escola !== null} /></Campo>
        <Campo label="Ano letivo"><input name="ano_letivo" type="number" required min={1900} max={2200} defaultValue={ano} /></Campo>
        <Campo label="Ano escolar"><input name="ano_escolar" type="number" required min={1} max={9} defaultValue={8} /></Campo>
        <Campo label="Nº do simulado"><input name="numero" type="number" required min={1} max={999} defaultValue={1} /></Campo>
        <Campo label="Valor máximo por questão"><input name="maximo" type="number" step="any" min="0.000001" required defaultValue={1} /></Campo>
        <Campo label="Matriz de descritores"><select name="modo"><option value="catalogo">SAEB · 8º ano · 1º a 8º simulado</option><option value="manual">Mapeamento manual</option></select></Campo>
        <Campo label="Coluna da referência opaca"><input name="colunaRef" required defaultValue="estudante_ref" /></Campo>
        <Campo label="Coluna da turma"><input name="colunaTurma" required defaultValue="turma" /></Campo>
      </div>
      <Campo label="Arquivo CSV (até 5 MB)"><input name="arquivo" type="file" accept=".csv,.tsv,text/csv,text/plain" required /></Campo>
      <details><summary className="cursor-pointer font-medium">Mapear, excluir ou ajustar colunas</summary>
        <p className="muted my-2 text-sm">Cabeçalhos Q01 e B2Q01 são reconhecidos automaticamente. Use o nome normalizado da coluna, com minúsculas, sem acentos e com sublinhados no lugar de espaços. Use excluir para descartar uma questão reconhecida.</p>
        <Campo label="Mapa de colunas em JSON"><textarea name="mapa" rows={4} spellCheck={false}
          placeholder={'{"item_a":{"questao":"Q01","maximo":10},"q02":{"excluir":true}}'} /></Campo>
      </details>
      <button className="button" disabled={ocupado}><CloudUpload size={17} />{ocupado ? 'Processando…' : 'Revisar arquivo'}</button>
    </form>
    {erro && <p className="alert" role="alert">{erro}</p>}
    {previa && <Secao titulo="Prévia da importação">
      <p>{previa.linhas} registros · {previa.qualidade.validas} notas válidas · {previa.qualidade.vazias} células vazias · {previa.qualidade.duplicados} duplicidades</p>
      <p className="muted text-sm">Colunas detectadas: {previa.colunas.join(', ')}. Colunas descartadas: {previa.qualidade.ignoradas.join(', ') || 'nenhuma'}.</p>
      {previa.totalErros > 0 && <div className="alert" role="alert"><strong>{previa.totalErros} inconsistências</strong>
        <ul className="list-disc pl-5">{previa.errors.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
      <Tabela cabecalhos={['Questão', 'Descritor', 'Nota máxima', 'Cobertura']} linhas={previa.questoes.map((q, i) =>
        [q.questao, q.habilidade ?? 'Pendente', q.maximo, previa.cobertura[i] + '/' + previa.linhas])} />
      <h3>Amostra de notas</h3>
      <Tabela cabecalhos={['Turma', ...previa.questoes.map((q) => q.questao)]} linhas={previa.amostra.map((p) =>
        [p.grupo, ...p.notas.map((v) => v ?? '—')])} />
      {!previa.totalErros && <button type="button" className="button" disabled={ocupado} onClick={() => void enviar(true)}>
        <Check size={16} /> {ocupado ? 'Gravando…' : 'Confirmar e salvar'}</button>}
    </Secao>}
  </>;
}
