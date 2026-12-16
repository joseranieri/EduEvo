# Macro-eixos de aprendizagem em Matemática

O EduEvo agrupa os descritores dos simulados de Matemática do 8º ano pela demanda cognitiva codificada na matriz de referência. O catálogo das avaliações usa códigos que começam com `9`, referentes à matriz de Matemática do 9º ano. O prefixo identifica a matriz de referência. A turma do simulado continua cadastrada no 8º ano. [Matriz de Matemática do Saeb, Inep](https://download.inep.gov.br/educacao_basica/saeb/matriz-de-referencia-de-matematica_BNCC.pdf#page=15).

| Macro-eixo | Critério | Exemplos do catálogo |
| --- | --- | --- |
| Conceitos e procedimentos | Indicador cognitivo `1`. Identificar propriedades, reconhecer representações ou executar procedimentos. | `9N1.5.A` em operações com números reais e `9G1.5.A` em propriedades de triângulos |
| Resolução de problemas e argumentação | Indicador cognitivo `2`. Interpretar situações, selecionar estratégias, modelar problemas ou justificar resultados. | `9N2.3.B` em problemas de porcentagem e `9M2.4` em problemas de volume |

Nos oito simulados foram classificados 208 vínculos de questão a descritor. São 117 de conceitos e procedimentos e 91 de resolução de problemas e argumentação. As letras `N`, `A`, `G`, `M` e `E` continuam indicando a unidade de conhecimento e podem aparecer em ambos os macro-eixos.

## Cálculo da evolução

1. Normalizar a escala de cada indicador. Para cargas agregadas, usar o percentual já liberado pela importação.
2. Calcular a média dos indicadores do mesmo descritor na edição. Repetir um descritor em várias questões não aumenta o seu peso no macro-eixo.
3. Calcular a média simples dos descritores com dados no macro-eixo. Cada edição exibe a quantidade de habilidades que entrou no cálculo.
4. Ordenar as edições por ano e número. Na comparação agregada, manter séries separadas por escola, ano letivo, ano escolar e tipo de carga. Uma edição sem dados para um macro-eixo aparece como lacuna.

Sufixos como `.A` preservam o detalhamento do código da fonte. A grafia `9A.2.3` é interpretada como `9A2.3` no cálculo dos macro-eixos. Códigos desconhecidos ficam fora dessa classificação. O mesmo cálculo lê avaliações existentes, inclusive as cargas agregadas de habilidades.

Oscilações podem refletir mudanças no conjunto de habilidades, na composição das turmas ou na cobertura da avaliação. O gráfico mostra aproveitamento percentual.

## Correspondência com o SAIP

| Na referência | No EduEvo |
| --- | --- |
| Linhas de aproveitamento, macro-eixos e habilidades recorrentes | Tela Evolução com escolha da série e do descritor |
| Barras por habilidade e faixa pedagógica | Visão geral com ranking e contagem por faixa |
| Histograma e diagrama de caixa | Seletor de questão com notas individuais |
| Frequências categóricas, comparação entre grupos e qualidade | Participações e médias por turma, distribuições e completude por indicador |
| PDF com cabeçalho, indicadores, seções, gráficos e tabelas | Relatório pedagógico com identidade EduEvo, gráficos vetoriais e tabelas paginadas |

Os gráficos de notas individuais ficam indisponíveis para cargas agregadas. As médias de habilidade liberadas nessas cargas alimentam os gráficos de habilidades, macro-eixos e turmas.

Referência funcional consultada no repositório SAIP. [Gráficos em Python](https://github.com/joseranieri/saip/blob/81f04b0f8f72025d378672fbdd8e34f7eb55f73f/src/ui/views/tabs.py) e [relatório PDF](https://github.com/joseranieri/saip/blob/81f04b0f8f72025d378672fbdd8e34f7eb55f73f/src/pdf_exporter.py).
