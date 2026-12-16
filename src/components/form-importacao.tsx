'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CloudUpload, Check } from 'lucide-react';
import { Campo, Secao, Tabela } from './ui';
import type { TurmaAgregada } from '@/modules/importacao/habilidades';

type Previa = { assinatura: string; totalErros: number; errors: string[]; linhas: number; colunas: string[];
  formato?: undefined;
  cobertura: number[]; qualidade: { validas: number; vazias: number; duplicados: number; ignoradas: number[] };
  amostra: { grupo: string; notas: (number | null)[] }[];
  questoes: { questao: string; habilidade: string | null; maximo: number }[] };

export default function FormImportacao({ escola, ano }: { escola: string | null; ano: number }) {
  const [previa, setPrevia] = useState<Previa | {
    formato: 'habilidades'; assinatura: string; totalErros: number; errors: string[]; linhas: number;
    grupos: TurmaAgregada[]; suprimidas: number;
  }>();
  const [modo, setModo] = useState('habilidades');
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
        setPrevia(await resposta.json());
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
        <Campo label="Formato do arquivo"><select name="modo" value={modo} onChange={(event) => setModo(event.target.value)}>
          <option value="habilidades">Habilidades por aluno · somente agregados</option>
          <option value="catalogo">Notas por questão · matriz SAEB</option>
          <option value="manual">Notas por questão · mapeamento manual</option>
        </select></Campo>
        {modo !== 'habilidades' && <>
        <Campo label="Valor máximo por questão"><input name="maximo" type="number" step="any" min="0.000001" required defaultValue={1} /></Campo>
        <Campo label="Coluna da referência opaca"><input name="colunaRef" required defaultValue="estudante_ref" /></Campo>
        <Campo label="Coluna da turma"><input name="colunaTurma" required defaultValue="turma" /></Campo>
        </>}
      </div>
      {modo === 'habilidades' && <p className="muted text-sm">
        Confirme a escola e a avaliação antes de enviar. O EduEvo salva médias por turma e habilidade. Nomes,
        notas individuais, nota geral e classificação da origem são descartados.
      </p>}
      <Campo label="Arquivo CSV (até 5 MB)"><input name="arquivo" type="file" accept=".csv,.tsv,text/csv,text/plain" required /></Campo>
      {modo !== 'habilidades' && <details><summary className="cursor-pointer font-medium">Mapear, excluir ou ajustar colunas</summary>
        <p className="muted my-2 text-sm">Cabeçalhos Q01 e B2Q01 são reconhecidos automaticamente. Use o nome normalizado da coluna, com minúsculas, sem acentos e com sublinhados no lugar de espaços. Use excluir para descartar uma questão reconhecida.</p>
        <Campo label="Mapa de colunas em JSON"><textarea name="mapa" rows={4} spellCheck={false}
          placeholder={'{"item_a":{"questao":"Q01","maximo":10},"q02":{"excluir":true}}'} /></Campo>
      </details>}
      <button className="button" disabled={ocupado}><CloudUpload size={17} />{ocupado ? 'Processando…' : 'Revisar arquivo'}</button>
    </form>
    {erro && <p className="alert" role="alert">{erro}</p>}
    {previa && <Secao titulo="Prévia da importação">
      {previa.formato === 'habilidades' ? <>
        <p>{previa.linhas} registros lidos · {previa.grupos.length} turmas com dados liberados · {previa.suprimidas} combinações de turma e habilidade suprimidas</p>
        <Tabela cabecalhos={['Turma', 'Habilidade', 'Média arredondada', 'Registros válidos']}
          linhas={previa.grupos.flatMap((g) => g.habilidades.map((h) => [g.turma, h.codigo, h.media + '%', h.validas]))} />
      </> : <>
      <p>{previa.linhas} registros · {previa.qualidade.validas} notas válidas · {previa.qualidade.vazias} células vazias · {previa.qualidade.duplicados} duplicidades</p>
      <p className="muted text-sm">Colunas detectadas: {previa.colunas.join(', ')}. Colunas descartadas: {previa.qualidade.ignoradas.join(', ') || 'nenhuma'}.</p>
      <Tabela cabecalhos={['Questão', 'Descritor', 'Nota máxima', 'Cobertura']} linhas={previa.questoes.map((q, i) =>
        [q.questao, q.habilidade ?? 'Pendente', q.maximo, previa.cobertura[i] + '/' + previa.linhas])} />
      <h3>Amostra de notas</h3>
      <Tabela cabecalhos={['Turma', ...previa.questoes.map((q) => q.questao)]} linhas={previa.amostra.map((p) =>
        [p.grupo, ...p.notas.map((v) => v ?? '—')])} />
      </>}
      {previa.totalErros > 0 && <div className="alert" role="alert"><strong>{previa.totalErros} inconsistências</strong>
        <ul className="list-disc pl-5">{previa.errors.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
      {!previa.totalErros && <button type="button" className="button" disabled={ocupado} onClick={() => void enviar(true)}>
        <Check size={16} /> {ocupado ? 'Gravando…' : 'Confirmar e salvar'}</button>}
    </Secao>}
  </>;
}
