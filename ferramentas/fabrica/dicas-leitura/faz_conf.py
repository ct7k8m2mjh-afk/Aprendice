# faz_conf.py <nome> <pacote> [...]: questões com dica nova + 15 por pacote das que passaram, misturadas
import json,random,sys
nome,pk=sys.argv[1],sys.argv[2:];random.seed(nome);L=[]
for n in pk:
    P=[json.loads(l) for l in open(f'{n.split("-")[0]}/{n}.jsonl')];S=json.load(open(f'saida/{n}.json'))
    for p in P:
        if p['id'] in S:L.append({**{k:v for k,v in p.items() if k!='dica'},'antiga':p['dica'],'nova':S[p['id']]['dica']})
    for p in (lambda R:random.sample(R,min(int(__import__("os").environ.get("TODAS","15")),len(R))))([p for p in P if p['id'] not in S]):L.append({**{k:v for k,v in p.items() if k!='dica'},'antiga':p['dica']})
import pal
for x in L:
    w=pal.so(pk[0].split('-')[0].replace('fiss','fis').replace('quis','qui').replace('mats','mat'),x['id'],x.get('nova') or x['antiga'])
    if w:x['palavras_so_da_certa']=w
EX=set(__import__('os').environ.get('EXTRA','').split())
if EX:
    ja={x['id'] for x in L}
    for n in pk:
        for l in open(f'{n.split("-")[0]}/{n}.jsonl'):
            p=json.loads(l)
            if p['id'] in EX-ja:L.append({**{k:v for k,v in p.items() if k!='dica'},'antiga':p['dica']})
random.shuffle(L);open(f'conf/{nome}.jsonl','w').write('\n'.join(json.dumps(x,ensure_ascii=False) for x in L)+'\n');print(nome,len(L))
