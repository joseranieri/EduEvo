# AGENT.md — EduEvo

## 1. Identidade do projeto

**Nome:** EduEvo  
**Descrição:** Sistema de Inteligência e Acompanhamento Educacional.  
**Objetivo:** Desenvolver uma aplicação web para importação, armazenamento, tratamento, análise estatística e acompanhamento longitudinal do desempenho escolar de estudantes da rede pública municipal.

O EduEvo deverá transformar dados educacionais em informações úteis para identificar tendências, acompanhar a evolução da aprendizagem e apoiar a tomada de decisões pedagógicas e administrativas.

### Repositório de referência

https://github.com/joseranieri/saip

O SAIP deverá ser utilizado como referência funcional e conceitual, especialmente para:

- Importação de arquivos CSV.
- Pré-visualização e tratamento de dados.
- Identificação de valores ausentes.
- Identificação de registros duplicados.
- Identificação de variáveis numéricas e categóricas.
- Estatísticas descritivas.
- Visualizações gráficas.
- Histórico de importações.
- Persistência local com SQLite.
- Identificação e proteção de dados pessoais.

**Importante:** O EduEvo será um novo projeto, com arquitetura própria. Não deverá reproduzir a implementação em Python ou Streamlit do SAIP. As funcionalidades deverão ser reimplementadas utilizando a stack tecnológica definida neste documento.

---

## 2. Stack tecnológica

Utilizar preferencialmente as seguintes tecnologias:

| Tecnologia   | Finalidade                           |
| ------------ | ------------------------------------ |
| Next.js      | Framework web, utilizando App Router |
| React        | Construção da interface              |
| TypeScript   | Tipagem estática                     |
| Tailwind CSS | Estilização e responsividade         |
| SQLite       | Banco de dados local                 |
| Drizzle ORM  | Acesso e gerenciamento do banco      |
| Recharts     | Visualização de dados e gráficos     |
| Zod          | Validação de dados e formulários     |
| PapaParse    | Importação e processamento de CSV    |
| Lucide React | Biblioteca de ícones                 |

### Diretrizes tecnológicas

1. Utilizar Next.js com App Router.
2. Utilizar TypeScript em todo o projeto.
3. Manter o modo strict do TypeScript habilitado.
4. Utilizar Tailwind CSS para a estilização.
5. Utilizar SQLite como banco de dados principal.
6. Utilizar Drizzle ORM para consultas, migrations e gerenciamento do esquema.
7. Manter bibliotecas de processamento estatístico independentes da interface.
8. Utilizar componentes reutilizáveis.
9. Priorizar bibliotecas estáveis e compatíveis com as versões instaladas.
10. Não adicionar dependências desnecessárias.

O sistema deverá funcionar localmente, sem depender de serviços externos para executar suas funcionalidades principais.

Não utilizar MongoDB, Firebase, Supabase ou serviços de banco de dados em nuvem.

---

## 3. Arquitetura e organização

Adotar uma arquitetura modular, organizada por funcionalidades e responsabilidades.

Estrutura inicial sugerida:

```text
eduevo/
├── public/
│   ├── images/
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   └── login/
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── importacoes/
│   │   │   ├── estudantes/
│   │   │   ├── escolas/
│   │   │   ├── turmas/
│   │   │   ├── analises/
│   │   │   ├── longitudinal/
│   │   │   ├── relatorios/
│   │   │   └── configuracoes/
│   │   │
│   │   ├── api/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── charts/
│   │   ├── tables/
│   │   └── forms/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── importacoes/
│   │   ├── estudantes/
│   │   ├── escolas/
│   │   ├── turmas/
│   │   ├── disciplinas/
│   │   ├── avaliacoes/
│   │   ├── analises/
│   │   ├── longitudinal/
│   │   └── relatorios/
│   │
│   ├── lib/
│   │   ├── db/
│   │   ├── validations/
│   │   ├── statistics/
│   │   ├── imports/
│   │   ├── security/
│   │   └── utils/
│   │
│   ├── hooks/
│   ├── types/
│   └── styles/
│
├── database/
│   ├── migrations/
│   └── eduevo.db
│
├── drizzle.config.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── AGENT.md
└── README.md
```

A estrutura poderá ser adaptada conforme a evolução do projeto, preservando a separação de responsabilidades.

---

## 4. Objetivos funcionais

O EduEvo deverá contemplar os seguintes módulos.

### 4.1. Autenticação

Implementar autenticação local com:

- Login por usuário e senha.
- Criação do usuário administrador inicial.
- Gerenciamento de usuários.
- Alteração de senha.
- Controle de sessões.
- Proteção das rotas privadas.
- Encerramento de sessão.

As senhas deverão ser armazenadas utilizando algoritmo apropriado de hash, nunca em texto puro.

Não implementar autenticação por serviços externos.

### 4.2. Importação de dados

Implementar um módulo de importação de arquivos CSV.

Funcionalidades:

- Seleção e envio de arquivos.
- Identificação de delimitadores e codificação.
- Pré-visualização dos registros.
- Identificação dos nomes das colunas.
- Identificação preliminar de possíveis campos identificadores.
- Seleção de colunas para exclusão.
- Identificação de valores ausentes.
- Identificação de registros duplicados.
- Validação dos dados.
- Apresentação de inconsistências.
- Definição de nome para a importação.
- Armazenamento dos dados processados.
- Registro do histórico de importações.

A importação deverá permitir que o usuário revise os dados antes de confirmar a persistência.

Não assumir que todos os arquivos possuem o mesmo padrão de colunas.

O sistema deverá permitir mapear as colunas importadas para os campos internos do EduEvo.

Preservar o arquivo original quando isso for necessário para auditoria e rastreabilidade, observando as regras de privacidade e armazenamento.

### 4.3. Cadastro e organização educacional

Organizar os dados educacionais considerando as seguintes entidades:

- Escolas.
- Estudantes.
- Turmas.
- Anos letivos.
- Etapas de ensino.
- Séries e anos escolares.
- Disciplinas.
- Avaliações.
- Notas e resultados.

A modelagem deverá permitir acompanhar o estudante ao longo de diferentes anos letivos, inclusive quando houver mudança de turma, série ou escola.

É importante não confundir o vínculo histórico do estudante com sua matrícula atual.

O sistema deverá manter a rastreabilidade dos vínculos educacionais.

### 4.4. Análise estatística

Implementar uma camada independente para cálculos estatísticos.

Indicadores desejados:

**Estatística descritiva:**

- Quantidade de registros.
- Média.
- Mediana.
- Moda, quando aplicável.
- Mínimo e máximo.
- Amplitude.
- Variância.
- Desvio padrão.
- Quartis.
- Percentis.

**Distribuição e frequência:**

- Distribuição de notas.
- Frequência absoluta.
- Frequência relativa.
- Distribuição por faixas de desempenho.
- Distribuição por escola.
- Distribuição por turma.
- Distribuição por disciplina.
- Distribuição por ano letivo.

**Qualidade dos dados:**

- Valores ausentes.
- Registros duplicados.
- Inconsistências.
- Valores fora dos intervalos esperados.
- Campos inválidos.
- Percentual de completude dos dados.

Os cálculos deverão considerar exclusivamente registros válidos e documentar os critérios utilizados.

### 4.5. Análise longitudinal

Este será o principal diferencial do EduEvo.

O sistema deverá permitir acompanhar a evolução do desempenho escolar ao longo de diferentes períodos.

Funcionalidades esperadas:

- Evolução das médias por ano letivo.
- Comparação entre anos escolares.
- Comparação entre turmas.
- Comparação entre escolas.
- Evolução por disciplina.
- Acompanhamento histórico individual.
- Evolução do desempenho por grupos de estudantes.
- Identificação de tendências.
- Identificação de oscilações de desempenho.
- Comparação entre períodos anteriores e atuais.

A análise longitudinal deverá distinguir:

1. Análise individual: acompanhamento do mesmo estudante ao longo do tempo.
2. Análise de coorte: acompanhamento de um grupo de estudantes que compartilha uma característica ou período de ingresso.
3. Análise agregada: comparação dos indicadores de diferentes escolas, turmas ou séries.

**Regra fundamental:** não comparar diretamente médias de grupos diferentes como se representassem a evolução dos mesmos estudantes.

Sempre que possível, utilizar identificadores estáveis para vincular os registros históricos. Quando não houver identificador confiável, não realizar associações automáticas de estudantes sem validação.

Também considerar mudanças de escala, critérios de avaliação, disciplinas e estrutura curricular ao comparar diferentes períodos.

### 4.6. Dashboard

Criar um painel principal com indicadores gerais.

Sugestões de componentes:

- Total de escolas.
- Total de estudantes.
- Total de turmas.
- Quantidade de avaliações.
- Média geral de desempenho.
- Distribuição das notas.
- Evolução do desempenho ao longo dos anos.
- Comparação entre escolas.
- Comparação entre disciplinas.
- Indicadores de qualidade dos dados.

Disponibilizar filtros por:

- Ano letivo.
- Escola.
- Turma.
- Série.
- Etapa de ensino.
- Disciplina.
- Período de avaliação.

Os filtros deverão atualizar os indicadores e gráficos de maneira consistente.

### 4.7. Relatórios

Implementar relatórios que permitam:

- Visualizar resultados estatísticos.
- Comparar escolas.
- Comparar turmas.
- Analisar disciplinas.
- Consultar a evolução longitudinal.
- Gerar relatórios individuais.
- Exportar resultados em formatos adequados.

Prever exportação para PDF, CSV e Excel.

Os relatórios deverão apresentar os filtros utilizados, período analisado e metodologia dos indicadores.

---

## 5. Modelagem inicial do banco de dados

Projetar o SQLite considerando, inicialmente, as seguintes tabelas:

| Tabela           | Responsabilidade                   |
| ---------------- | ---------------------------------- |
| usuarios         | Usuários e autenticação            |
| escolas          | Cadastro das unidades escolares    |
| estudantes       | Identificação dos estudantes       |
| anos_letivos     | Períodos letivos                   |
| etapas_ensino    | Etapas de ensino                   |
| series           | Séries e anos escolares            |
| turmas           | Organização das turmas             |
| matriculas       | Vínculos históricos dos estudantes |
| disciplinas      | Cadastro das disciplinas           |
| avaliacoes       | Avaliações e seus critérios        |
| notas            | Resultados das avaliações          |
| importacoes      | Histórico de importações           |
| importacao_erros | Inconsistências encontradas        |
| configuracoes    | Parâmetros da aplicação            |

A modelagem deverá ser normalizada e utilizar chaves primárias, estrangeiras e índices adequados.

### Regras para o banco

- Utilizar migrations.
- Ativar as restrições de chaves estrangeiras do SQLite.
- Criar índices para campos utilizados frequentemente em filtros.
- Utilizar transações nas operações de importação.
- Evitar duplicidade de matrículas e avaliações.
- Preservar o histórico dos dados.
- Implementar integridade referencial.
- Não excluir registros históricos sem considerar suas dependências.

A estrutura definitiva deverá ser elaborada após a análise dos formatos reais dos arquivos educacionais.

Não criar uma modelagem excessivamente rígida antes de conhecer as fontes de dados.

---

## 6. Privacidade e segurança

Os dados educacionais podem conter informações pessoais de crianças e adolescentes.

Portanto, a segurança e a privacidade são requisitos fundamentais.

Adotar as seguintes diretrizes:

- Considerar a LGPD.
- Aplicar o princípio da minimização de dados.
- Evitar exibir dados pessoais desnecessários.
- Permitir exclusão de campos identificadores durante importações.
- Restringir o acesso aos dados individuais.
- Implementar controle de acesso.
- Utilizar hash seguro para senhas.
- Validar entradas e parâmetros.
- Evitar exposição de erros internos.
- Proteger arquivos importados.
- Implementar rotinas de backup.
- Não enviar dados educacionais para serviços externos.
- Não registrar informações pessoais desnecessárias em logs.

A remoção de nomes ou documentos não deverá ser apresentada automaticamente como anonimização.

Distinguir anonimização de pseudonimização e implementar os procedimentos de proteção adequados antes de qualquer utilização de dados reais.

---

## 7. Interface e experiência do usuário

Desenvolver uma interface moderna, limpa, profissional e responsiva.

O sistema deverá transmitir confiabilidade, organização e inteligência analítica.

### Diretrizes visuais

- Interface administrativa moderna.
- Sidebar para navegação.
- Cabeçalho com identificação do sistema.
- Dashboard com cards de indicadores.
- Gráficos interativos.
- Tabelas com paginação e filtros.
- Formulários padronizados.
- Feedback visual para operações.
- Estados de carregamento.
- Estados vazios.
- Mensagens de erro amigáveis.
- Layout responsivo para desktop e tablet.

### Identidade visual

Nome: EduEvo.

Conceito: inteligência de dados para a evolução da educação.

A interface deverá utilizar uma identidade visual própria, evitando aparência genérica de templates administrativos.

Priorizar legibilidade, hierarquia visual e facilidade de interpretação dos dados.

Os gráficos deverão apresentar títulos, legendas, unidades e informações metodológicas quando necessário.

---

## 8. Regras de desenvolvimento

O Codex deverá seguir estas regras durante toda a implementação:

1. Antes de criar ou modificar arquivos, analisar a estrutura existente do projeto.
2. Não sobrescrever configurações existentes sem verificar suas dependências.
3. Utilizar TypeScript em todos os módulos.
4. Evitar o uso de `any`.
5. Criar componentes reutilizáveis.
6. Separar regras de negócio da camada de apresentação.
7. Manter consultas ao banco fora dos componentes visuais.
8. Validar entradas utilizando Zod.
9. Tratar erros de maneira centralizada.
10. Não expor informações internas do banco ao usuário.
11. Evitar duplicação de código.
12. Utilizar nomenclatura clara e consistente.
13. Criar funções específicas para cálculos estatísticos.
14. Documentar funções e regras de negócio complexas.
15. Implementar testes para cálculos e operações críticas.
16. Não utilizar dados fictícios como se fossem dados reais.
17. Não implementar funcionalidades incompletas apresentando-as como concluídas.
18. Não adicionar dependências sem justificativa técnica.
19. Preservar a compatibilidade com o ambiente local.
20. Atualizar a documentação quando houver mudanças relevantes na arquitetura.

### Organização das responsabilidades

- `app/`: rotas e páginas.
- `components/`: componentes visuais.
- `features/`: funcionalidades e regras específicas dos módulos.
- `lib/db/`: conexão, esquema e consultas ao banco.
- `lib/statistics/`: cálculos estatísticos.
- `lib/imports/`: leitura, validação e tratamento de arquivos.
- `lib/security/`: autenticação e segurança.
- `types/`: contratos e tipagens compartilhadas.

Todo acesso ao SQLite deverá ocorrer exclusivamente no ambiente servidor.

Nunca importar módulos de acesso ao banco em componentes Client Components.

Utilizar o runtime Node.js nas rotas que dependam de SQLite, evitando Edge Runtime.

---

## 9. Desempenho e processamento

O EduEvo poderá trabalhar com conjuntos de dados educacionais de grande volume.

Portanto:

- Evitar carregar toda a base na memória desnecessariamente.
- Implementar paginação nas consultas.
- Utilizar índices no SQLite.
- Realizar agregações no banco quando apropriado.
- Evitar consultas repetitivas.
- Utilizar transações para importações.
- Separar processamento de arquivos da renderização da interface.
- Implementar tratamento de arquivos grandes.
- Evitar recálculos desnecessários.
- Considerar estratégias de cache para indicadores agregados.

As operações de processamento deverão apresentar feedback de progresso sempre que forem demoradas.

---

## 10. Estratégia de implementação

A implementação deverá ser incremental.

Não tentar desenvolver todo o sistema em uma única etapa.

### Fase 1 — Fundação

- Inicializar Next.js.
- Configurar TypeScript.
- Configurar Tailwind CSS.
- Configurar SQLite.
- Configurar Drizzle ORM.
- Criar estrutura de diretórios.
- Criar conexão com o banco.
- Criar migrations iniciais.
- Criar layout principal.
- Implementar autenticação local.

### Fase 2 — Importação de dados

- Criar módulo de importação.
- Implementar leitura de CSV.
- Criar pré-visualização.
- Implementar mapeamento de colunas.
- Implementar validações.
- Identificar inconsistências.
- Criar persistência no SQLite.
- Criar histórico de importações.

### Fase 3 — Organização educacional

- Criar cadastro de escolas.
- Criar cadastro de estudantes.
- Criar anos letivos.
- Criar séries e etapas de ensino.
- Criar turmas.
- Criar disciplinas.
- Criar avaliações.
- Criar vínculos históricos e matrículas.

### Fase 4 — Análise estatística

- Implementar estatística descritiva.
- Criar indicadores de qualidade.
- Implementar distribuição de frequências.
- Criar gráficos.
- Implementar filtros.
- Criar dashboard.

### Fase 5 — Análise longitudinal

- Implementar identificação histórica dos estudantes.
- Criar acompanhamento individual.
- Implementar análise de coortes.
- Criar comparação entre períodos.
- Implementar evolução por escola e turma.
- Criar indicadores de tendências.

### Fase 6 — Relatórios

- Criar relatórios estatísticos.
- Criar relatórios longitudinais.
- Implementar exportação.
- Implementar impressão.
- Revisar consistência dos resultados.

### Fase 7 — Testes e estabilização

- Testar importações.
- Testar integridade do banco.
- Testar cálculos estatísticos.
- Testar comparações longitudinais.
- Testar autenticação.
- Testar permissões.
- Testar responsividade.
- Executar lint e build.
- Atualizar documentação.

---

## 11. Critérios de qualidade

Uma funcionalidade somente deverá ser considerada concluída quando:

- Estiver implementada.
- Estiver integrada ao banco de dados quando necessário.
- Possuir validação de entradas.
- Apresentar tratamento de erros.
- Possuir interface funcional.
- Não apresentar erros de TypeScript.
- Não apresentar erros de lint.
- Possuir testes adequados quando aplicável.
- Preservar a integridade dos dados.

Não utilizar apenas dados estáticos para simular funcionalidades que deveriam consultar o banco.

Dados demonstrativos poderão ser utilizados exclusivamente em ambiente de desenvolvimento, identificados claramente como dados fictícios.

---

## 12. Orientações para o Codex

Ao iniciar o trabalho neste repositório:

1. Leia integralmente este arquivo.
2. Analise a estrutura atual do projeto.
3. Consulte o repositório SAIP para compreender as funcionalidades de referência.
4. Identifique as funcionalidades que podem ser reaproveitadas conceitualmente.
5. Avalie a compatibilidade das dependências necessárias.
6. Apresente um diagnóstico da estrutura atual.
7. Elabore um plano de implementação incremental.
8. Identifique possíveis riscos técnicos e decisões arquiteturais.
9. Somente depois inicie as alterações.

Durante o desenvolvimento:

- Trabalhe em etapas pequenas e verificáveis.
- Informe os arquivos criados e modificados.
- Explique decisões arquiteturais relevantes.
- Execute verificações após cada etapa.
- Não avance sobre erros críticos sem corrigi-los.
- Atualize o README e este documento quando necessário.
- Não descaracterize funcionalidades já implementadas.

### Regra principal

**A prioridade do EduEvo é garantir a confiabilidade dos dados e a consistência das análises estatísticas.**

A interface deverá facilitar a interpretação dos resultados, mas nunca comprometer a precisão dos cálculos, a rastreabilidade dos registros ou a proteção das informações dos estudantes.

---

## 13. Visão de futuro

O EduEvo deverá evoluir para uma plataforma de inteligência educacional capaz de transformar históricos escolares em indicadores relevantes para o planejamento e a gestão da educação pública municipal.

A arquitetura deverá permitir futuras expansões, como:

- Indicadores de aprendizagem por competências e habilidades.
- Identificação de padrões de desempenho.
- Análise de desigualdades educacionais.
- Estudos de progressão escolar.
- Indicadores de fluxo e rendimento.
- Modelos preditivos de desempenho.
- Apoio à identificação de possíveis dificuldades de aprendizagem.

Essas funcionalidades deverão ser implementadas somente após a consolidação da estrutura de dados e dos métodos estatísticos fundamentais.
