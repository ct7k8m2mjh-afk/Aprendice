#!/bin/bash
# fecha_motivo.sh K... : junta a conferência, aplica e envia a parte K das explicações rasas
cd /home/user/Aprendice; T=docs/revisao-site/super-revisao/trabalho
for K in "$@"; do
 [ -f $T/fs-motivo$K.aplicado ] && { echo "$K ja aplicado"; continue; }
 python3 - $K <<'P'
import json,sys
T='docs/revisao-site/super-revisao/trabalho/fs-motivo'+sys.argv[1]
C=json.load(open(T+'.correcoes.json')); k={(x['id'],x['campo']):x for x in json.load(open(T+'.conferencia2.json')) if not x.get('ok',True)}
q={x['id']:x for x in json.load(open(T+'.json'))}
o=[]
for c in C:
    x=k.pop((c['id'],c['campo']),None)
    if x:
        if not x.get('como_deve_ficar'): continue
        c['novo']=x['como_deve_ficar']
    o.append(c)
for (i,campo),x in k.items(): print('FORA DA LISTA (não aplicado):',i,campo,x.get('problema','')[:200])
json.dump(o,open(T+'.final.json','w'),ensure_ascii=False,indent=1)
with open('docs/revisao-site/super-revisao/fs-achados.jsonl','a') as h:
    for c in o: h.write(json.dumps({'id':c['id'],'sub':(q[c['id']]['conteudo'] or '')[:5].strip(),'papel':'motivo','campo':c['campo'],'problema':c.get('motivo','explicação sem o motivo'),'correcao':c['novo'],'status':'corrigido'},ensure_ascii=False)+'\n')
P
 python3 ferramentas/resolucoes/sr3.py aplica $T/fs-motivo$K.final.json | tail -1 && touch $T/fs-motivo$K.aplicado
done
bash ferramentas/super-revisao/fluxo-fs/fecha.sh "SR-9 fs: 'Por que eu errei' passa a dizer o motivo (parte $*)" | tail -2
