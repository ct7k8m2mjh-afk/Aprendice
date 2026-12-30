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
carro azul) e laranja (o carro laranja). As pernas são riscadas por `figuras/camaleao-anda.mjs`, com quadril e joelho: o pé que pisou não
escorrega. A língua (`linguaPor`) faz curva para passar pelos vãos entre os números.
