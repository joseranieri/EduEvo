# Arquitetura proposta

## Organização dos arquivos

As pastas de domínio já existem. Os arquivos TypeScript abaixo são os próximos arquivos recomendados para a implementação.

~~~text
src/
  app/
    layout.tsx                 layout e estilos globais
    globals.css                Tailwind e tema
    login/page.tsx             autenticação
    (painel)/
      layout.tsx               navegação e sessão
      page.tsx                 visão geral e filtros
      importar/page.tsx        prévia, validação e confirmação
      historico/page.tsx       cargas por ano e escola
      edicoes/[id]/page.tsx    habilidades, turmas e qualidade
      evolucao/page.tsx        séries anuais e individuais
    api/relatorios/route.ts    download autorizado
  components/                  tabelas, filtros e gráficos acessíveis
  modules/
    importacao/csv.ts          leitura e normalização
    importacao/validar.ts      inconsistências por linha e coluna
    matematica/matriz.ts       vínculo de questão à habilidade
    indicadores/calcular.ts    estatísticas, agrupamentos e faixas
    indicadores/evolucao.ts    séries e variação em pontos percentuais
    relatorios/exportar.ts     PDF, CSV e JSON
  server/
    sessao.ts                  identidade e acesso por escola
    banco.ts                   conexão e migrações SQLite
    edicoes.ts                 consultas e gravação transacional
    importar.ts                ação de servidor para confirmar carga
db/migrations/                 SQL versionado
data/                          banco local, fora do Git
examples/                      dados sintéticos
tests/integration/             importação, histórico e isolamento por escola
~~~

## Limites da aplicação

Usar TypeScript estrito. As páginas consultam o servidor por meio de Server Components. Reservar Client Components para interações como filtros e gráficos. Manter os cálculos em funções puras, compartilhadas pelo painel e pelos relatórios. Oferecer uma tabela equivalente a cada gráfico.

Executar SQLite no runtime Node.js em uma instância com disco persistente. Usar um caminho configurável para o banco, fora de public, e habilitar chaves estrangeiras em cada conexão. Aplicar migrações em ordem uma única vez. Planejar backup e teste de restauração antes de receber dados reais.

A migração inicial cobre o domínio pedagógico. A autenticação e os vínculos de acesso por escola ainda precisam de implementação. Validar sessão e permissão em cada consulta, ação e download. Restringir a série individual a usuários autorizados. Exportar agregados por padrão e excluir referências individuais dos relatórios gerais. Não manter CSV bruto em disco.

## Ordem de entrega e testes

1. Inicializar Next.js, TypeScript e Tailwind na raiz, preservando a estrutura existente. Configurar sessão, autorização e SQLite. Testar bloqueio de acesso entre escolas.
2. Implementar leitura, prévia e confirmação. Testar arquivo vazio, colunas repetidas, nota inválida, duplicidade e reversão da transação.
3. Implementar indicadores e painel. Conferir os [resultados de referência](regras.md), os limites de 50% e 70%, a ausência de dados e o caso sem habilidades mapeadas.
4. Reabrir edições pelo histórico e comparar duas provas com questões em ordem diferente. Verificar que a série individual acompanha a referência mesmo após troca de turma.
5. Gerar PDF, CSV e JSON com os mesmos filtros e totais do painel. Verificar que o relatório geral não expõe dados individuais.
