# pacotes de ~50 com duas dicas ruins conhecidas no meio (controle em conf/controle.json)
import json,random
J=lambda f:json.load(open(f));JL=lambda f:[json.loads(l) for l in open(f)]
random.seed(11);front={'P7049cc4f','P61eca39d','P7b10483f','P56cbfcdb','Peb02dca2'}
V=J('conf/mix-vq9.json');X=JL('conf/mix-vq9.jsonl');C={}
for m,fs,n in(('por',['por-vr2'],5),('fs',['fs-vr1','fs-vr2'],7)):
    L=[{k:v for k,v in x.items()} for f in fs for x in JL(f'conf/{f}.jsonl')]
    R=[{k:v for k,v in x.items() if k!='materia'} for x in X if x['materia']==m and V[x['id']]['voto']=='muda' and x['id'] not in front];random.shuffle(R)
    for j in range(n):
        b=L[j*len(L)//n:(j+1)*len(L)//n];c=R[2*j:2*j+2];assert len(c)==2
        for y,p in zip(c,(random.randint(8,22),random.randint(28,len(b)-6))):
            assert set(y)==set(b[0]),(set(y)^set(b[0]));b.insert(p,y)
        nome=f'{m}-w{j+1}';C[nome]=[y['id'] for y in c];open(f'conf/{nome}.jsonl','w').write('\n'.join(json.dumps(x,ensure_ascii=False) for x in b)+'\n');print(nome,len(b))
json.dump(C,open('controle-w.json','w'))
