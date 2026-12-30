# disc.py id... : prova, letra e alerta (para a lista de gabaritos discutíveis) ; --grava acrescenta à lista do geo.md
import json,glob,sys
T='docs/revisao-site/super-revisao/trabalho/'; I=[a for a in sys.argv[1:] if a!='--grava']; o=[]
for f in glob.glob(T+'geo-G*-[0-9].json'):
  for q in json.load(open(f)):
    if q['id'] in I:
      r=json.load(open(q['fonte']))[q.get('fonte_id') or q['id']]; r=r.get('resolucao',r)
      print(q['id'],q['prova'],q['gabarito_oficial'],'|',str(r.get('alerta'))[:500]); o.append(f"{q['id']} ({q['prova'].replace(' · questão',' q')}, {q['gabarito_oficial']})")
if '--grava' in sys.argv:
  p='docs/revisao-site/super-revisao/geo.md'; L=open(p).read().split('\n')
  k=next(i for i,l in enumerate(L) if l.startswith('- Discutíveis')); L[k]=L[k].rstrip('.')+', '+', '.join(o)+'.'
  open(p,'w').write('\n'.join(L))
