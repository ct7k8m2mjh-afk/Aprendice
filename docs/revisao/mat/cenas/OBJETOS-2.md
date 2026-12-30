# Peças ilustradas de três cenas: muro, caixa e gráfico que se move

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
