import json,glob,sys,re
T='docs/revisao-site/super-revisao/trabalho/'
for sub in sys.argv[1:]:
  for f in sorted(glob.glob(T+f'geo-{sub}*-[0-9].json')):
    b=json.load(open(f)); L=f[len(T):-5]
    its=b if isinstance(b,list) else list(b.values())
    ps=[json.load(open(T+L+s)) if glob.glob(T+L+s) else {} for s in('.professor.json','.professor2.json')]
    for q in its:
      i=q['id']; g=q.get('gabarito_oficial')
      ls=[(p[i].get('minha_letra') or p[i].get('letra'),p[i].get('certeza')) for p in ps if i in p]
      if any(l and str(l)[0]!=str(g)[0] for l,_ in ls): print(L,i,'gab',g,ls)
