#!/usr/bin/env python3
"""estado.py PREFIXO...  -> lista JSON dos lotes não fechados, com o que já está pronto (para retomar)"""
import json,sys,os,glob,re,subprocess
os.chdir('/home/user/Aprendice');T='docs/revisao-site/super-revisao/trabalho/'
V=os.path.join(os.path.dirname(os.path.abspath(__file__)),'valida.py')
v=lambda *a: json.loads(subprocess.run(['python3',V,*a],capture_output=True,text=True).stdout or '{"ok":false}')
ex=lambda p: os.path.exists(T+p)
out=[]
for f in sorted(glob.glob(T+'geo-G*.json')):
  m=re.fullmatch(r'(geo-(G\d\d\.\d)-\d+)\.json',os.path.basename(f))
  if not m or not any(m.group(2).startswith(p) for p in sys.argv[1:]): continue
  L=m.group(1); e={'lote':L,'sub':m.group(2),'n':len(json.load(open(f)))}
  p=v('prof',L); e['prof']=p if p['ok'] else None
  l=v('leigo',L,'1') if ex(L+'.leigo1.json') else {'ok':False}; e['leigo']=l if l['ok'] else None
  if p['ok'] and p['risco']: q=v('prof2',L,*p['risco']); e['prof2']=q['ok']
  else: e['prof2']=bool(p['ok'])
  e['aplicado']=ex(L+'.aplicado') or (ex(L+'.final.json') and ex(L+'.leigo2-questoes.json'))
  e['corr']=e['aplicado'] or (ex(L+'.correcoes.json') and v('corr',L)['ok'])
  e['conf']=e['aplicado'] or (e['corr'] and ex(L+'.conferencia.json') and v('conf',L)['ok'])
  # rodadas do aluno
  e['t']=1;e['faltam']=(e['leigo'] or {}).get('falharam',[]) if e['leigo'] else None
  for t in range(2,6):
    if ex(f'{L}.leigo{t}.json'):
      r=v('leigo',L,str(t))
      if r['ok']: e['t']=t;e['faltam']=r['falharam']
  A=L+'aud.correcoes.json'; e['auditado']=ex(L+'aud.aplicado') or (ex(A) and json.load(open(T+A))==[] )
  if e['aplicado'] and e['faltam']==[] and e['auditado']: continue
  out.append(e)
print(json.dumps(out,ensure_ascii=False))
