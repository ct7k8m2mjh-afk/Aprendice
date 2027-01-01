# Camaleão 3D do tutorial: de onde veio e como refazer

Proposta do Aaron (15/12/2026). Nada disto está no site; depende do Sim do Josué.

## Arquivos
- `../cam3d.js` — o motor já montado (three.js 0.170 + este código), usado por `index.html` e `boneco.html`.
- `../camaleao-modelo.js` — o modelo 3D (malha, esqueleto e texturas, formato GLB) guardado como texto dentro de um arquivo JS, para a página funcionar sem servidor.
- `cam3d.src.js` — fonte do motor: esqueleto, andar com os pés plantados, meia-volta, pulo, olhos de torre, expressões, cauda, sombra e o desenho da pele (escamas, olho, pálpebra, troca de cor).
- `cam3d-procedural.src.js` — a versão anterior, com o boneco feito só por código (guardada como registro).
- `modelo/` — os programas do Blender que montaram o esqueleto (`rig.py`, `solda.py`) e conferiram o resultado, e os textos usados para gerar as vistas do mascote (`vista-*.txt`).

## Como o modelo foi feito
1. Cinco vistas do mascote (lado, frente, costas, três quartos, outro lado) geradas no Nano Banana 2, tendo como referência as imagens oficiais de `docs/mascote/` (ramo `claude/compassionate-galileo-r6foxn`).
2. As vistas viraram malha com textura no Higgsfield (Hyper3D Rodin Gen-2.5; o Hunyuan3D também foi testado). Gasto: 35,5 créditos.
3. No Blender 5.3: esqueleto de 35 ossos (coluna, pescoço, cabeça, queixo, dois olhos, quatro patas com três ossos cada, cauda de 14 ossos), pesos automáticos, exportado em GLB com texturas WebP.

## Como montar o motor de novo
```
npm install            # three e esbuild (package.json desta pasta)
npx esbuild cam3d.src.js --bundle --minify --format=iife --outfile=../cam3d.js
```

## O que ainda difere do desenho do mascote
Só mudando a malha: pés em pinça (o modelo tem dedos abertos), canto da boca que sobe em sorriso, espinhos maiores na crista das costas e no papo, contas grossas no rebordo do capacete.
