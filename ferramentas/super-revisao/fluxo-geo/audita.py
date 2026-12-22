#!/usr/bin/env python3
"""audita.py LOTE -> LOTEaud.json e .cegas.json: todas as questões do lote com a resolução de AGORA"""
import json,sys,os,subprocess
os.chdir('/home/user/Aprendice');T='docs/revisao-site/super-revisao/trabalho/';L=sys.argv[1];SU=sys.argv[2] if len(sys.argv)>2 else 'aud'
a=json.load(open(T+L+'.json'))
for x in a:
  r=json.load(open(x['fonte']))[x.get('fonte_id') or x['id']]; r=r.get('resolucao',r)
  x['resolucao_no_site']={k:r[k] for k in('antes','pista','passos','resposta','checagem','erradas','armadilha','alerta','essencial') if k in r}
json.dump(a,open(T+L+SU+'.json','w'),ensure_ascii=False,indent=1)
subprocess.run(['python3',os.path.join(os.path.dirname(os.path.abspath(__file__)),'cegas.py'),L+SU],check=True); print(L+SU,len(a),'questões')
