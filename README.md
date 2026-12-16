# EduEvo

Aplicação local de acompanhamento da aprendizagem em Matemática para equipes pedagógicas. O painel reúne notas por questão, habilidades do SAEB, unidades temáticas, comparações entre turmas e séries de evolução.

O projeto usa Next.js com App Router, TypeScript estrito, Tailwind CSS e SQLite com Drizzle ORM.

## Executar no Windows

Use Node.js 22 LTS a partir de 22.16 ou Node.js 24 LTS. Para instalar as dependências e preparar a configuração, execute na raiz:

~~~powershell
npm.cmd ci
Copy-Item .env.example .env.local
~~~

Em `.env.local`, preencha `EDUEVO_PASSWORD` com uma senha exclusiva de pelo menos 10 caracteres. O usuário inicial é `admin` e pode ser definido em `EDUEVO_ADMIN`. A primeira visita à tela de login cria a conta e aplica as migrações ao banco local. Depois que a conta for criada, a senha pode ser removida da configuração e alterada no painel. A criação inicial usa a configuração uma única vez.

~~~powershell
npm.cmd run dev
~~~

Acesse http://127.0.0.1:3000. Para rodar a compilação de produção localmente, execute `npm.cmd run build` e `npm.cmd start`. Os comandos de verificação são `npm.cmd test` e `npm.cmd run lint`.

Se o Node.js do terminal for incompatível, os comandos do EduEvo usam a instalação local em `data/runtime` quando disponível. Para instalar o Node.js 24 só neste projeto, execute `npm.cmd install --prefix data/runtime node@24`.

## Importar e consultar

Consulte a [definição dos macro-eixos e a correspondência dos gráficos com o SAIP](docs/macro-eixos.md).

Se o CSV veio do relatório **Habilidades por aluno**, use o formato **Habilidades por aluno · somente agregados**. Esse fluxo salva resultados por turma e habilidade. [Guia e registro da alteração](docs/importacao-habilidades.md).

Para arquivos de notas por questão, siga os passos abaixo.

1. Entre, abra **Importar notas** e escolha a escola, o período, a série e o número do simulado.
2. Informe o valor máximo por questão e envie um CSV com turma e referência pseudonimizada estável. Para os oito simulados do 8º ano, selecione **SAEB · 8º ano · 1º a 8º simulado** e consulte **Matriz SAEB** para conferir os cabeçalhos. Notas são numéricas. O gabarito pode ser consultado na matriz.
3. Revise a amostra e a cobertura. Ajuste o mapeamento se os cabeçalhos forem diferentes ou algumas questões tiverem outra escala. Confirme para gravar.
4. Use **Visão geral** e **Evolução** para consultar os resultados e exportar PDF, Excel, CSV ou JSON. O **Histórico** reabre cargas salvas. Em **Configurações**, o administrador cria acessos restritos a uma escola e define quem pode consultar estudantes e coortes.

As questões Q01 e B2Q01 são exemplos de cabeçalhos reconhecidos. Nos primeiros três simulados, Q14 a Q26 representam o segundo bloco. O cabeçalho B2Q01 continua aceito como referência à primeira questão do segundo bloco. Nas demais edições o catálogo mantém a numeração original.

## Reproduzir os dados fictícios

Importe [notas.csv](examples/notas.csv) com o modo **Mapeamento manual** e cole o conteúdo de [mapa-exemplo.json](examples/mapa-exemplo.json) no campo de mapeamento. Escolha uma escola de teste e uma edição ainda livre. Compare as médias com os [resultados esperados](docs/regras.md#conferência-com-os-exemplos).

Consulte a [arquitetura](docs/arquitetura.md) e a [procedência do catálogo](docs/catalogo.md). A organização funcional usa como referência o [SAIP na revisão 81f04b0](https://github.com/joseranieri/saip/tree/81f04b0f8f72025d378672fbdd8e34f7eb55f73f).
