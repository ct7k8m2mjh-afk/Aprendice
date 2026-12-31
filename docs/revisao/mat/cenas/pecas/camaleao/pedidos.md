# Pedidos ao gerador de imagem (camaleão, 30/12/2026)

Higgsfield, modelo `nano_banana_2`, 2k, 2 créditos. Primeira referência: o mascote oficial (`docs/mascote/imagens/adulto-chao.png` e
`adulto-corpo.png`, lado a lado), para a identidade; segunda, só de estilo: a folha `estilo-2d-aprovado.jpg`.

1. **`bruto-camaleao`** (4:3): The FIRST image shows a character: an adult veiled chameleon. Redraw THIS SAME character as a simple flat 2D cartoon in the drawing style of the SECOND image: thin dark brown outline, flat solid colors, one darker flat shade and one light highlight per shape. Smooth skin, no scales, very few details, readable at a tiny size. Keep his identity: very tall pointed casque with one lime yellow stripe, big round turret eye with amber iris and NO white, green body with five darker vertical bands, exactly three small cream spots in a row, simple rounded crest bumps, short pincer feet. Pose: exact side view, facing RIGHT, mouth CLOSED with a slight smile, standing on a horizontal branch that is NOT drawn, four feet gripping at the same height; the tail hangs BELOW the feet and ends in one clean spiral. (Fundo e fim iguais aos do vaso.)

Gasto: 1 imagem, 2 créditos. O resto é do programa: `camaleao.py` listra a cauda, separa cauda, corpo, pés, cabeça e mandíbula, completa o
pescoço que fica escondido, engrossa o contorno e faz o fio claro do tema escuro. Olho, pálpebra, língua e galho são riscados por
`figuras/camaleao.mjs`. Ele também tira as abas dos lados da caixa (a língua passa por ali) e separa a borda da frente da bandeja.

## O corpo que anda (Rodada 6, 30/12/2026)

2. **`bruto-sem-pernas`**: edição do `bruto-camaleao`, no mesmo modelo: o mesmo bicho, no mesmo lugar e no mesmo traço, só sem as quatro
   pernas. Gasto: 1 imagem, 2 créditos.

`camaleao-anda.py` tira a linha que sobrou na barriga e solta cauda, corpo, cabeça e mandíbula em três peles: verde (os dois juntos), azul (o
carro azul) e laranja (o carro laranja). As pernas são riscadas por `figuras/camaleao.mjs`, com quadril e joelho: o pé que pisou não
escorrega. A língua (`linguaPor`) faz curva para passar pelos vãos entre os números.

## O rosto aprovado, em 2D (rodada "pode melhorar", 31/12/2026): ESTUDO, ainda fora da cena

Referências: o retrato aprovado pelo dono (`docs/mascote/imagens/adulto-retrato.png`, ramo `claude/compassionate-galileo-r6foxn`) para o rosto, e
`bruto-camaleao` para o traço. Modelo `nano_banana_2`, 2k, 2 pedidos (previsto: 2 créditos cada um).

3. Folha com três cabeças (explicando, pensando, comemorando): olho raiado, crista de contas, listra lima no capacete e na bochecha, lábios
   marcados, sem dentes e sem branco no olho. Descartada: o "pensando" saiu com branco no olho e pálpebra caída (lembrava o sapo Pepe).
4. **`bruto-rosto`**: correção da folha 3. "Pensando" com a íris para cima e meio sorriso; "comemorando" com o olho fechado em arco.

`rosto.py` tira as marcas que pareciam a letra E e põe escamas redondas (`rosto-limpo.webp`). `rosto-prova.webp`: a cabeça de hoje (1ª de cada
fila) e as três novas, com 60 e 100 px de altura, no claro e no escuro. Falta para a cena: contorno mais grosso, íris um pouco maior, separar
mandíbula, olho e pálpebra, e as peles azul e laranja.

## O camaleão inteiro da Rodada 7 (31/12/2026): vai para a cena

Modelo `nano_banana_2`, 2k. 5 pedidos (previsto: 2 créditos cada um), a partir da folha das três cabeças, do `bruto-camaleao` e do retrato.

5. **`bruto-novo`**: corpo inteiro para ser lido a 126 px, cabeça de três quartos e corpo de lado. Os espinhos do queixo lembravam dentes e as escamas, ovos.
6. **`bruto-novo-sem-pernas`**: edição do 5, sem pernas, com papo de bolinhas e olho vazio.
7. **`bruto-novo-boca-meia`, `-aberta`, `-festa`**: três edições do 6, só a boca. A cabeça caiu no mesmo lugar nas quatro.

`novo.py` transforma cada folha em cores chapadas, estica o capacete, põe as duas faixas escuras, 8 contas e as escamas, completa pescoço e
barriga, engrossa o contorno de fora e pinta as três peles (`n-*`). Olho, sobrancelha, pernas e língua: `folhas/figuras/bicho.mjs`.
`folha-novo.webp`: as 5 expressões e as cores, ao lado do retrato, no claro e no escuro.

## A cabeça de frente (31/12/2026): para ele falar olhando para o aluno

Modelo `nano_banana_2`, 2 pedidos, 4 créditos, a partir do `bruto-novo`.

8. Cabeça virada para quem olha, com o mesmo corpo. Descartada: saiu com dois capacetes e com a boca desenhada.
9. **`bruto-novo-frente`**: correção da 8, um capacete só, sem boca, para o programa riscar as formas da fala.

`novo.py` (`frente()`) recorta, estica o queixo e o capacete e separa o queixo (`n-frente-*`, `n-queixo-*`). A boca, em 10 formas, é riscada em
`bicho.mjs`; qual forma e quando, em `conversa.mjs`.
