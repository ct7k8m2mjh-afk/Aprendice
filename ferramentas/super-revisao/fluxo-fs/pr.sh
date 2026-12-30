#!/bin/bash
# pr.sh PAPEL "LOTES" [TT] [IDS] -> imprime o prompt do papel (professor leigo prof2 corretor auditor conf2 corrleigo confleigo)
D=$(dirname $0); P=$1; L=$2; TT=${3:-1}; IDS=$4
python3 - "$D" "$P" "$L" "$TT" "$IDS" <<'PY'
import sys
d,p,l,tt,ids=sys.argv[1:]
t=open(f'{d}/p_{p}.txt').read().replace('COMUM',open(f'{d}/comum.txt').read().strip())
t=t.replace('LOTES',l).replace('LOTE',l).replace('TT',tt).replace('IDS',ids)
print(t)
PY
