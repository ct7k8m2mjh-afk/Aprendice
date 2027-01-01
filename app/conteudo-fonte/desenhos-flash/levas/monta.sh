#!/bin/bash
# Refaz os 31 desenhos das levas 3 a 7 a partir das imagens geradas (01/01/2027).
# uso: bash monta.sh <pasta com <id>.png, os originais do Higgsfield, pelo número que está em cada .txt> ; sai em <pasta>/pronto/<id>.webp
# Cada conserto é um programa; recorta.py tira o fundo; ../vinte/termina.py dá a folga, a altura de 420 px e o WebP.
set -e; A=$(cd "$(dirname "$0")" && pwd); cd "$1"; export PYTHONPATH=$A; mkdir -p pronto
python3 $A/borda.py por-d082.png por-d082-c.png 16 90
for p in bordado vespa maedaporta jornal coque pontinhos disco cozinha chama escritor virus morro lapis placas trilho trena rua fibra cadeira pintas chuva; do echo $p; done | xargs -P 6 -I{} python3 $A/{}.py
python3 $A/ovos.py; mv por-d082-d.png por-d082-c.png
ids="por-d085 por-d078 qui-d069 por-d082 por-d083 bio-d071 por-d075 qui-d073 por-d072 por-d073 bio-d069 mat-d072 bio-d072 mat-d071 por-d074 por-d080 qui-d067 mat-d074 qui-d074 mat-d068 mat-d069 fis-d077 geo-d073 por-d076 qui-d075 his-d076 bio-d068 bio-d066 geo-d072 por-d079 his-d077"
um(){ f=$1.png; [ -f $1-c.png ] && f=$1-c.png; m=; case $1 in por-d078|his-d076|his-d077|fis-d077|qui-d075) m=inteiro;; esac; python3 $A/recorta.py $1 $f $m; }; export -f um; export A
echo $ids | tr ' ' '\n' | xargs -P 6 -I{} bash -c 'um {}'
python3 $A/../vinte/termina.py $(for i in $ids; do echo $i $i-limpo.webp; done)
