#!/usr/bin/env python3
"""amostra.py SUB -> geo-SUB-aud.json e .cegas.json: cerca de 1 em cada 6 questões do conteúdo (3 a 8), com a resolução de AGORA"""
import json,sys,os,glob,re,hashlib,subprocess
os.chdir('/home/user/Aprendice');T='docs/revisao-site/super-revisao/trabalho/';sub=sys.argv[1]
q=[]
for f in sorted(glob.glob(T+f'geo-{sub}-*.json')):
  if re.fullmatch(rf'geo-{re.escape(sub)}-\d+\.json',os.path.basename(f)): q+=json.load(open(f))
q.sort(key=lambda x:hashlib.md5(x['id'].encode()).hexdigest()); n=max(3,min(8,round(len(q)/6))); a=q[:n]
for x in a:
  r=json.load(open(x['fonte']))[x.get('fonte_id') or x['id']]; r=r.get('resolucao',r)
  x['resolucao_no_site']={k:r[k] for k in('antes','pista','passos','resposta','checagem','erradas','armadilha','alerta','essencial') if k in r}
L=f'geo-{sub}-aud'; json.dump(a,open(T+L+'.json','w'),ensure_ascii=False,indent=1)
subprocess.run(['python3',os.path.join(os.path.dirname(os.path.abspath(__file__)),'cegas.py'),L],check=True); print(L,n,'questões',[x['id'] for x in a])
