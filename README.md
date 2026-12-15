# EduEvo

O EduEvo acompanhará o desempenho em **Matemática** de estudantes da rede pública municipal. A equipe pedagógica poderá comparar simulados, localizar habilidades que precisam de recomposição e acompanhar turmas e estudantes ao longo do ano letivo.

Este repositório contém a especificação, a estrutura inicial de pastas e exemplos verificáveis. A aplicação Next.js ainda precisa ser implementada.

## Como explorar o projeto

1. Consulte as [regras pedagógicas](docs/regras.md) para entender o cálculo dos indicadores.
2. Compare o [mapa de questões](examples/matriz.csv) com as [notas fictícias](examples/notas.csv). Os resultados esperados estão nas regras.
3. Veja a [arquitetura e a ordem de implementação](docs/arquitetura.md) e o [esquema SQLite](db/migrations/001_inicial.sql).

## Fluxo previsto

Após entrar, o usuário seleciona escola, ano letivo, ano escolar e edição. Confere o vínculo entre questões e habilidades, revisa a qualidade do CSV e confirma a carga. O painel permite filtrar por turma, consultar a evolução e exportar relatórios. O histórico permite reabrir cada importação.

## Referência

A especificação parte do [SAIP na revisão 81f04b0](https://github.com/joseranieri/saip/tree/81f04b0f8f72025d378672fbdd8e34f7eb55f73f). O EduEvo adotará Next.js com App Router, TypeScript, Tailwind CSS e SQLite. A matriz de Língua Portuguesa do SAIP será substituída por matrizes de Matemática fornecidas pela rede.
