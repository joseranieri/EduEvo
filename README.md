<div align="center">
  <img src="public/eduevo.svg" width="78" height="78" alt="Marca do EduEvo">
  <h1>EduEvo</h1>
  <p>Acompanhamento da aprendizagem em Matemática para equipes pedagógicas</p>
  <p><strong>v1.0.0</strong> · Next.js · TypeScript · Tailwind CSS · SQLite</p>
</div>

O EduEvo reúne resultados de avaliações, mostra onde as turmas precisam de apoio e permite acompanhar a evolução ao longo do ano letivo. A aplicação roda no navegador e mantém a base SQLite no computador em que o servidor é executado.

| Você quer… | Abra… |
| --- | --- |
| Conferir e registrar um CSV | **Importar notas** |
| Comparar turmas, níveis de desempenho e cobertura | **Visão geral** |
| Ver a evolução dos macro-eixos e das habilidades recorrentes | **Evolução** |
| Consultar os descritores dos oito simulados do 8º ano | **Matriz SAEB** |
| Reabrir uma avaliação ou exportar resultados | **Histórico** ou o botão de exportação no painel |

## Comece em três passos

1. **Instale as dependências.** Use Node.js 22 LTS a partir da versão 22.16 ou Node.js 24 LTS. Abra o PowerShell na raiz do projeto.

   ~~~powershell
   npm.cmd ci
   if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
   ~~~

2. **Configure o acesso.** Defina `EDUEVO_PASSWORD` em `.env.local` com uma senha exclusiva de pelo menos 10 caracteres. O usuário inicial é `admin`, configurável em `EDUEVO_ADMIN`.

3. **Inicie o servidor.** Execute `npm.cmd run dev` e abra [127.0.0.1:3000](http://127.0.0.1:3000). Na primeira visita ao login, o EduEvo aplica as migrações e prepara a conta inicial.

Para executar a compilação local de produção, use `npm.cmd run build` e depois `npm.cmd start`. O [guia de operação](docs/operacao.md) explica como usar o Node local, atualizar e restaurar o banco.

## Escolha o formato de importação

| O arquivo contém | Escolha no formulário | O que fica no banco |
| --- | --- | --- |
| Exportação **Habilidades por aluno**, com percentuais em colunas como `9N1.5.A` | **Habilidades por aluno · somente agregados** | Médias liberadas por turma e habilidade. Os registros pessoais são descartados. |
| Referência pseudonimizada, turma e notas por questão, como `Q01` e `B2Q01` | **Notas por questão · matriz SAEB** ou **mapeamento manual** | Resultados com referências pseudonimizadas para análises autorizadas. |

Informe escola, ano letivo, série e número da edição. Confira as inconsistências e a cobertura na prévia antes de confirmar. O [guia de habilidades agregadas](docs/importacao-habilidades.md) explica as regras de supressão e [o catálogo](docs/catalogo.md) detalha a numeração das questões por bloco.

## Experimente com dados fictícios

1. Selecione **Notas por questão · mapeamento manual**.
2. Escolha uma escola de teste e uma edição livre. Anexe [notas.csv](examples/notas.csv) e cole o conteúdo de [mapa-exemplo.json](examples/mapa-exemplo.json) no campo de mapeamento.
3. Confirme a carga. Na edição, o aproveitamento esperado é **58,89%** e a cobertura de Q03 é **2 de 3 registros**. [Cálculo detalhado](docs/regras.md#conferência-com-os-exemplos).

<details>
<summary>Ver uma página do relatório pedagógico com dados fictícios</summary>

<img src="docs/imagens/relatorio-exemplo.png" width="520" alt="Página de exemplo com evolução por macro-eixo, tabela de avaliações e gráfico de habilidades">

</details>

## Documentação

| Guia | Conteúdo |
| --- | --- |
| [Documentação técnica](docs/documentacao-tecnica.md) | Mapa das telas, processamento, banco e relação com o SAIP |
| [Arquitetura](docs/arquitetura.md) | Módulos, acesso e persistência |
| [Operação](docs/operacao.md) | Configuração, testes, backup e restauração |
| [Regras de avaliação](docs/regras.md) | Escalas, médias, faixas e cobertura |
| [Macro-eixos](docs/macro-eixos.md) | Critérios de classificação e evolução |
| [Release v1.0.0](docs/release-v1.0.0.md) | Escopo, verificação e geração dos pacotes |
| [Registro no INPI](docs/registro-inpi.md) | Arquivo de guarda, hash e roteiro para o e-Software |

A organização funcional tem como referência o [SAIP, revisão 81f04b0](https://github.com/joseranieri/saip/tree/81f04b0f8f72025d378672fbdd8e34f7eb55f73f).
