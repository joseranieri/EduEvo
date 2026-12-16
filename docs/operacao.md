# Operação do EduEvo

## Configuração local

| Variável | Finalidade | Padrão |
| --- | --- | --- |
| `EDUEVO_ADMIN` | Identificador da conta inicial | `admin` |
| `EDUEVO_PASSWORD` | Senha de criação, entre 10 e 200 caracteres | Preencher em `.env.local` |
| `EDUEVO_DB` | Arquivo SQLite, fora de `public` | `data/eduevo.sqlite` |
| `EDUEVO_HTTPS` | Marcação de cookie seguro e origem HTTPS esperada | `0` para loopback HTTP |

A configuração usa `.env.example` como modelo. Se a conta inicial já existe, altere sua senha em **Configurações**. A configuração de criação não redefine a senha gravada. Contas escolares são administradas nessa tela.

## Comandos no Windows

| Comando | Uso |
| --- | --- |
| `npm.cmd ci` | Instalar as versões do arquivo de bloqueio |
| `npm.cmd run dev` | Servidor local de desenvolvimento |
| `npm.cmd run build` e `npm.cmd start` | Compilar e iniciar a experiência local de produção |
| `npm.cmd test` e `npm.cmd run lint` | Conferir testes e regras de código |

Se o Node do terminal for incompatível, uma instalação em `data/runtime` é localizada pelo iniciador. Para instalar uma cópia local compatível, execute `npm.cmd install --prefix data/runtime node@24`. Depois, reinicie o processo do servidor.

## Atualização e recuperação

1. Pare o servidor e faça um backup local protegido do arquivo de banco e dos arquivos auxiliares WAL e SHM, caso existam. Mantenha a cópia fora da pasta pública e do pacote de distribuição.
2. Atualize os arquivos da aplicação, preserve `.env.local` e o caminho configurado do banco e execute `npm.cmd ci`.
3. Inicie o servidor. A abertura do banco aplica as migrações pendentes em ordem e registra cada migração concluída.
4. Confira o login, a página inicial e a lista de avaliações. Para testar restauração, use uma cópia do backup em caminho separado, configurada em `EDUEVO_DB`.

| Sintoma | Verificação |
| --- | --- |
| `DrizzleQueryError` na abertura | Confira a versão real do Node e reinicie usando o iniciador do projeto. |
| Tabela `habilidades_agregadas` ausente | Confira se a revisão contém `db/migrations/003_habilidades_agregadas.sql` e se o servidor abriu o banco configurado. |
| Edição já existe | Selecione o registro no **Histórico** ou informe o número correspondente a uma nova edição. |
| CSV falha na prévia | Revise o formato escolhido, a escola, a avaliação, os cabeçalhos e os valores fora de escala. |
| Alguns indicadores ficaram em branco | Verifique ausência de cobertura, supressão na carga agregada ou falta de descritor reconhecido no catálogo. |

Para demonstrações ou conferências de instalação, use o exemplo fictício descrito no [README](../README.md).
