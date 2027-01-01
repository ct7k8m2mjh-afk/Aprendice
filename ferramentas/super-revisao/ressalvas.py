"""Procura, em todas as questões publicadas, citação que corta a ressalva do autor ("possivelmente", "talvez", "supostamente"...).
Uso: python3 ferramentas/super-revisao/ressalvas.py   (cada achado é só suspeita: ler antes de mudar)"""
import json,glob,re,os,collections
R=re.compile(r'\b(possivelmente|talvez|provavelmente|supostamente|aparentemente|teoricamente|quase|não)\W+(?:\w+\W+){0,2}$',re.I)
RR=re.compile(r'possivelmente|talvez|provavelmente|supostamente|aparentemente|hipotetic|teoricamente|parece|pode|suposto|suposta|possível|provável',re.I)
def n(s): return re.sub(r'\s+',' ',re.sub(r'[~*]','',s).replace('-\n','')).strip()
N=0;C=collections.Counter();out=[]
def txts(o):
    if isinstance(o,str): yield o
    elif isinstance(o,dict):
        for v in o.values(): yield from txts(v)
    elif isinstance(o,list):
        for v in o: yield from txts(v)
for m in 'bio qui mat por fis geo his fs ing'.split():
    b={q['id']:q for q in json.load(open(f'app/public/conteudo/{m}/banco.json'))}
    T={}
    for f in glob.glob(f'app/public/conteudo/{m}/txt/*.json'): T.update(json.load(open(f)))
    for f in glob.glob(f'app/public/conteudo/{m}/res/*.json'):
        d=json.load(open(f))
        for i,r in d.items():
            q=b.get(i)
            if not q or q.get('pendente') or q.get('retirada'): continue
            t=n(' '.join(txts(T.get(i)))+' '+(q.get('enun') or '')); N+=1
            if not t: continue
            for c in ('passos','resposta','armadilha','erradas','essencial'):
                for x in txts(r.get(c)):
                    for cit in re.findall(r'[“"]([^“”"]{25,})[”"]',x):
                        p=t.find(n(cit)[:60])
                        if p<0: continue
                        g=re.search(r'\b(possivelmente|talvez|provavelmente|supostamente|aparentemente)\W+(?:[\w]+\W+){0,3}$',t[max(0,p-60):p],re.I)
                        if g and not RR.search(x): out.append((m,i,c,t[max(0,p-50):p+60],x[:160])); C[m]+=1
print(N,C)
for o in out: print(*o,sep=' | ')
