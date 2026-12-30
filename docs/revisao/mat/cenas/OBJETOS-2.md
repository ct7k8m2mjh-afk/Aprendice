# Peças ilustradas das cenas: o que ilustrar, de onde veio a ideia e como se mexe

**O estilo é o dos desenhos dos flashcards** (`referencias/estilo-2d-aprovado.jpg`): 2D, contorno fino marrom-escuro, cor chapada, no
máximo um tom de sombra e um brilho por peça. O dono, em 30/12/2026: "Nao é realista. É 2D". Onde uma lista abaixo ainda falar em lápis,
aquarela ou vidro realista, vale isto.

## 0. O vaso (M05.3, página 2): o molde das outras cenas

As buscas do Pinterest abrem em `https://br.pinterest.com/search/pins/?q=<busca>`. Olhei o jeito de desenhar; nada foi copiado.

| Objeto | O que pesquisei | Link | O que tirei dali | Como se mexe |
|---|---|---|---|---|
| Água parada | "copo com agua desenho 2d colorido contorno" | [busca](https://br.pinterest.com/search/pins/?q=copo%20com%20agua%20desenho%202d%20colorido%20contorno) e o cubo de água do estilo aprovado | um azul só na frente, um azul mais escuro no lado da caixa, a parte vazia quase branca | a imagem da água é recortada na altura do gráfico |
| Superfície | "onda superficie agua desenho 2d" | [busca](https://br.pinterest.com/search/pins/?q=onda%20superficie%20agua%20desenho%202d) | faixa clara em cima, vista um pouco do alto, com contorno; uma segunda onda mais clara logo embaixo | balança enquanto a água entra e fica reta em 0,7 s quando a torneira fecha |
| Jato | "torneira com agua desenho 2d colorido"; "water pouring animation frames 2d cartoon stream" | [busca](https://br.pinterest.com/search/pins/?q=torneira%20com%20agua%20desenho%202d%20colorido) | coluna lisa com contorno dos dois lados, um azul claro, um azul de sombra à direita, um brilho comprido | desce até bater (0,5 s), engrossa ao abrir, afina ao fechar, e o brilho corre para baixo |
| Respingo e anéis | "respingo agua cartoon 2d splash frames" | [busca](https://br.pinterest.com/search/pins/?q=respingo%20agua%20cartoon%202d%20splash%20frames) e [respingo quadro a quadro](https://lesterbanks.com/2020/01/animating-the-perfect-water-splash-frame-by-frame/) | a ordem dos quadros: monte baixo, coroa, coroa aberta com gotas, anel | monte, anel, monte e coroa, em roda, 7 por minuto do gráfico; perto da borda, sem a coroa |
| Bolhas | "bolhas de ar na agua desenho 2d" | [busca](https://br.pinterest.com/search/pins/?q=bolhas%20de%20ar%20na%20agua%20desenho%202d) | círculo claro, contorno azul, um brilho | três, sobem de onde o jato bate e somem perto da superfície |
| Vidro | "aquario de vidro vazio desenho 2d flat" | [busca](https://br.pinterest.com/search/pins/?q=aquario%20de%20vidro%20vazio%20desenho%202d%20flat) | borda dupla (a grossura do vidro) e dois riscos curtos de brilho no alto, à esquerda; sem as arestas de trás, que pareciam outro vidro | parado; a parede da frente passa por cima da água e do jato |
| Torneira de metal | "torneira com agua desenho 2d colorido" | [busca](https://br.pinterest.com/search/pins/?q=torneira%20com%20agua%20desenho%202d%20colorido) | de lado, flange na parede, corpo mais gordo no meio, bico que curva e boca à vista | o cabo gira meia volta quando abre e quando fecha |
| Papel do caderno | a própria página do livro | `app/src/estilo/folha.css` | a pauta passa atrás do desenho, sem moldura nem fundo | parado |
| Nota à mão | "anotacao caderno handwritten note arrow highlight lettering" | [busca](https://br.pinterest.com/search/pins/?q=anotacao%20caderno%20handwritten%20note%20arrow%20highlight%20lettering), [seta com nota](https://21st.dev/@xevrion/components/xevrion-arrow-callout), [resposta à mão](https://21st.dev/@crafterui/components/handwritten-response) e [texto ao lado do que muda](https://u.osu.edu/multimedialearning/sample-page/4-the-spatial-contiguity-principle) | uma linha pequena e uma grande colorida, com seta curva até a coisa | a seta é riscada, e a segunda linha entra junto com o movimento |

**Geometria.** O vaso é uma caixa: a mesma profundidade em cima e embaixo, a parte larga com o dobro da largura, as duas com 8 cm. As
imagens nasceram de um molde exato (`pecas/vaso/molde.py`), e `pecas/vaso/pecas.py` recorta cada peça na medida. Os pedidos ao gerador
estão em `pecas/vaso/pedidos.md`.

**O que três olhares de fora ensinaram** (agentes que só viram a imagem): riscos dentro da água pareciam peixes; faixa escura no fundo parecia
outro líquido, e no vaso vazio parecia resto de água; arestas de trás pareciam um segundo vidro; jato tremido parecia fita. A água dos
flashcards é lisa: quem dá vida é o movimento, não o detalhe.

**A imagem não pode ser refeita a cada quadro** (`app/src/ui/revisao-livro/folha/emenda.ts`): refeita, ela pisca.

**Tema escuro.** O fio claro fino de fora (a solução já aprovada nos flashcards) vai dentro da própria imagem: na folha clara ele não
aparece, e na escura solta o contorno sem pesar no quadro.

## 0b. A caixa, o muro e o papel vegetal (as três seguintes, no mesmo molde)

Peças em `pecas/<cena>/` (pedidos, brutos e o programa que recorta). O que segue abaixo do traço é a lista antiga, de antes do vaso; vale esta.

**A caixa** (G20, página 2), refeita em 30/12/2026 depois da resposta do dono: "Coloque um mascote camaleao fazendo isso. Pode fazer ele de
forma simples e depois nos aprimoramos." A mão saiu; quem tira as bolas é o mascote do Aprendice, em 2D (`pecas/camaleao/`).

*A sequência, na ordem da vida* (a cena segue esta lista; está em `figuras/bote.mjs`):
1. O camaleão está no galho, com os pés presos e a cauda enrolada. O olho vira para a caixa e a cabeça acompanha.
2. Ele fecha o olho: sorteio é sem olhar.
3. Abre a boca e a língua sai num estalo até uma bola.
4. A língua volta mais devagar, com a bola grudada na ponta. Quando a bola passa da borda, o número de bolas da caixa muda.
5. A bola balança, pendurada na boca, e ele abaixa a cabeça.
6. Ele solta: a bola cai na bandeja, quica, rola e para. Ela fica ali.
7. Ele abre o olho e vê a cor. Enquanto os números viajam para a conta, o olho os acompanha.
8. Repete com a segunda bola.
9. Para o outro caso, ele pega as duas da bandeja com a língua, uma por vez, e as solta na caixa; a contagem sobe uma por uma.
10. Tira duas laranja do mesmo jeito, devolve, e a conta inteira fica na tela.

| Objeto | O que pesquisei | Link | O que tirei dali | Como se mexe |
|---|---|---|---|---|
| Camaleão | o mascote oficial e a direção de movimento dele | `docs/mascote/` | capacete alto com a listra lima, olho em torre âmbar sem branco, faixas, três manchas, cauda em caracol, pés em pinça | cabeça e mandíbula giram, a cauda balança, o olho segue as coisas em saltos, a pálpebra fecha; os pés não saem do galho |
| Língua | medidas do bote do animal | [estudo](https://pmc.ncbi.nlm.nih.gov/articles/PMC4900812) | cerca de 20 ms para lançar e 330 ms para recolher; ponta gorda que gruda | sai em 70 ms (4 quadros, para dar para ver) e volta em 440 ms |
| Caixa, bolas e bandeja | as de antes | `pecas/caixa/` | caixa sem as abas dos lados, para a língua passar | a bola fica atrás da parede da caixa e atrás da borda da bandeja |

**O camaleão explica** (30/12/2026, 21h27: "Eu quero que o camaleao explique"). A frase é a fala dele (`fala.mjs`).

*O que mais importa, em ordem:* 1. a conta (23 px, com o 2/5 marcado no fim); 2. a fala (18 e 21 px, na tinta da caneta, nunca cinza); 3. o bicho, a caixa e as bolas; 4. "azuis, laranja, total" (14 px).

*A sequência:* ele olha para o aluno e começa a falar; a boca abre uma vez por sílaba e cada palavra entra quando é dita; quando fala do número, a mão de trás solta o galho, aponta, e o olho vai junto; a mão fica apontando enquanto o aluno lê e desce quando ele volta a falar; na hora da língua, ele não fala nem aponta.

| O que olhei | Link | O que tirei dali |
|---|---|---|
| Balão de quadrinho | [Blambot](https://blambot.com/articles_grammar.shtml) (pela busca) | a cauda mira a boca e para a uns 60% do caminho |
| Boca em desenho 2D | [Figma, lip sync](https://www.figma.com/resource-library/lip-sync-animation/) (pela busca) | boca em repouso entre as falas; umas sílabas abrem mais que outras |
| Personagem que ensina | [Li, Wang e Mayer](https://escholarship.org/content/qt9rk0m1x3/qt9rk0m1x3.pdf?t=pbad7r) (pela busca) | apontar para a peça de que se fala é o gesto que ajuda; só olhar, não |
| Mão do camaleão | [Mental Floss](https://www.mentalfloss.com/animals/reptiles/10-colorful-facts-about-chameleons) (pela busca) | dois feixes de dedos em pinça; o de cima estica e mostra |
| Olho e pose do mascote | `docs/mascote/direcao-de-movimento.md` | olho antes da mão, em saltos; nada de objeto na mão |

No 21st não havia balão que servisse (o mais perto, [Doodle Callout](https://21st.dev/@adrielzimbril/components/doodle-callout), é só seta e texto).

**O muro** (M02.2, página 1), refeito em 30/12/2026 depois da resposta do dono: "voce precisa fazer as pessoas trocarem de lugar na fila e seguir a
realidade. O que eu digo sobre realista é voce fazer os movimentos e seguir os movimentos/sequencia de cada dessnhos de acordo com o mundo real".

*A sequência, na ordem da vida* (a cena segue esta lista; a prova é um agente que só vê o vídeo e escreve o que viu):
1. O primeiro da fila sai com o bloco nas mãos, passa pela pilha e vai até a ponta do muro, com passo de quem leva peso. A fila anda um lugar.
2. Ele abaixa, segura o bloco de lado, passa a massa com a colher e assenta o bloco com as duas mãos.
3. Bate de leve com a colher e levanta.
4. Volta por trás, pega outro bloco na pilha, vai até o fim da fila, vira e entra nela.
5. Enquanto isso o próximo já saiu. O muro começa pelas duas pontas e fecha no meio; a fiada de cima só entra depois da de baixo, meio bloco para o lado.
6. Quando os seis assentaram, a folhinha vira o dia. Do terceiro dia em diante o rodízio é o mesmo, em câmera rápida: ninguém mais espera na fila.
7. A pilha acaba junto com o muro. Os seis voltam para a fila de mãos vazias.
8. Dois acenam, viram e saem andando; a fila fecha o buraco.
9. Os quatro andam até o terreno ao lado, onde há outra pilha e outro muro igual para fazer. O muro pronto fica para trás, inteiro.
10. Cada um pega o bloco na pilha e o rodízio recomeça, agora com 4 por dia.

| O que olhei | Link | O que tirei dali |
|---|---|---|
| Assentar blocos, JLC | [passo a passo](https://www.jlconline.com/how-to/foundations/block-laying-basics_o?o=1) (abri; a página mostra só a primeira fiada) | cantos primeiro, depois o meio; massa com a colher antes do bloco |
| Assentar blocos, Lowe's | [passo a passo](https://www.lowes.com/n/how-to/laying-block) (não abriu daqui; só na busca) | massa em cima da fiada pronta, pontas antes do meio |
| Peso, arco e tempo | [Lasseter, princípios da animação](https://www.evl.uic.edu/aej/527/papers/lasseter.pdf) (indicado pela coordenação; não abri) | arrancar e frear; o pesado demora mais |
| Pedreiros e muro | as buscas do Pinterest da primeira versão: [pedreiro](https://br.pinterest.com/search/pins/?q=pedreiro%20assentando%20tijolo%20desenho%202d%20cartoon), [passo](https://br.pinterest.com/search/pins/?q=homem%20andando%20de%20lado%20walk%20cycle%202d%20cartoon) | roupa, capacete, a perna aberta e a perna que passa |

*Como o corpo se mexe:* o tronco com a cabeça é ilustração; pernas e braços são riscados pelo programa no mesmo traço (`pedreiro.mjs`), para dobrarem
no joelho e no cotovelo. O pé que está no chão fica parado no lugar até o outro pousar, e a mão fica no que ela segura. A agenda de cada um está em
`obra.mjs`. Folha de poses prontas não serve: trocar de pose faz o pé deslizar.

**O camaleão explica dentro do mapa** (M04.5, página 3, Rodada 6, 30/12/2026: "estudar forma de colocar no mapa explicando de forma natural e
original do app"). Ele anda na régua dos 300 km, embaixo da estrada, com o nariz no km de que fala.

| O que estudei | Link (lido só pelo resumo da busca) | O que tirei dali |
|---|---|---|
| Personagem que anda na reta numérica | [GeoGebra](https://www.geogebra.org/material/show/id/41316), [MathWorks, Texas State](https://txst.edu/mathworks/me-curriculum/math-explorations-for-teachers/online-learning-tools/animated-visual-models-do-not-activate.html) | o lugar do personagem é o valor: ele não aponta, ele está lá |
| Quem aponta ajuda a aprender | [estudo de agentes](https://educationaltechnologyjournal.springeropen.com/articles/10.1186/s41239-021-00256-z) | cada gesto quer dizer uma coisa só |
| O passo do camaleão | [Brookesia](https://researchconnect.stonybrook.edu/en/publications/locomotor-characteristics-of-the-ground-walking-chameleon-brookes/), [Higham e Jayne](https://biomechanics.ucr.edu/Higham_Jayne_2004a.pdf) | pata de trás, depois a da frente do mesmo lado; anda devagar, só a língua é rápida |

*Os quatro gestos:* a cor diz de quem ele fala (azul, laranja, verde para os dois); os pés pisam no trecho de que ele fala; a língua leva o
número; um olho segue o número e o outro fica no aluno. *O que os olhares de fora ensinaram:* a língua não pode riscar número nenhum, mesmo por
trás (parece número cancelado); dizer logo no começo o que é o t e deixar os lugares vazios na conta (__t + __t = 300); na hora em que os dois
carros andam, ele é verde; virar uma vez só.

**Mover e virar x²** (M05.3, página 3): **sem objeto**, desde 30/12/2026, 17h40 ("Eu quero que ensine a equeacao e a resolucao porque voce esta indicando papel
VEGETAL"?????). Quem ensina é a conta, resolvida linha por linha ao lado do gráfico. A tabela abaixo, do papel vegetal, fica só como registro: não usar.

**O papel vegetal** (M05.3, página 3): o papel ajuda a entender porque a curva anda **sem mudar de forma**, e virar o papel é o que o sinal de menos faz.

| Objeto | O que pesquisei | Link | O que tirei dali | Como se mexe |
|---|---|---|---|---|
| Papel vegetal | "papel vegetal transparente folha desenho 2d fita adesiva" | [busca](https://br.pinterest.com/search/pins/?q=papel%20vegetal%20transparente%20folha%20desenho%202d%20fita%20adesiva) | miolo translúcido, contorno inteiro, um canto dobrado | sobe, vai para a direita, vai para a esquerda e vira pelo eixo x |
| Lápis | sem busca própria: veio na mesma imagem do papel | nenhum | corpo azul facetado, ponta apontada, borracha | risca a curva no papel, no começo |

**O que os olhares de fora ensinaram**

- O número da frase só entra depois que o desenho chegou nele: com "1 em 4" escrito, têm de estar lá o 1 e o 4; "10 dias" só aparece com a folhinha no 10.
- Se a frase fala de uma pessoa, a contagem embaixo diz 1, e não 6.
- Dizer "é inversa" não basta: a última conta mostra que o produto não muda (6 · 10 = 60 = 4 · 15).
- "Menos 2 vai para a direita" é a pegadinha: a cena mostra o porquê (2 − 2 = 0, o parêntese zera ali).
- A bola passa por trás da parede da caixa até o fundo dela passar da borda. A borda do papel não risca os números do eixo.
- A seta nasce logo depois do fim da frase, em toda janela (`fimDe`, em `nota.mjs`), e nunca aponta para algo que ainda não existe. Nas contas não
  há seta, para os números passarem.
- Peça que se repete muito (o bloco, 60 vezes) tem de ser lisa: lasca repetida parece falha. Peça que encolhe muito precisa do contorno
  engrossado antes (`grossa`, em `pecas/muro/muro.py`), senão o traço some.
- Poses da mesma pessoa se alinham pelo capacete, e a troca é quase imediata: mistura lenta mostra dois braços.

---

# Lista antiga: as outras três cenas: muro, caixa e gráfico que se move

Escrito em 30/12/2026 pelo designer da Revisão, a pedido da coordenação geral. É só a lista do que ilustrar. O estilo do desenho, o
lugar e a letra do texto saem do guia que o dono aprovar.

Por que existe: o dono respondeu ao muro "O design do texto explicatico esta pessimo" (`rev-cena-muro`, 30/12). Na conversa da
coordenação geral, no mesmo dia: "Eu quero 2D com cores e desenhos realistas que parecem fazer parte de um caderno. NAO desenhe apenas
riscos e cores eu quero DESENHO REAL".

## Vale para as três

- **Um arquivo por objeto que se mexe sozinho**, fundo transparente, sem texto, número, sombra no chão nem papel desenhado junto. A sombra
  é uma peça à parte, embaixo, porque o objeto sai de cima dela.
- **Luz de cima, pela esquerda**, em todas as peças.
- **Tamanho:** a figura tem 668 px de largura. O arquivo sai com o dobro do tamanho em que aparece (coluna "na tela"). Até 150 KB por peça
  e 700 KB por cena; o teste acusa se passar.
- **Números, contas, eixos e curvas continuam desenhados pelo programa**, por cima das imagens. É o que garante a conta certa e a regra
  do dono: o número aparece primeiro no desenho e depois na conta.
- **Claro e escuro:** a peça precisa se destacar no papel claro e no papel escuro do caderno. Conferir a borda nos dois antes do lote.
- **Ordem de cima para baixo**, igual nas três: número que viaja, números e nomes, curva e eixos, objeto da vez, objetos parados, sombras,
  papel.
- **Onde fica:** `app/public/ilustracoes/cenas/<cena>/<peça>.webp`. Arte nova ganha nome novo.

## 1. Muro dos pedreiros (M02.2, página 1)

**Mudança que recomendo na história.** Hoje cada quadradinho é "um dia de um pedreiro" e a tabela muda de forma: de 6 por 10 para 4 por 15.
Na prova do cego, o aluno confundiu quadradinho com tijolo. Com desenho real fica mais simples: **o muro é sempre o mesmo, de 60 blocos, e
cada pedreiro assenta 1 bloco por dia.** Com 6 pedreiros entram 6 blocos por dia, uma coluna inteira, e o muro acaba no dia 10. Com 4,
entram 4 por dia, e ele acaba no dia 15. A folhinha na parede conta os dias. As contas não mudam: 6 · 10 = 60 e 60 sobre 4 = 15. O
muro enche de baixo para cima e da esquerda para a direita, 6 ou 4 blocos por vez, sem deixar buraco.

| Peça (`muro/…`) | O que é, e o ângulo | Na tela | O que se move | Por cima de |
|---|---|---|---|---|
| `bloco-1` a `bloco-3` | bloco de concreto visto de frente; três variações de tom e de lasca, para o muro não parecer carimbo | 34 × 19 | sai da pilha, passa por cima e assenta; depois fica parado | massa, muro |
| `massa` | faixa de argamassa embaixo do bloco, de frente | 36 × 5 | cresce da esquerda para a direita, por recorte, antes de o bloco chegar | muro |
| `pedreiro-a`, `-b`, `-c` | pedreiro de lado, corpo inteiro, capacete, camisa e colher de pedreiro; três poses: pega, leva, assenta | 46 × 92 | troca de pose com os pés no mesmo lugar; dois deles saem andando | andaime |
| `pedreiro-anda-1`, `-2` | o mesmo pedreiro, de costas para o muro, dois passos | 46 × 92 | só os 2 que saem | chão |
| `andaime` | tábua sobre cavaletes, de frente | 380 × 40 | parado | chão |
| `pilha` | pilha de blocos, de frente, levemente de lado | 80 × 60 | diminui por recorte, de cima para baixo | chão |
| `chao` | faixa de terra com mato baixo, de frente | 560 × 22 | parado | papel |
| `folhinha` | calendário de parede, de frente, **com a folha em branco** | 54 × 62 | parado; o número do dia é do programa | papel |
| `folhinha-folha` | a folha de cima, já dobrando | 50 × 48 | vira para cima e some a cada dia | `folhinha` |

Seis pedreiros iguais parecem carimbo: pedir duas pessoas diferentes, com as mesmas poses e a mesma altura. Se o lote apertar, ficam 3
desenhados no andaime e o número diz quantos são. Isso é pior para contar, então só em último caso.

**Referências**
1. [David Macaulay, *Built to Last*](https://www.themarginalian.org/2011/07/07/david-macaulay-built-to-last/) (abri): construção a lápis,
   cor de lápis de cor só em parte da página e muito papel à vista. É a que mais parece caderno.
2. [Pedreiros, gravura de J. W. Meil, c. 1750](https://germanhistorydocs.org/en/the-holy-roman-empire-1648-1815/masons-and-bricklayers-c-1750)
   (abri): a postura de verdade, curvado sobre o bloco, de pé na tábua com cavaletes, e as ferramentas no chão.
3. [Texturas de tijolo, Copic](https://copicmarkers.com/blogs/educational/textures-brick) (abri): cada tijolo tem um tom, a borda de cima
   é clara e a de baixo é escura. É o que tira a cara de desenho por código.
4. [Inverse proportion in context, Oak National Academy](https://www.thenational.academy/teachers/lessons/inverse-proportion-in-context)
   (só na busca): a área fica fixa, e quando um lado diminui o outro cresce. Serve à história, não ao traço.

## 2. Caixa que perde a bola (G20, página 2)

A história continua. Mudam os objetos: caixa de papelão aberta e bolas de gude de vidro, tiradas por uma mão.

| Peça (`caixa/…`) | O que é, e o ângulo | Na tela | O que se move | Por cima de |
|---|---|---|---|---|
| `fundo` | parte de trás e de dentro da caixa, de frente e um pouco de cima | 210 × 110 | parado | sombra |
| `frente` | aba da frente, **baixa**, para as 5 bolas ficarem à vista | 210 × 34 | parado | bolas |
| `azul-1` a `azul-3` | bola de gude azul de vidro, de frente; três desenhos por dentro | 36 × 36 | duas saem e voltam; gira um pouco no caminho | `fundo` |
| `laranja-1`, `-2` | bola de gude laranja, igual às azuis em tudo, menos na cor | 36 × 36 | saem e voltam | `fundo` |
| `mao-aberta`, `mao-pega` | mão adulta vista de cima, dois dedos em pinça; duas poses | 96 × 120 | desce, pega, leva e sai | bolas |
| `dedos` | só os dedos da frente da pose que pega | 96 × 120 | junto com a mão | a bola que ela segura |
| `pano` | paninho dobrado, visto de cima, com lugar para duas bolas | 120 × 56 | parado; é onde ficam "as duas que saem" | papel |
| `sombra-bola`, `sombra-caixa` | mancha suave; a da bola tem um pouco da cor dela | 40 × 12 e 220 × 20 | a da bola anda com ela e clareia quando ela sobe | papel, `pano` |

As contagens embaixo da caixa (azuis, laranja e total) continuam escritas pelo programa: é delas que saem os números das frações. A cor
das bolas tem de ser a mesma dos nomes: azul da matéria e terracota.

**Referências**
1. [Como desenhar uma bola de gude, Art is Fun](https://www.art-is-fun.com/how-to-draw-a-marble) (abri): lápis de cor sobre papel, brilho
   seco em cima e luz colorida dentro da sombra. É o acabamento que procuro para as bolas.
2. [Bolas de gude em aquarela, Skillshare](https://www.skillshare.com/en/classes/watercolor-glass-marbles-learn-light-and-shadow-in-translucent-objects/1296228194)
   (só na busca; a página não abriu daqui): no vidro, o lado claro e o escuro ficam trocados em relação a um objeto opaco.
3. [Atividade de probabilidade, Purdue](https://www.math.purdue.edu/academic/files/courses/2007fall/MA138/138fa07assign33ProbabilityActivity.pdf)
   (só na busca; o arquivo não abriu daqui): tirar duas bolas, uma de cada vez, sem devolver a primeira. É o gesto da mão.
4. [Experimentos com e sem reposição, Alloprof](https://www.alloprof.qc.ca/en/students/vl/mathematics/random-experiments-with-and-without-replacement-m1343)
   (abri): separa os dois casos. Serve à história.

## 3. Mover e virar o gráfico (M05.3, página 3)

**Objeto que recomendo: papel vegetal.** A curva x² está desenhada no papel do caderno. Uma folha de papel vegetal, com a mesma curva
copiada, fica por cima. A mão puxa a folha 2 para cima, 2 para a direita e 2 para a esquerda; por fim vira a folha em volta do eixo x.
É um objeto de caderno e a matemática é exata: puxar a folha não muda a curva, e virar troca o sinal da altura.

| Peça (`vegetal/…`) | O que é, e o ângulo | Na tela | O que se move | Por cima de |
|---|---|---|---|---|
| `folha` | papel vegetal visto de cima, quase transparente, com uma dobra leve no canto | 130 × 190 | anda 2 unidades; no último gráfico, vira em volta do eixo x | curva tracejada e eixos do caderno |
| `folha-verso` | o mesmo papel, do outro lado | 130 × 190 | aparece na segunda metade da virada | eixos |
| `sombra-folha` | sombra fina da borda | 134 × 194 | cresce quando a folha levanta | papel |
| `mao-puxa` | mão vista de cima, dois dedos apoiados no papel | 90 × 110 | entra pelo canto, puxa a folha e sai | `folha` |
| `mao-vira` | mão segurando a borda de baixo da folha | 90 × 110 | só no último gráfico | `folha` |
| `fita` | pedacinho de fita adesiva | 26 × 12 | prende a folha quando ela chega ao lugar | `folha` |
| `lapis` | lápis visto de cima, meio gasto | 120 × 14 | escreve a fórmula embaixo do gráfico | tudo |

A curva azul **não** vem na imagem: é do programa e anda junto com a folha, para cair exatamente no 2. A mão não pode parar em cima do
número do eixo: é ele que sai do gráfico e entra na fórmula.

**Referências**
1. [Plano de aula de transformações de funções, Virginia DOE](https://www.doe.virginia.gov/home/showpublisheddocument/63659/638893728334870000)
   (só na busca; o arquivo não abriu daqui): usa papel vegetal para transladar e refletir o gráfico. Foi de onde tirei a ideia.
2. [Transformações de y = x², CEMC, Universidade de Waterloo](https://courseware.cemc.uwaterloo.ca/43/assignments/1171/5) (só na busca):
   na reflexão no eixo x, o ponto (x, y) vai para (x, −y). É o que a folha virada mostra.
3. [Graphing Quadratics, PhET](https://phet.colorado.edu/en/simulations/graphing-quadratics) (só na busca): o aluno muda um número e
   vê a curva andar na hora.
4. [David Macaulay, *Built to Last*](https://www.themarginalian.org/2011/07/07/david-macaulay-built-to-last/) (abri): folha em cima de folha,
   com o desenho de baixo aparecendo.

## Para o guia: o lugar e a letra do texto

- [Moreno e Mayer, contiguidade espacial](https://core.ac.uk/download/204412056.pdf) (só o resumo, na busca): numa animação, texto junto da
  parte que ele explica ensina mais do que texto longe dela. Hoje a frase fica no pé, longe do que se mexe.
- [Content With Illustration, 21st](https://21st.dev/@ravikatiyar162/components/content-with-illustration) (vi a miniatura): palavra-chave
  circulada à mão, ao lado de uma ilustração grande.
- Nas três cenas há lugar perto da ação: no muro, à direita da folhinha; na caixa, embaixo do pano; no gráfico, ao lado do que está na vez.

## O que não achei

Na busca geral por ilustração de pedreiro e no 21st só apareceu desenho chapado de banco de imagens ou de site de empresa. Não serve. As
referências acima são para reproduzir o jeito, nunca para copiar a arte.

## O motor

`docs/revisao/mat/folhas/figuras/ilustra.mjs`: `ilustra` (posição, giro, virada, recorte), `entra`, `anda`, `enche`, `pose`. A cena lista as
imagens em `pecas`, e a página só começa a história com todas carregadas; se faltar uma, fica a figura pronta, parada. Provas:
`app/src/testes/ilustra.test.ts`, `ferramentas/revisao-cenas/prova-imagem.cjs` (não pisca, 60 quadros por segundo) e `prova-carga.cjs`.
