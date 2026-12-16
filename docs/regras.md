# Notas e indicadores de Matemática

## Contrato de importação

Esta seção descreve o fluxo por questão. O formato **Habilidades por aluno** tem regras próprias para escalas, agregação e supressão. [Guia do fluxo agregado](importacao-habilidades.md).

Cada carga representa uma edição de uma escola, ano letivo e ano escolar. Uma linha representa um estudante. A turma pertence à participação naquela edição e pode mudar. A rede deve gerar uma referência opaca e estável para cada estudante e guardar a correspondência fora do EduEvo. Sem essa referência, bloquear a carga individual. O SAIP remove identificadores e sua série agregada, por si só, não permite acompanhar a mesma pessoa.

Aceitar UTF-8 com ou sem BOM e Latin-1, com vírgula, ponto e vírgula, tabulação ou barra vertical. Respeitar aspas e aceitar vírgula decimal quando o campo estiver delimitado corretamente. Remover espaços externos dos cabeçalhos, uniformizar caixa e substituir espaços internos por sublinhados. Rejeitar colisões após normalização.

1. Exibir prévia com contagens de linhas, duplicatas, campos vazios e cobertura por questão. Descartar nome, matrícula, CPF, contatos e quaisquer colunas não autorizadas antes de persistir ou registrar eventos.
2. Validar turma e referência obrigatórias, estudante único na edição e ao menos uma questão com nota válida no arquivo. Bloquear duplicatas, valores não numéricos, notas negativas ou acima do máximo. Informar linha e coluna para correção.
3. Confirmar a escala de cada questão. Uma célula vazia representa ausência de informação. Zero é nota válida. Uma questão pode ter escala conhecida e habilidade pendente. Mostrar as pendências antes da confirmação.
4. Gravar a edição, o mapa de questões, as participações e as notas em uma transação. Rejeitar nova carga da mesma edição. Uma falha deve preservar o histórico anterior.

## Matriz curricular

Os códigos MAT-01 e MAT-02 dos exemplos são fictícios. Para cada edição, associar a questão à habilidade validada pela rede, à descrição e à unidade temática. Para o ensino fundamental, prever Números, Álgebra, Geometria, Grandezas e medidas, Probabilidade e estatística. Registrar a versão da matriz. Não inferir equivalência entre códigos SAEB e BNCC nem entre questões de mesmo número em provas diferentes.

## Cálculo

As referências são `src/analyzer.py`, `src/skills_catalog.py` e `src/ui/views/tabs.py` do SAIP. Aplicar os filtros antes dos cálculos.

- **Questão** — calcular 100 × média das notas válidas ÷ máximo declarado. O SAIP estima a escala pelo maior valor observado. No EduEvo, uma turma que só tirou 0 e 1 numa prova de 10 mantém a escala de 10.
- **Edição** — como na evolução do SAIP, usar a média simples dos percentuais das questões mapeadas com dados. Se nenhuma estiver mapeada com dados, usar todas com dados e sinalizar a ausência de mapeamento. Mostrar quantas entraram no cálculo.
- **Habilidade e unidade** — aplicar a mesma média por questão dentro do agrupamento. Cada questão tem peso igual. Excluir itens sem vínculo desses agrupamentos. Para um estudante, restringir às suas notas válidas.
- **Faixas herdadas** — abaixo de 50% indica Crítico / Recomposição, de 50% até menos de 70% indica Intermediário e a partir de 70% indica Adequado. São critérios do painel, sem efeito automático sobre aprovação escolar.
- **Estatísticas** — mostrar quantidade válida, mínimo, máximo, média, mediana e desvio padrão amostral por questão na escala original. Com menos de duas notas, omitir o desvio. Sem notas válidas, exibir “Sem dados” e omitir a faixa. Arredondar apenas na apresentação, para duas casas.
- **Evolução** — ordenar pela edição no ano letivo. Subtrair do percentual atual o anterior em pontos percentuais. O primeiro ponto e pares com dados ausentes ficam sem variação. Comparar habilidades presentes em pelo menos duas edições com códigos equivalentes. Exibir tamanho do grupo e cobertura, pois mudanças de turma ou de conteúdo afetam a comparação.

## Conferência com os exemplos

| Questão | Notas válidas | Média original | Aproveitamento | Faixa |
| --- | ---: | ---: | ---: | --- |
| Q01 | 3 | 0,6667 | 66,67% | Intermediário |
| Q02 | 3 | 4 | 40,00% | Crítico / Recomposição |
| Q03 | 2 | 70 | 70,00% | Adequado |

A edição resulta em **58,89%** e MAT-01 em **68,33%**. E02 tem 25,00% porque Q03 está vazia. A cobertura de Q03 é 2/3. Se a edição seguinte alcançar 65%, a variação será de +6,11 pontos percentuais.
