#!/bin/bash
# guarda as fontes da rodada 33 no repositório (ramo claude/brave-lovelace-ri1go2)
set -e
A=/tmp/claude-0/s/103782816177/scratchpad/aaron/r33
I=/home/user/Aprendice/docs/coordenacao-design/propostas/inicio-profissional/fonte-rodada-33
mkdir -p "$I"
for f in r33.py cam.css r33.css r33.js quadro33.py indice33.py mini.py m1.cjs t1.cjs i1.cjs f1.cjs; do cp "$A/$f" "$I/$f"; done
ls "$I" | wc -l
