# Livro de revisão: o caderno, 5 modelos (plano de 19/12/2026)

> Nota de 22/12/2026: escolha feita. Em 21/12/2026 o dono aprovou o modelo 2, Fichário, e o plano que vale é `../fichario/PLANO.md`. As regras R8 e R9 dele substituem o que aqui e em `modelo-2.md` fala de "Na prova", "Cai na prova", níveis, "Revisado em" e "Entendi / Ainda não".

Pedido do dono (19/12/2026): o livro que abre a partir do tabuleiro "não está bonito e nem profissional". Ele pediu:

1. caderno **com linhas**, com os textos **e os textos dos desenhos** alinhados com elas;
2. menos espaço em branco ("quando eu abro ele parece vazio");
3. trocar a sombra do meio da folha ("está péssimo");
4. "ideias incríveis";
5. antes de publicar, **5 modelos com propostas diferentes** na página de aprovação.

Nada vai ao site sem o Sim dele. Só computador (1440, 1280 e 1366×657), claro e escuro.

## 1. Análise do livro que está no ar

Capturas e medidas de 19/12, em 1440×900 (pasta `atual/` do rascunho desta rodada).

| Problema | O que se vê | Medida |
|---|---|---|
| Papel sem linhas | Folha lisa, cinza-claro. Só a borda azul diz que é um caderno. | 0 linhas; texto em 17px com altura de linha 27,2px, sem grade vertical |
| Texto do desenho solto | "sen", "cos", "A", "P", "330°" e as medidas ficam onde a figura manda, sem relação com o texto ao lado. | nenhum rótulo em grade |
| Página vazia | O conteúdo fica colado no alto e o resto sobra. O resumo de tópico (112 dos 113 tópicos de Matemática abrem nele) é o pior. | resumo: 69% a 79% da altura sem nada, vão de 348 a 450px; 1.º passo da parada: 64% vazia à esquerda; Confira: 95% vazia à direita; mapa: 61% vazia à direita |
| Sombra do meio | Um degradê cinza de 54px em cada página (108px no total), que parece mancha e come largura útil. | `.lv-pag::after`, `--lv-dobra` |
| Hierarquia | Número da parada enorme (01), título e pergunta disputam; a figura fica sem moldura e sem legenda alinhada. | — |
| Figura prometida que não existe | Cada um dos 113 tópicos tem em `geral.json` a descrição de uma figura (`imagem.descricao`) que nunca foi desenhada. É parte do vazio. | 113 descrições, 0 desenhos |

A regra da pauta já existe no sistema de design para o "Caderno de fórmulas" (DESIGN.md, "Caderno de fórmulas"; dono, 27/11/2026: "o texto precisa estar alinhado com as linhas do caderno"): cada linha de texto senta na pauta e a fração empilhada ocupa duas pautas. Os 5 modelos levam essa mesma regra para a folha inteira do livro.

## 2. O que vale para os 5 modelos

**R1. Pauta na folha inteira.** Um passo de pauta por modelo (`--pauta`, entre 28 e 34px). A linha de base de todo texto da folha senta numa linha: título, pergunta, parágrafo, "Guarde", conta à mão, legenda e **todo rótulo de figura** (texto de SVG incluído). Alturas de linha, margens e alturas de blocos são múltiplos da pauta. Fração empilhada em conta à mão ocupa duas pautas; fração dentro de frase fica pequena, dentro da própria pauta. Conferência automática: `prototipos/comum/confere-pauta.cjs` (desvio máximo de 1px). Só controles (botões, abas, campos) podem levar `data-livre`.

**R2. Sem degradê no meio.** Cada modelo resolve o encontro das páginas com um objeto nítido (espiral, argolas, costura) ou elimina o meio (bloco). Nenhuma sombra larga em lugar nenhum.

**R3. Página cheia com conteúdo real.** Nenhuma área morta maior que 5 pautas seguidas. O que pode entrar (tudo já existe nos dados; nada é inventado):
- do tópico: `pontos`, `pegadinha`, a figura descrita em `imagem.descricao` (desenhada em SVG), os tópicos vizinhos do capítulo, o próximo tópico;
- da lição: `pergunta`, `texto`, `formula`, `exemplo`, `guarde`, a figura do ciclo, `antes`, `depois`, `na_prova`;
- do banco: quantas questões reais o conteúdo tem, por nível, e de quais provas (`prototipos/comum/dados-reais.js`), **só como informação**. Nenhum botão ou link abre questão: a aba Revisão é só conteúdo (dono, 11/11 e 07/12/2026; `docs/pedidos-do-dono.md`). A Folha de véspera já mostra esse número do mesmo jeito;
- do aluno: palpite, marca-texto, "Entendi / Ainda não", "Marcar como lido / para rever", e linhas para ele escrever (ideia nova, ver cada modelo).
Linhas livres só contam como conteúdo quando são claramente para o aluno escrever.

**R4. Sistema de design.** Fontes: Inter Tight (títulos), Familjen Grotesk (texto), Dancing Script (só o nome da matéria), Caveat (só conta à mão; L, π com Kalam como no site). Cores pelos tokens do site (`app/src/estilo/`), véu da Matemática no papel, nunca branco nem preto puros. Sem emoji, sem imagem raster, sem textura de ruído, sem pilha de sombras. No máximo dois objetos "de papelaria" por modelo (a encadernação e mais um). Traço fino e nítido: o resultado tem de parecer material escolar bem desenhado, não enfeite.

**R5. Nada se perde.** Continuam: migalha e topo de 56px, busca, "A matéria inteira", "Sumário do livro", Dia/Noite, abas das paradas, mini-mapa, passo a passo ("Continuar"), "ver a seção inteira", palpite, marca-texto, figura que se arrasta, "Tocar de novo", "Entendi / Ainda não", Confira, véspera, "Marcar como lido / para rever". No protótipo precisam funcionar: trocar de tela, passo a passo, arrastar o ponto P, Dia/Noite e a ideia nova do modelo; o resto pode estar parado.

**R6. Conteúdo intocado.** Textos e números de `conteudo.js` e `dados-reais.js` não mudam (já passaram pela lente de fatos). Rótulo novo de interface: curto, em português simples.

**R7. Acessibilidade.** Texto com contraste de 4,5:1 ou mais sobre o papel com as linhas; pauta entre 10% e 16% da tinta; foco visível; `prefers-reduced-motion` respeitado; nada só por cor.

**Telas de cada modelo** (`index.html?t=...`, e `&tema=escuro`):
- `topico`: tópico sem lição, "Frações e decimais" (M01.1). É a tela que mais se abre e a mais vazia hoje.
- `mapa`: entrada do capítulo "Ciclo trigonométrico e arcos".
- `abre`: parada 1, primeiro passo (só a pergunta).
- `licao`: parada 5 inteira (texto, figura, fórmula, "Guarde").
- `exemplo`: parada com exemplo resolvido à mão.

## 3. Os 5 modelos

| | Modelo | Encontro das páginas | Como enche a página | Ideia nova |
|---|---|---|---|---|
| 1 | **Caderno de espiral** | Espiral de arame duplo, desenhada em vetor, sem sombra | Margem vermelha à esquerda com os números dos pontos; figura numa etiqueta de papel quadriculado colada; fim da folha vira "Suas anotações" | O aluno escreve nas linhas que sobram (fica salvo). No passo a passo, o parágrafo novo "se escreve" na linha |
| 2 | **Fichário** | Três argolas e os furos; um fio fino no lugar da dobra | Cabeçalho de folha (Matéria, Capítulo, Tópico, "Revisado em"); à direita, a figura e uma ficha de fórmulas presa por clipe; etiqueta "Cai na prova" com os números reais | "Levar para a véspera": a ficha de fórmulas vai para a Folha de véspera com um clique. Divisórias com o tom de cada área |
| 3 | **Caderno Cornell** | Costura: um fio fino com os pontos da linha | Cada página no método Cornell: coluna estreita das perguntas, coluna larga das anotações, faixa do resumo embaixo | "Esconder as anotações": ficam só as perguntas, o aluno tenta lembrar e abre uma por vez. No resumo, ele escreve a frase dele e compara com o "Guarde" |
| 4 | **Bloco de cima** | Não tem meio: uma folha larga presa em cima (cola e picote) | Três colunas na folha inteira: texto, figura, exemplo e "Guarde" | "Régua de leitura": uma régua translúcida acompanha a linha em que o aluno está (mouse ou ↑ ↓). A folha vira para cima |
| 5 | **Caderno de geometria** | Fio fino e uma fita marca-página na cor da matéria | Página esquerda pautada; página direita milimetrada, com a figura construída na própria grade; margem com "Antes você precisa saber" e "Depois vem" | A figura é construída com compasso e régua quando a página abre ("Tocar de novo" repete). A fita mostra "Você parou aqui" |

Detalhe de cada modelo: `modelo-1.md` a `modelo-5.md`, nesta pasta.

## 4. Passos

1. Base comum: conteúdo real, fontes do site, conferidor da pauta (feito).
2. Cinco protótipos, um por modelo, construídos em paralelo, cada um conferido pelo conferidor da pauta.
3. Um revisor independente por modelo compara com este plano e com o sistema de design; corrigir até não sobrar diferença.
4. Capturas iguais para os cinco (as 5 telas, claro e escuro, 1440×900) e o "antes" do que está no ar.
5. Página de aprovação: cinco alternativas da mesma decisão ("modelo N de 5"), cada uma com antes e depois e o protótipo para mexer.
6. Com o Sim do dono em um modelo (ou numa mistura): levar ao site, revisor independente, Lighthouse, publicar e avisar.

Ferramenta (guia `docs/design/ferramentas-por-tarefa.md`): desenho próprio no sistema do protótipo, em HTML, CSS e SVG, porque são telas do livro e não ilustração; Chrome DevTools/Lighthouse entra antes de publicar o modelo escolhido.
