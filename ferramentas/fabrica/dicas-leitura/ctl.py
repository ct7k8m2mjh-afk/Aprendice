import json,os
C=json.load(open('controle-w.json'))
for n,ids in C.items():
    if os.path.exists(f'conf/{n}.json'):
        V=json.load(open(f'conf/{n}.json'));x=[v['voto'] for i,v in V.items() if i not in ids];print(n,'controle',[V[i]['voto'] for i in ids],'mudas',x.count('muda'),'de',len(x))
