import json,sys,os
sys.path.insert(0,'/home/user/Aprendice/ferramentas/fabrica')
from dicas_lote import defeito
a=os.path.dirname(os.path.abspath(__file__))
def linhas(p): return {json.loads(l)['id']:json.loads(l) for l in open(p)}
if sys.argv[1]=='--conf':
    n=sys.argv[2]; P=linhas(f'{a}/conf/{n}.jsonl'); S=json.load(open(f'{a}/conf/{n}.json')); D={i:x.get('dica','') for i,x in S.items() if x['voto']=='muda'}
    print('sem voto:',[i for i in P if i not in S]); print('voto inválido:',[i for i,x in S.items() if x['voto'] not in('ok','muda','volta')])
else:
    g=sys.argv[1]=='--seg'; n=sys.argv[-1]; P=linhas(f'{a}/seg/{n}.jsonl' if g else f'{a}/{n.split("-")[0]}/{n}.jsonl'); S=json.load(open(f'{a}/saida/{n}.json')); D={i:x['dica'] for i,x in S.items()}
    print('igual à antiga:',[i for i,d in D.items() if i in P and d==P[i]['dica']])
print(len(P),'no pacote,',len(D),'dicas novas; ids de fora:',[i for i in S if i not in P])
for i,d in D.items():
    e=defeito(d) or ('mais de 160 letras' if len(d)>160 else '')
    if e: print(' ',i,e,':',d)
