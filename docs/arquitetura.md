# Arquitetura do EduEvo

| Local | Responsabilidade |
| --- | --- |
| `src/app/login` e `src/app/(painel)` | Login, painel, importação, histórico, evolução, matriz e administração |
| `src/app/api` | Entrada do CSV e exportação autenticada |
| `src/components` | Campos, tabelas, navegação, filtros e gráficos |
| `src/modules/importacao` | Leitura com PapaParse e validação com Zod |
| `src/modules/matematica` | Catálogo de descritores e mapeamento por edição |
| `src/modules/indicadores` | Estatística, agregações e faixas |
| `src/modules/relatorios` | Geração de PDF, CSV, JSON e Excel |
| `src/server` | Sessões, autorização, transações, consultas Drizzle e migrações |
| `db/migrations` | Esquema SQLite e alterações versionadas |
| `tests/integration` | Regras de importação, estatística e integridade |

## Armazenamento e acesso

O SQLite usa o driver do Node, o modo WAL e chaves estrangeiras. Cada edição conserva sua escola, série, ano e matriz. Turmas e anos aparecem a partir das cargas. A disciplina e a etapa são fixas nesta versão para Matemática no ensino fundamental. Cada carga é gravada em uma transação e o CSV bruto não é preservado. As cargas por questão têm participações e notas vinculadas à edição. O formato Habilidades por aluno grava apenas os agregados liberados.

Usuários escolares só acessam a escola cadastrada. Administradores podem consultar todas as escolas. Consultas individuais e de coorte exigem permissão explícita. Uma coorte contém as referências presentes em uma edição de origem. As referências devem ser estáveis e únicas na rede para cruzar transferências. As senhas usam scrypt com sal aleatório. Sessões expiram em oito horas e são revogadas ao desativar a conta ou mudar a senha.

## Operação

O banco precisa de disco persistente e deve ficar fora de `public`. Para backup local, pare o aplicativo, copie o arquivo SQLite e seus arquivos auxiliares WAL e SHM caso existam. Faça um teste de restauração em um caminho separado com `EDUEVO_DB`. Em uma instalação HTTPS, configure `EDUEVO_HTTPS=1` para marcar o cookie como seguro.

O painel permite até 5 MB por CSV, 20 mil registros e 250 colunas por carga. Os relatórios usam os filtros ativos. O aproveitamento geral é a média simples das edições com dados no recorte. Na evolução agregada, a variação é calculada dentro da mesma escola, série, ano letivo e tipo de cálculo. A evolução individual e a coorte usam referências persistentes entre edições.

As migrações SQL são aplicadas na abertura do banco e registradas na tabela `migrations`. No desenvolvimento, a conexão ativa confere novos arquivos de migração. Veja o [guia de operação](operacao.md) para atualizar e restaurar o ambiente.
