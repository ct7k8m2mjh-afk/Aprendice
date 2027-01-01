#!/bin/bash
# passo.sh R "mensagem" [t ids...] : aplica com trava e marca como aplicado; repetir não refaz
S=$(dirname $0); T=/home/user/Aprendice/docs/revisao-site/super-revisao/trabalho; R=$1
( flock -w 900 9 || { echo "TRAVA: tempo esgotado"; exit 5; }
  if [ -f $T/$R.aplicado ]; then echo "JA APLICADO"; exit 0; fi
  bash $S/aplica.sh "$@" && touch $T/$R.aplicado
) 9>$S/.trava
