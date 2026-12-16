# Preparação do registro do EduEvo no INPI

**Versão preparada** · 1.0.0  
**Data de consulta às orientações oficiais** · 16 de dezembro de 2026  
**Estado** · Material local preparado para revisão do titular antes do protocolo

## O que foi reproduzido do SAIP

O SAIP organiza uma documentação técnica, empacota o código por lista explícita, confere o conteúdo do ZIP e calcula o SHA-256. A versão exata do ZIP fica sob guarda do titular. O EduEvo aplica o mesmo procedimento ao seu próprio código e mantém um ZIP separado para distribuição. [Procedimento do SAIP](https://github.com/joseranieri/saip/blob/81f04b0f8f72025d378672fbdd8e34f7eb55f73f/docs/registro-inpi.md).

## Material de guarda

Use `deposito-inpi/eduevo-v1.0.0-documentacao-tecnica.zip` com o SHA-256 do arquivo `.zip.sha256` correspondente. O ZIP reúne código, migrações, recursos, dependências declaradas, documentação e exemplos fictícios. Preserve o arquivo exato, seu resumo digital e uma cópia de segurança sob controle do titular. Para confirmar o resumo localmente:

~~~powershell
Get-FileHash -Algorithm SHA256 .\deposito-inpi\eduevo-v1.0.0-documentacao-tecnica.zip
~~~

Se o conteúdo precisar mudar antes do protocolo, gere um novo ZIP em outra pasta usando `--saida` e calcule seu novo hash. O gerador preserva os arquivos existentes. O INPI recebe o algoritmo e o resumo. A documentação técnica fica sob guarda do titular. [Manual do e-Software](https://www.gov.br/inpi/pt-br/servicos/programas-de-computador/programa-de-computador-manual-completo).

## Ficha de preenchimento

| Campo | Informação a conferir |
| --- | --- |
| Título proposto | EduEvo |
| Versão identificada no material | 1.0.0 |
| Linguagens de programação | TypeScript como linguagem principal e JavaScript nos scripts de execução e configuração |
| Descrição de apoio | Aplicação web local para importar e validar resultados de avaliações de Matemática, persistir notas e resultados agregados em SQLite, analisar turmas e macro-eixos e gerar relatórios pedagógicos. |
| Algoritmo do resumo digital | SHA-256 |
| Resumo digital | Copiar os 64 caracteres hexadecimais do arquivo `.zip.sha256` de **deposito-inpi**. |
| Autoria e titularidade | Confirmar nomes, dados cadastrais, contribuições e instrumentos de titularidade aplicáveis. |
| Datas e publicação | Confirmar as datas efetivas de criação e eventual publicação. A data de montagem do ZIP identifica a preparação do material. |
| Campo de aplicação | Avaliar **ED03**, administração ou processo de ensino, conforme a lista vigente do formulário. |
| Tipo de programa | Confirmar a classificação de acordo com a finalidade predominante e as opções do e-Software. |

O [manual e as listas de classificação do INPI](https://www.gov.br/inpi/pt-br/servicos/programas-de-computador/programa-de-computador-manual-completo) orientam o preenchimento. A ficha acima serve de apoio à revisão e à transcrição dos campos aplicáveis.

Antes de assinar, revise a origem dos recursos, os direitos sobre a marca e a logo, as contribuições de código, as licenças das dependências declaradas e as condições de uso dos descritores e gabaritos incorporados ao catálogo. A referência ao SAIP e aos materiais de avaliação é registrada na documentação de procedência. A ficha não atribui autoria ou titularidade por inferência a partir do histórico Git. [Origem do catálogo](catalogo.md).

## Protocolo pelo titular ou procurador

1. Confirme os dados do pedido e o escopo da versão guardada. Entre no e-INPI com a conta autorizada.
2. Emita e pague a GRU para o serviço **730**, Pedido de Registro de Programa de Computador, conforme as condições do portal.
3. Obtenha a **Declaração de Veracidade (DV)** oficial vinculada ao pedido e providencie a assinatura digital qualificada no padrão ICP-Brasil. Prepare a procuração aplicável se houver representação.
4. Preencha o e-Software com os dados do pedido, o algoritmo **SHA-256** e o resumo do ZIP de guarda. Anexe a DV assinada e a procuração quando aplicável.
5. Arquive o protocolo junto ao material de guarda. Acompanhe o processo pela Busca Web e pela RPI e guarde o certificado quando ele for disponibilizado.

Consulte as instruções vigentes no [serviço oficial de registro](https://www.gov.br/pt-br/servicos/solicitar-o-registro-de-programa-de-computador), no [guia do INPI](https://www.gov.br/inpi/pt-br/servicos/programas-de-computador/guia-basico) e nas [perguntas frequentes](https://www.gov.br/inpi/pt-br/acesso-a-informacao/perguntas-frequentes/programas-de-computador).
