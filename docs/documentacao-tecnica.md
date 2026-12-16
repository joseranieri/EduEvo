# Documentação técnica do EduEvo

**Programa** · EduEvo  
**Versão** · 1.0.0  
**Linguagem principal** · TypeScript  
**Data da revisão documental** · 16 de dezembro de 2026

## Finalidade

O EduEvo é uma aplicação web local que converte resultados de avaliações de Matemática em estatísticas, indicadores de qualidade e séries de acompanhamento pedagógico. A aplicação oferece análises por questão, habilidade, turma e escola, com exportações para o trabalho das equipes pedagógicas.

## Mapa funcional

| Área | Implementação | Resultado |
| --- | --- | --- |
| Acesso | `src/server/sessao.ts`, `src/server/acesso.ts`, `src/app/login` | Administrador inicial, login, logout, troca de senha e permissões de escola |
| Carga de notas | `src/modules/importacao/csv.ts`, `src/server/importar.ts` | Validação, prévia e carga transacional por questão e edição |
| Carga agregada | `src/modules/importacao/habilidades.ts` | Médias por turma e habilidade com arredondamento e supressão |
| Catálogo das avaliações | `src/modules/matematica` | Questões, descritores, gabaritos e macro-eixos |
| Histórico e painel | `src/app/(painel)`, `src/server/edicoes.ts` | Consulta de cargas, resultados, distribuição e completude |
| Evolução | `src/components/grafico-evolucao.tsx`, `src/server/edicoes.ts` | Séries de aproveitamento, macro-eixos e habilidades recorrentes |
| Relatórios | `src/modules/relatorios`, `src/app/api/relatorios` | PDF pedagógico, planilha Excel, CSV e JSON |
| Persistência | `src/server/banco.ts`, `db/migrations` | SQLite com transações, chaves estrangeiras e histórico de migrações |

## Arquitetura e processamento

~~~mermaid
flowchart LR
  A["CSV de avaliação"] --> B["Validação e prévia"]
  B --> C["Confirmação da carga"]
  C --> D["SQLite"]
  D --> E["Consultas por escola e filtros"]
  E --> F["Painel e evolução"]
  E --> G["PDF, Excel, CSV e JSON"]
~~~

Next.js serve páginas e rotas autenticadas. TypeScript descreve os tipos, Zod valida entradas e PapaParse interpreta CSV. As consultas usam Drizzle e o SQLite nativo do Node.js. Tailwind CSS e Recharts compõem a interface. pdf-lib e ExcelJS geram as exportações PDF e Excel.

No formato por questão, o importador valida notas numéricas na escala declarada e usa a referência pseudonimizada para vincular participações. No formato por habilidade, somente resultados agregados liberados são gravados. Os limites de entrada são 5 MB, 20 mil registros e 250 colunas por arquivo. O envio é feito novamente ao confirmar e o servidor valida a prévia antes de gravar.

| Grupos de tabelas | Dados |
| --- | --- |
| `edicoes`, `questoes` | Escola, ano, série, edição, escala e vínculo curricular |
| `participacoes`, `notas` | Referências pseudonimizadas, turmas e notas da carga por questão |
| `habilidades_agregadas` | Médias liberadas por turma e descritor, sem linhas por estudante |
| `usuarios`, `sessoes`, `tentativas` | Contas, sessões e informações de controle de tentativas |
| `migrations` | Arquivos SQL já aplicados |

A chave de edição combina escola, ano letivo, ano escolar e número do simulado. A repetição dessa chave é rejeitada e os dados da carga são gravados em uma única transação. As tabelas relacionadas e as credenciais seguem as [regras de arquitetura](arquitetura.md).

## Critérios pedagógicos

- A escala declarada produz percentuais comparáveis. Uma célula em branco significa ausência e zero é uma nota válida.
- Os níveis do painel são **Crítico / Recomposição** abaixo de 50%, **Intermediário** de 50% até menos de 70% e **Adequado** a partir de 70%.
- O catálogo tem 208 vínculos entre questões e descritores dos oito simulados de Matemática. O macro-eixo `1` afere conceitos e procedimentos. O macro-eixo `2` afere resolução de problemas e argumentação.
- O painel apresenta média, mediana, desvio padrão, distribuição, estatísticas por questão e evolução em pontos percentuais. A composição do grupo e a cobertura podem variar entre edições.

Consulte [regras de cálculo](regras.md), [macro-eixos](macro-eixos.md) e [origem do catálogo](catalogo.md).

## Acesso, privacidade e limites

As senhas usam scrypt com sal, as sessões expiram em oito horas, e o acesso escolar e os recortes individuais dependem da conta. O arquivo original fica fora do SQLite. Colunas reconhecidas como identificadoras são descartadas durante a importação por questão. A instituição deve gerar referências opacas e manter a correspondência separada. Os agregados podem exigir avaliação de reidentificação antes de divulgação.

O servidor padrão escuta em loopback. O SQLite local pode conter informações pseudonimizadas e requer controle de acesso ao sistema de arquivos e aos backups. O painel trabalha com Matemática do ensino fundamental. Histogramas, diagramas de caixa e recortes individuais dependem de cargas por questão. Veja o [guia de operação](operacao.md) e a [política do formato agregado](importacao-habilidades.md).

## Relação com o SAIP

Foram adotados como referência o mapa de funcionalidades, as faixas pedagógicas, a apresentação dos gráficos e a organização do relatório. A implementação do EduEvo usa TypeScript e SQLite com modelagem própria. O catálogo utilizado no EduEvo é de Matemática. [SAIP na revisão de referência](https://github.com/joseranieri/saip/tree/81f04b0f8f72025d378672fbdd8e34f7eb55f73f).
