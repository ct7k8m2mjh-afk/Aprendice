# Objetos para ilustrar: vaso, carros e média

Lista de peças para as três cenas que o dono devolveu em 30/12/2026. **O estilo é o de `DESENHO-DE-VERDADE.md`** (a correção dele que vale: "Nao é realista. É 2D"): a ilustração 2D dos flashcards, com contorno fino marrom-escuro, cor chapada, no máximo uma sombra e um brilho por peça, sem textura de lápis, aquarela ou madeira. O vaso é da sessão "Designer — revisão"; Carros e média foram feitos em 30/12/2026, depois do Aprovo do vaso e da frase; o que mudou em relação às listas abaixo está no fim, em "Como ficaram".

O que ele pediu:
- Vaso (Peço mudanças): "Eu quero que o desenho da agua e as ilustrações pareca de fato o que é. A agua precisa parecer agua e nao um risco e cor azul subindo"
- Carros (Recuso): "O lugar onde esta este texto esta pessimo voce deve estudar lugates melhores para colocar ele e a fonte esta péssima também, nao chama atencao". A foto dele mostra a frase "O segundo andou 90 · 2", no pé da figura.
- Média (Recuso): "Você consegue melhorar?"
- Na conversa da coordenação geral: "Eu quero 2D com cores e desenhos realistas que parecem fazer parte de um caderno. NAO desenhe apenas riscos e cores eu quero DESENHO REAL"

## Vale para as três

- **Ilustrado x desenhado pelo site.** Objeto (vaso, água, torneira, carro, livro) é ilustração. Número, conta, eixo e linha do gráfico continuam desenhados pelo site: precisam ser exatos e legíveis. Nenhuma ilustração traz número ou letra.
- **Arquivo.** Cada peça sozinha, fundo transparente, sem sombra colada (a sombra é peça à parte). As medidas abaixo são da folha, que tem 640 de largura; entregar com 3 vezes esse tamanho.
- **Uma luz só:** de cima, à esquerda, em todas as peças. Por isso peça virada para o outro lado é desenhada de novo, não espelhada.
- **Claro e escuro.** A folha escura é quase preta: contorno escuro some nela. Usar o fio claro por fora, como nos flashcards (`app/src/ui/Desenho2D.tsx`), e provar uma peça nas duas folhas antes do lote.
- **Pequeno.** O carro tem uns 56 de largura na folha. Detalhe que some nesse tamanho não ajuda: provar no tamanho real, não ampliado.

## 1. Vaso que enche (M05.3, página 2)

De quem desenha: a sessão "Designer — revisão". Onde as referências falam em lápis ou caneta, vale só a forma; o acabamento é o 2D.

**Cuidado com a conta.** A base de baixo tem 50 cm² e a de cima, 25 cm². O desenho tem o dobro da largura embaixo. Isso só está certo se o vaso for uma **caixa de vidro**, com a mesma profundidade em cima e embaixo. Num vaso redondo, o dobro da largura daria 4 vezes a base, e a figura mentiria. As duas partes têm a mesma altura (8 cm cada).

**Ângulo:** de frente, reto, só com um fio de profundidade na borda e no fundo. Visto de cima ou de lado, a altura da água deixa de bater com o gráfico ao lado.

| peça | como é | tamanho | se move? |
|---|---|---|---|
| Fundo do vidro | parede de trás e base grossa, o que se vê através da água | 140 x 240 | não |
| Água da parte larga | cheia até o topo dela; mais escura no fundo, clara perto da superfície, manchas de luz | 140 x 120 | aparece de baixo para cima |
| Água da parte estreita | a mesma água, com a mesma cor | 70 x 120 | aparece de baixo para cima |
| Superfície larga e superfície estreita | faixa fina com brilho e a água subindo um pouco no canto do vidro | 140 x 12 e 70 x 12 | sobe com o nível e balança de leve |
| Jato | fio de água caindo, transparente, com brilho no meio, mais fino embaixo | 10 x 250 | a textura desce; o comprimento muda |
| Respingo e ondas | onde o jato bate; 3 ou 4 quadros | 40 x 16 | repete enquanto a torneira está aberta |
| Bolhas | 4 ou 5 soltas, perto do jato | 3 a 6 cada | sobem e somem |
| Frente do vidro | contorno, reflexos e brilhos | 140 x 240 | não |
| Torneira | metal, de lado, com cano; o registro separado | 60 x 50 | só o registro gira, ao fechar e ao abrir |

**De trás para a frente:** fundo do vidro, água, bolhas, jato, superfície e respingo, frente do vidro, torneira. O jato passa dentro do gargalo e termina **na superfície**, nunca no fundo.

**O que muda no jeito de contar:** hoje a água da parte estreita é laranja, para combinar com a linha do gráfico. Água laranja não parece água. Sugiro a água azul nas duas partes e a cor laranja só na linha, na conta e no nome "rápido".

**Referências**
1. [PhET, Under Pressure](https://phet.colorado.edu/sims/html/under-pressure/latest/under-pressure_all.html) (aberto e testado): torneira de metal com volume, registro que se puxa, jato que sai dela e o nível que sobe. Aproveitar a torneira e a ordem dos acontecimentos; a água dele é azul chapado, justamente o que o dono não quer.
2. [PhET, Mean: Share and Balance, tela Level Out](https://phet.colorado.edu/sims/html/mean-share-and-balance/latest/mean-share-and-balance_all.html?screens=1) (aberto): copos de vidro sobre uma bancada. Aproveitar a borda, a linha da superfície e o vidro por cima da água.
3. [Desenho a lápis de um copo com água, curso da Ohio State](https://u.osu.edu/moulton-44/2021/01/27/project-2-how-to-draw-a-glass-of-water) (aberto): copo real desenhado no papel. Aproveitar o que faz parecer água: sombra no fundo, superfície clara e reflexo no vidro.
4. [My Modern Met, seis jeitos de desenhar água](https://mymodernmet.com/how-to-draw-water/) (aberto): passo a passo do copo de água, a lápis e depois a caneta. Aproveitar a ordem: vidro, linha da água, brilhos.
5. [NRICH, Maths Filler](https://nrich.maths.org/6424) (aberto): vasos de lados retos, todos com a mesma espessura, que enchem num ritmo fixo. Aproveitar o vaso em forma de caixa, que é o que deixa a nossa conta certa.

## 2. Carros que se encontram (M04.5, página 3)

**Ângulo:** de lado, reto. A posição de cada carro na estrada é uma medida; quem marca o lugar é o **para-choque da frente**. No encontro, os dois para-choques se tocam em cima do ponto.

| peça | como é | tamanho | se move? |
|---|---|---|---|
| Carro azul, virado para a direita | carroceria com vidros, porta, farol e brilho no teto; sem as rodas | 56 x 30 | anda |
| Carro terracota, virado para a esquerda | outro modelo, para não parecer cópia; mesma luz | 56 x 30 | anda |
| Rodas de cada carro | pneu parado (com a sombra) e calota separada | 16 x 16 | só a calota gira |
| Sombra de cada carro | mancha chapada e fina no chão | 60 x 6 | anda junto |
| Estrada | asfalto visto de lado, com acostamento e faixa tracejada | 450 x 16 | não |
| Cidade da esquerda e cidade da direita | poucas casas, pequenas, diferentes entre si | 60 x 45 | não |
| Fundo | duas ou três árvores e um morro, bem claros | 450 x 50 | não; é o primeiro a sair se atrapalhar os números |

**De trás para a frente:** fundo, cidades, estrada, sombra, pneus, carroceria, calotas. Números e a barra dos 300 km por cima, em lugar limpo.

**Cuidado:** as duas cidades têm de caber nos 640 junto com a estrada; hoje a cena já usa quase toda a largura. Os carros não estão na escala da estrada, e tudo bem: só os para-choques contam.

**Referências, objeto por objeto**
1. **Carro, o ponto de partida:** `referencias/estilo-2d-aprovado.jpg` e os prompts `fis-d005.txt`, `fis-d008.txt` e `fis-d068.txt` em `app/conteudo-fonte/desenhos-flash/`. Carros de lado que o dono já aprovou, com estrada cinza. O que tirei: contorno, vidro creme, roda preta com miolo claro, para-choque claro. As imagens antigas não servem prontas: a roda precisa ser peça separada para girar.
2. **Carro, a forma:** [Pinterest, "carro de lado desenho 2d colorido"](https://br.pinterest.com/search/pins/?q=carro%20de%20lado%20desenho%202d%20colorido) (visto): carros inteiros de lado, em cor chapada. O que tirei: os dois carros têm silhuetas diferentes (um comprido, um curto e alto) e não só cores diferentes.
3. **Proporção e sombra das rodas, só isso:** [Art in Context](https://artincontext.org/how-to-draw-a-car) e [Drawing For All](https://www.drawingforall.net/how-to-draw-a-car-for-beginners/) (abertos). A caixa da roda abraça o pneu, e há uma sombra fina embaixo. O acabamento deles não vale.
4. **Estrada e fundo:** [Pinterest, "estrada de lado desenho 2d carro paisagem"](https://br.pinterest.com/search/pins/?q=estrada%20de%20lado%20desenho%202d%20carro%20paisagem) (visto): faixa cinza horizontal com tracejado, grama fina, morros claros e poucas árvores. É a nossa composição. O que tirei: no máximo três camadas atrás da estrada, cada uma mais clara. Na nossa não há céu: o papel do caderno é o fundo.
5. **Cidades:** [Pinterest, "casas cidade pequena desenho 2d colorido"](https://br.pinterest.com/search/pins/?q=casas%20cidade%20pequena%20desenho%202d%20colorido) (visto): casinhas de frente, em fila, de telhados diferentes. O que tirei: 3 casas baixas de um lado e 3 prédios estreitos do outro, para as cidades não parecerem a mesma.
6. **A cena toda:** [Axiom Academy, The Meeting Point](https://theaxiomacademy.org/learn/prealg-meeting-point-finder-two-animated-cars-starting-from) (aberto): carros nas pontas, marcas de distância embaixo da estrada e a hora à vista.

**Sem marco de km** (decisão da coordenação, 30/12): as cidades e os números já dizem a distância.

## 3. Média que iguala as colunas (M14.1, página 1)

### A ideia: cinco pilhas de livros

Cinco amigos põem seus livros na mesa: pilhas de 2, 2, 3, 6 e 7. Quem tem mais passa livros para quem tem menos, até todos ficarem com 4. **Isso é a média: quanto cada um teria se a divisão fosse igual.** Nada some e nada aparece: são 20 livros no começo e 20 no fim.

Por que livro:
- Deitado, com a lombada para a frente, ele já é um retângulo baixo e largo, do tamanho de uma casa da coluna. A pilha **é** a coluna, sem forçar.
- Livro se empresta e se divide. Idade não: ninguém passa um ano de vida para o outro.
- É da mesa de quem estuda e cada lombada pode ter uma cor, então deixa de ser retângulo cinza.

**O que acontece**
1. As pilhas estão na ordem da lista (7, 2, 6, 2, 3) e se arrumam da menor para a maior.
2. A do meio, com 3, acende: mediana. As duas pilhas de 2 acendem: moda.
3. A conta vai somando enquanto cada pilha acende: 2 + 2 + 3 + 6 + 7 = 20.
4. Um livro de cada vez sobe do topo das pilhas altas, passa por cima e pousa nas baixas, com um pequeno assentar. No lugar de onde saiu fica só um contorno tracejado.
5. Uma régua amarela desce e encosta nas cinco pilhas ao mesmo tempo: todas têm 4. Só então, ou junto, a conta mostra $\frac{20}{5}$ = 4.

**Mudança de texto que vem junto** (a coordenação aceitou em 30/12; o dono vê o texto e a cena na mesma proposta): "Idades: 7, 2, 6, 2 e 3. Ache as três medidas." passa a ser "Livros de cinco amigos: 7, 2, 6, 2 e 3. Ache as três medidas." Números, passos e respostas não mudam. Passa pela conferência de fatos antes.

**Comparação dos objetos**

| objeto | a favor | contra |
|---|---|---|
| **Livros** (escolhido) | a pilha já é a coluna; faz sentido dividir; muita cor | pede a mudança de texto acima |
| Blocos de madeira | mantém as idades (1 bloco = 1 ano) | brinquedo de criança; bloco baixo e largo parece tábua |
| Moedas | faz sentido dividir; já existe no estilo aprovado | uma cor só: moda e mediana ficam difíceis de mostrar |

### Peças

**Ângulo:** de frente, só as lombadas. Todos os livros com a **mesma grossura e largura**, porque a altura da pilha é o número.

| peça | como é | tamanho | se move? |
|---|---|---|---|
| Livro comum | só a lombada, de frente, com as pontas arredondadas, dois filetes e um brilho, sem título; 4 cores chapadas | 60 x 22 | sim: 5 livros mudam de pilha |
| Livro terracota (moda) | o mesmo livro, na cor da moda | 60 x 22 | não |
| Livro azul (mediana) | o mesmo livro, na cor da mediana | 60 x 22 | não |
| Sombra do livro | colada na pilha, ou solta quando ele está no ar | 64 x 8 | acompanha o livro |
| Contorno tracejado | o lugar de onde o livro saiu | 60 x 22 | aparece quando ele sai |
| Mesa | tampo marrom-claro chapado, visto de frente | 450 x 14 | não |
| Régua | amarela, com tracinhos e sem números | 430 x 10 | desce uma vez, no fim |

As 4 cores comuns não podem se confundir com terracota nem com azul: sugiro verde-musgo, mostarda, vinho e creme, a provar nas duas folhas.

**De trás para a frente:** mesa, sombras, contornos, pilhas (o livro de baixo antes do de cima), livro que viaja, régua.

**Conta dos livros:** saem 2 da pilha de 6 e 3 da pilha de 7; entram 2 em cada pilha de 2 e 1 na de 3. Todas ficam com 4.

**Referências, objeto por objeto**
1. **A cena:** [PhET, Mean: Share and Balance, tela Distribute](https://phet.colorado.edu/sims/html/mean-share-and-balance/latest/mean-share-and-balance_all.html?screens=2) (aberto): pessoas com barras de chocolate na mesa e, em cima, um **caderno de argolas** com as mesmas barras, que se arrastam até igualar. O que tirei: dividir um objeto de verdade é a própria explicação da média.
2. **Pilha de livros:** [Pinterest, "pilha de livros desenho 2d colorido"](https://br.pinterest.com/search/pins/?q=pilha%20de%20livros%20desenho%202d%20colorido) (visto): entre as primeiras há uma pilha **de frente, só lombadas**, com contorno preto e cor chapada em tons claros. É a nossa peça. O que tirei: pontas arredondadas, uma etiqueta ou dois filetes por livro, e a cor muda a cada um. Lá as grossuras variam; aqui são todas iguais.
3. **Livro por dentro da forma:** [I Heart Crafty Things](https://iheartcraftythings.com/?p=45639) e [My Modern Met](https://mymodernmet.com/how-to-draw-a-book) (abertos): lombada levemente arredondada, com filetes nas duas pontas. O ângulo inclinado deles não serve: esconde a contagem.
4. **Régua:** o prompt `fis-d008.txt` já tem uma régua só com tracinhos, no estilo aprovado.
5. **Moeda, para comparar:** `referencias/estilo-2d-aprovado.jpg` tem pilhas de moedas já aprovadas. É a melhor reserva se o dono não gostar dos livros: nesse estilo a moeda é grossa e dá para contar.

O 21st não tem nada de objetos empilhados que sirva: só cartões de site.

## A frase da figura (só observações; quem decide é o guia)

- O PhET põe a frase **em cima**, numa faixa da largura toda e com letra grande; a mesa e os objetos vêm depois. Na nossa, ela ficava embaixo, longe do que se mexe, com o tamanho do texto comum.
- Do 21st, para chamar atenção sem sair do caderno: [Marker Text](https://21st.dev/@kokonutd/components/kokonut-marker-text) (marca-texto e círculo à mão na palavra importante) e [Handwritten Response](https://21st.dev/@crafterui/components/handwritten-response) (frase que se escreve à mão, com a palavra marcada).

## O que não serviu

- [GeoGebra, Filling the Vase](https://www.geogebra.org/m/krfqgvxd): a página só tem um texto e links para uma atividade do Desmos que foi aposentada. **Na ENTREGA de 30/12 eu a citei como referência do vaso sem ter aberto: retiro.**
- Graphing Stories: o site não abriu daqui.
- Bing, Openverse e Wikimedia: vieram vazios, fora do assunto ou bloqueados. O Pinterest abriu; o link é o da busca, e a ordem das imagens pode mudar.
- Nano Banana 2: não usei; nenhuma imagem é gerada antes do Aprovo do estilo.
- Não achei vídeo de professor que desenha no caderno nem página de livro didático brasileiro para estas três cenas.

## Como ficaram (30/12/2026)

Peças, pedidos e recortes: `pecas/carros/` e `pecas/media/`. Cenas: `folhas/figuras/M04.5-3.mjs` e `M14.1.mjs`. Prova: `app/src/testes/cena-carros-media.test.ts`.

- **Carros:** cada um na sua faixa, para se cruzarem e não baterem. As rodas giram o que o carro anda. Um relógio dá a volta a cada hora. A barra de 300 km fica embaixo da estrada e se pinta até o para-choque da frente de cada carro. O ponto de encontro não tem marco de km.
- **Média:** livros vistos com a capa, a lombada e as folhas (só a lombada parecia giz de cera). As pilhas começam na ordem da lista e se arrumam. A moda e a mediana trocam a cor da capa. Os livros mudam de pilha um a um, deixando o contorno, e uma régua pousa em cima das cinco pilhas iguais. O apoio é uma tábua, sem pés.

## Rodada 2: a sequência do mundo real (30/12/2026)

O dono, sobre o muro: "O que eu digo sobre realista é voce fazer os movimentos e seguir os movimentos/sequencia de cada dessnhos de acordo com o mundo real". O traço continua 2D. O que se move segue a vida, nesta ordem.

**Carros** (referência: [por que o carro abaixa a frente ao frear](https://www.theautopian.com/why-your-cars-nose-drops-when-you-brake-and-lifts-when-you-accelerate-and-why-it-matters/))

1. Os dois estão parados, cada um na sua cidade, com motorista.
2. Arrancam juntos, devagar: a traseira abaixa um pouco. A roda gira só o que o carro anda.
3. Ganham velocidade e a mantêm; o corpo volta ao nível.
4. Perto do fim da 1.ª hora, freiam: a luz de trás acende e a frente abaixa.
5. Param, e o corpo assenta. O relógio marca 1 h; o azul está no km 60, o laranja a 90 km da cidade dele.
6. Arrancam de novo e fazem a 2.ª hora do mesmo jeito.
7. Freiam e param frente a frente, cada um na sua pista: km 120, 2 h.

O relógio e a barra andam junto com os carros: em todo quadro a posição é a da conta (60 e 90 km por hora).

**Média** (referência: a [livraria que mudou de endereço com uma corrente humana](https://www.npr.org/2018/10/30/662134671/how-do-you-move-a-bookstore-with-a-human-chain-book-by-book), livro por livro, de mão em mão)

1. Cinco amigos atrás do balcão, cada um com a sua pilha: 7, 2, 6, 2 e 3.
2. Cada um pega a própria pilha com as duas mãos e anda até o lugar dele, do menor ao maior.
3. Os dois que têm 2 livros levantam a mão (moda). Depois, o do meio levanta a mão (mediana).
4. Quem tem mais pega o livro de cima com as duas mãos.
5. Vira para o vizinho e entrega na mão dele. Se o livro é para alguém mais longe, o vizinho passa adiante, de mão em mão.
6. Quem precisa põe o livro em cima da própria pilha; o livro assenta.
7. Um livro de cada vez, cinco vezes, até todos terem 4.
8. O amigo do meio tira a régua de trás do balcão, com as duas mãos, e a deita em cima das cinco pilhas.

**Prova de quem só viu o vídeo (30/12/2026):** dois agentes, sem ler nada, descreveram as cenas; as duas sequências bateram com as listas acima. O que eles estranharam e foi corrigido: a inclinação do carro não se notava (agora 2° na arrancada e 3,4° na freada); a seta de "Uma hora" cruzava o "km/h" (agora aponta o relógio); na caminhada ninguém segurava a pilha (agora as mãos a seguram e há passo); a régua atravessava os corpos (agora sobe entre a amiga e a pilha); cotovelos na frente do rosto e do vizinho (agora caem para baixo); "Todos juntos" estava longe da soma (agora ao lado).

**Medidas que o teste confere** (`app/src/testes/cena-carros-media.test.ts`): a velocidade do carro nunca volta para trás; a roda rola sem escorregar; a posição é a da conta; todo livro no ar tem mão encostada; cada pilha anda com o dono; há sempre 20 livros.

## Rodada 3: a equação ensina, e as letras diminuem (30/12/2026)

O dono, sobre a cena irmã: "Eu quero que ensine a equeacao e a resolucao" e "ERRO de TAMANHOS DE TEXTOS MUITO GRANDES E IGUAIS [...] nao precisa serGRANDE". O guia é DESENHO-DE-VERDADE.md, "Rodada 3".

**Carros:** depois do encontro, a equação do Exemplo é montada com os números do desenho e resolvida, com os iguais das duas primeiras linhas um embaixo do outro: 60t + 90t = 300; 150t = 300. Ao lado, na mesma linha: t = 300 sobre 150 = 2 horas. Fica na tela até o fim, junto com 60 · 2 = 120 km e 90 · 2 = 180 km.

**Média:** a conta fica até o fim, numa linha só: 2 + 2 + 3 + 6 + 7 = 20; média = 20 sobre 5 = 4 livros.

**O que importa é maior** (o dono, 30/12, 19h38: "organizar e entender quais infrmacoes tem prioridade deixando as com uma fonte maior que as outras"):

- Carros: 1.º "2 horas"; 2.º a equação; 3.º o desenho; por último os rótulos e a frase.
- Média: 1.º "4 livros"; 2.º a soma e a divisão por 5; 3.º o desenho; por último os rótulos e a frase.

Em 1440 × 900 (peças em `figuras/escala.mjs`): resultado 46 (carros) e 52 (média); conta 28; nota 18 e 21; nomes e números do desenho 14. A entrelinha da nota (0,82) não mudou. Na prova do borrão, "2 horas" e "4 livros" são o texto da figura que ainda se lê.

## Média: como ficou (30/12/2026, Aprovo do dono às 21h59)

Peças, pedidos e recortes: `pecas/media/` (o recorte é o dos carros, que ainda não está neste ramo). Cena: `folhas/figuras/M14.1.mjs`, com os tamanhos de letra de `escala.mjs`. Prova: `app/src/testes/cena-media.test.ts`. Os carros continuam em outra rodada (o dono pediu o camaleão explicando).

A sequência, na ordem da vida (referência: a [livraria que mudou de endereço com uma corrente humana](https://www.npr.org/2018/10/30/662134671/how-do-you-move-a-bookstore-with-a-human-chain-book-by-book)): cinco amigos atrás do balcão com 7, 2, 6, 2 e 3 livros; cada um leva a própria pilha para o lugar dela, do menor ao maior; os dois com 2 livros levantam a mão (moda), depois o do meio (mediana); quem tem mais entrega livro por livro, de mão em mão, até todos terem 4; uma régua pousa em cima das cinco pilhas.

A conta fica até o fim numa linha só: 2 + 2 + 3 + 6 + 7 = 20; média = 20 sobre 5 = 4 livros. O maior da figura é "4 livros"; depois a conta; depois o desenho; por último os rótulos e a frase.

Antes de ir ao ar (30/12, revisor à parte): a seta de "Some todos" só entra com o 20, que é o que ela mostra; o fio claro saiu da gola e do alto do balcão (`pecas/media/sem-fio.py`), onde riscava o pescoço e as mãos; "amigos" não encosta mais na caixinha do 5; no tema escuro os braços têm o mesmo fio claro das outras peças.
