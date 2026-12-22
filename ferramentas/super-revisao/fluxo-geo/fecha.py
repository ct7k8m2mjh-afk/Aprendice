# uso: fecha.py SUB "gabarito" "extra leigo" "CONTINUAR DE"
import json,glob,collections,re,sys
T='docs/revisao-site/super-revisao/trabalho/'
sub,gab,extra,cont=sys.argv[1:5]
c=collections.Counter()
for f in glob.glob(T+f'geo-{sub}-[0-9].professor*.json'):
  for q in json.load(open(f)).values():
    for a in q.get('problemas',[]): c[a.get('gravidade')]+=1
ok1=tot=0
lotes=glob.glob(T+f'geo-{sub}-[0-9].json')
for f in glob.glob(T+f'geo-{sub}-[0-9].leigo1.json'):
  for x in json.load(open(f)): tot+=1; ok1+= not x['falhou']
nq=sum(len(json.load(open(f))) for f in lotes)
assert nq==tot,(nq,tot)
nc=sum(len(json.load(open(f))) for f in glob.glob(T+f'geo-{sub}-*.final.json'))
p='docs/revisao-site/super-revisao/geo.md'; s=open(p).read()
assert f'| {sub} |' not in s
row=f"| {sub} | {nq} | {len(lotes)} | {nc} | {c['erro']}/{c['falta']}/{c['confuso']} | {gab} | {ok1} / {tot-ok1}{extra} |"
k=[m.end() for m in re.finditer(r'(?m)^\| G\d\d\.\d \|.*$',s)][-1]
s=s[:k]+'\n'+row+s[k:]
s=re.sub(r'CONTINUAR DE:.*',lambda m:'CONTINUAR DE: '+cont,s)
open(p,'w').write(s); print(row)
