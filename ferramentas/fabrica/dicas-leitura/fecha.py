# fecha.py <matéria>: junta leituras e votos em final/<m>-novas.json e final/<m>-lidas.json
import json,glob,sys,os,collections,difflib
m=sys.argv[1];os.makedirs('final',exist_ok=True);P={};N={};V=collections.Counter();visto=set();modo=collections.Counter()
for f in sorted(glob.glob(f'{m}/*.jsonl')):
    for l in open(f): x=json.loads(l);P[x['id']]=x
LID=set()
for f in sorted(glob.glob(f'saida/{m}-*.json')+glob.glob(f'saida/{m}s-*.json')):
    b=os.path.basename(f)[:-5];LID|={json.loads(l)['id'] for l in open(f"{b.split('-')[0]}/{b}.jsonl")}
    for i,x in json.load(open(f)).items(): N[i]=x['dica'];modo[x.get('modo')]+=1
ex=[]
for f in sorted(glob.glob(f'conf/{m}-c*.jsonl'),key=lambda f:int(f.split('-c')[1][:-6])):
    C=json.load(open(f[:-1]))
    for l in open(f):
        x=json.loads(l);i=x['id'];v=C[i];k=('com' if 'nova' in x else 'sem',v['voto']);V[k]+=1;visto.add(i)
        if v['voto']=='muda':N[i]=v['dica']
        elif v['voto']=='volta':N.pop(i,None)
F=collections.Counter()
for f in sorted(glob.glob(f'conf/{m}-v*.json')):
    for i,v in json.load(open(f)).items():
        F[v.get('tipo') or v['voto']]+=1
        if v['voto']=='muda':N[i]=v['dica'];visto.add(i)
print('verdade',dict(F))
falta=[i for i in N if i not in visto]
g=collections.defaultdict(list)
for i,x in P.items(): g[x['dica']].append(i)
ig=0
for d,ids in g.items():
    if len(ids)<2: continue
    nv=[N[i] for i in ids if i in N]
    if not nv: continue
    b=next(i for i in ids if i in N);esc=collections.Counter(nv).most_common(1)[0][0]
    for i in ids:
        if N.get(i)!=esc and difflib.SequenceMatcher(None,P[i]['pergunta'],P[b]['pergunta'],autojunk=False).ratio()>.75: N[i]=esc;ig+=1
json.dump(N,open(f'final/{m}-novas.json','w'),ensure_ascii=False,indent=0);json.dump(sorted(LID),open(f'final/{m}-lidas.json','w'))
print(m,'lidas',len(LID),'de',len(P),'novas',len(N),'votos',dict(V),'sem conferente',falta[:5],len(falta),'igualadas às cópias',ig,'longas',sum(len(d)>160 for d in N.values()));print(modo)
