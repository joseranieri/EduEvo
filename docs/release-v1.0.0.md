# EduEvo v1.0.0

**Data da revisão** · 16 de dezembro de 2026  
**Entrega** · Distribuição local do código-fonte

## O que esta revisão contém

- Importação de notas por questão, prévia de validação, histórico de avaliações e persistência SQLite.
- Importação de **Habilidades por aluno** com médias agregadas, critérios de supressão e migração para bancos existentes.
- Catálogo de Matemática com oito simulados do 8º ano, 208 vínculos de questão a descritor e evolução por macro-eixo.
- Comparações entre turmas e escolas, distribuições, histograma, diagrama de caixa e cobertura por indicador.
- Exportações em PDF, Excel, CSV e JSON, com novo relatório pedagógico em PDF.
- Guia de uso, documentação técnica, amostras fictícias, testes e instruções para o pedido no INPI.

## Instalação e atualização

A release exige Node.js 22 LTS a partir de 22.16 ou Node.js 24 LTS. Extraia em uma pasta de trabalho e siga o [README](../README.md). Para uma instalação existente, guarde previamente uma cópia do banco, preserve a configuração local e siga o [guia de atualização](operacao.md).

## Gerar os arquivos da revisão

Use Python 3.10 ou superior a partir da raiz.

~~~powershell
python scripts/gerar_pacotes.py --tipo release
python scripts/gerar_pacotes.py --tipo inpi
~~~

O primeiro comando produz `release/eduevo-v1.0.0.zip`. O segundo produz `deposito-inpi/eduevo-v1.0.0-documentacao-tecnica.zip`. Cada ZIP tem um manifesto interno e um arquivo externo com seu SHA-256. O manifesto registra o tamanho e o hash de cada arquivo. A lista de empacotamento exclui credenciais, bancos, dados de estudantes, builds e dependências instaladas.

Para verificar a release, compare o resultado deste comando com o arquivo `.sha256` ao lado do ZIP.

~~~powershell
Get-FileHash -Algorithm SHA256 .\release\eduevo-v1.0.0.zip
~~~

Esta revisão foi organizada a partir do código do EduEvo na revisão base `8cde5c4`, com documentação e ferramentas de empacotamento adicionais. O hash do ZIP identifica o conteúdo efetivamente distribuído. O [guia de registro](registro-inpi.md) descreve o arquivo reservado ao titular.
