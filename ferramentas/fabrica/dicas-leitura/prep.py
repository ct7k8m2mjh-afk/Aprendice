# prep.py <nome>...: conf/<nome>x.json sem as de controle; conf/<nome>b.jsonl só com as ok, se o leitor deixou passar um controle
import json,sys
C=json.load(open('controle-w.json'))
for n in sys.argv[1:]:
    V=json.load(open(f'conf/{n}.json'));ids=C[n];json.dump({i:v for i,v in V.items() if i not in ids},open(f'conf/{n}x.json','w'),ensure_ascii=False)
    fal=[i for i in ids if V[i]['voto']=='ok']
    if fal:
        b=[l for l in open(f'conf/{n}.jsonl') if V[json.loads(l)['id']]['voto']=='ok'];open(f'conf/{n}b.jsonl','w').writelines(b);print(n,'deixou passar',fal,'reler',len(b))
