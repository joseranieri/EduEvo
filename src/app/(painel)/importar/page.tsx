import FormImportacao from '@/components/form-importacao';
import { exigirUsuario } from '@/server/sessao';

export default async function Importar() {
  const usuario = await exigirUsuario();
  const ano = Number(new Intl.DateTimeFormat('pt-BR', { year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(new Date()));
  return <><div><p className="kicker muted">Banco de avaliações</p><h1>Importar notas</h1>
    <p className="muted mt-2">Selecione um CSV com referências pseudonimizadas, turma e notas por questão.</p></div>
    <FormImportacao escola={usuario.escola} ano={ano} /></>;
}
