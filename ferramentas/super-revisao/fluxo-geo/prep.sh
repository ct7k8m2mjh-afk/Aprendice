#!/bin/bash
# uso: prep.sh SUB K  -> monta lote, leigo1 e programa.json
set -e
cd /home/user/Aprendice
S=$1; K=$2; N=${3:-15}; L=geo-$S-$K; T=docs/revisao-site/super-revisao/trabalho
[ -f $T/geo-$S.checa.json ] || python3 ferramentas/super-revisao/checa.py geo $S $T/geo-$S.checa.json >/dev/null
[ -f $T/$L.json ] || python3 ferramentas/resolucoes/sr3.py lote geo $S $K $N
python3 ferramentas/resolucoes/leigo.py prepara $L 1
python3 - $L <<'PY'
import json,sys
T='docs/revisao-site/super-revisao/trabalho/'
L=sys.argv[1]; S=L.split('-')[1]
c=json.load(open(T+f'geo-{S}.checa.json'))
ids=[e['id'] for e in json.load(open(T+L+'.json'))]
out={i:c[i]['avisos'] for i in ids if c.get(i,{}).get('avisos')}
json.dump(out,open(T+L+'.programa.json','w'),ensure_ascii=False,indent=1)
print(L,len(ids),'questões; avisos do programa em',len(out))
PY
