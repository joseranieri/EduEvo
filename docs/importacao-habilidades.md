# Importação de Habilidades por aluno

Alteração de 16/12/2026. O EduEvo passou a aceitar o relatório **Habilidades por aluno** e a salvar resultados agregados por turma e habilidade.

## Como importar

1. Em **Importar notas**, selecione **Habilidades por aluno · somente agregados**.
2. Informe a escola, o ano letivo, a série, a edição e um título sem dados pessoais. Confira se correspondem ao arquivo. A escola da sessão prevalece para contas escolares.
3. Envie o CSV original. Revise a prévia agregada, confira as combinações suprimidas e confirme a carga.
4. Consulte **Visão geral** ou **Histórico** e filtre pela edição. Os modos de importação por questão continuam disponíveis.

## Regras da conversão

| Campo de origem | Tratamento |
| --- | --- |
| Avaliação e Escola | Validam que o arquivo contém uma única avaliação e uma única escola. Os rótulos do arquivo são descartados. |
| Turma | Agrupa os percentuais. Só turmas com resultados liberados são gravadas. Use códigos institucionais de turma. |
| Colunas de habilidade, como 9N1.5.A | Percentuais entre 0 e 100. Zero é válido e vazio indica ausência. Cada coluna representa uma habilidade, cuja escala é 100. |
| Índice inicial sem cabeçalho | Aceito e usado somente para verificar repetição de índices presentes. |
| Aluno, Nota, Padrão e colunas extras | Descartados. A nota geral da origem fica fora do cálculo por habilidade. |

O arquivo pode usar ponto e vírgula, vírgula, tabulação ou barra vertical. Decimais com vírgula podem ser usados em campos delimitados corretamente. O EduEvo valida limites, consistência das linhas e percentuais antes de gravar.

## Proteção e efeito nos indicadores

- A rota autenticada recebe o arquivo em memória. A prévia e o banco contêm apenas agregados. A migração `003_habilidades_agregadas.sql` armazena esses resultados separadamente, sem linhas de estudantes, chaves individuais ou uma tabela de correspondência.
- Uma turma precisa de cinco ou mais registros. Para liberar uma média de habilidade, são exigidas pelo menos cinco respostas válidas e pelo menos cinco respostas diferentes do valor mais frequente. A média é arredondada para um ponto percentual. Os limites são salvaguardas adotadas pelo projeto.
- A média de cada habilidade entre turmas pondera as médias liberadas pelo número de respostas válidas. Cobertura, total de participações e resultados se referem aos grupos e combinações liberados. O total agregado pode contar participações da mesma pessoa em edições diferentes.
- Edições desse formato contribuem para a comparação agregada. Elas ficam fora das coortes, da evolução individual e da distribuição por faixa baseada em registros individuais. Os intervalos, quartis e demais estatísticas individuais ficam indisponíveis. A variação em pontos percentuais usa edições do mesmo formato de cálculo.
- O CSV original contém dados pessoais e deve permanecer sob controle da instituição. A alteração vale para novas importações nesse formato. As cargas antigas seguem suas regras de retenção e acesso.

A anonimização depende do risco de associação ou reidentificação no contexto de divulgação. Examine o cruzamento com outras fontes e a comparação entre recortes antes de compartilhar resultados. Os limites do aplicativo são medidas técnicas de redução de risco e devem ser avaliados pelo controlador. [LGPD consolidada, arts. 5º, 6º, 12 e 14](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm). [Estudo técnico da ANPD sobre anonimização](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/estudo_tecnico_sobre_anonimizacao_de_dados_na_lgpd___analise_juridica.pdf).
