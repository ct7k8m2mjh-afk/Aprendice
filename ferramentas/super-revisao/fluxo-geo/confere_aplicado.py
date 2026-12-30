# confere_aplicado.py PREFIXO... : todo valor final de cada lote está no arquivo-fonte (última correção de cada campo vence)
import json,glob,os,sys,re
T='docs/revisao-site/super-revisao/trabalho/'
ult={}
for f in sorted(glob.glob(T+'geo-G*.final.json'),key=os.path.getmtime):
  n=os.path.basename(f)
  if not any(n.startswith('geo-'+p) for p in sys.argv[1:]): continue
  for c in json.load(open(f)):
    k=(c['id'],c['campo'])
    for o in [o for o in ult if o[0]==k[0] and (o[1].startswith(k[1]+'.') or k[1].startswith(o[1]+'.'))]: del ult[o]
    ult[k]=(c,n)
ruim=0
for (i,campo),(c,n) in ult.items():
  r=json.load(open(c['fonte']))[c.get('fonte_id') or i]; r=r.get('resolucao',r)
  try:
    for p in campo.split('.'): r=r[int(p)] if isinstance(r,list) else r.get(p)
  except Exception as e: r='?'+str(e)
  if r!=c.get('novo') and not c.get('apagar'):
    ruim+=1; print(n,i,campo,'|',str(c.get('novo'))[:80],'|',str(r)[:80]) if ruim<12 else 0
print('campos',len(ult),'diferentes',ruim)
