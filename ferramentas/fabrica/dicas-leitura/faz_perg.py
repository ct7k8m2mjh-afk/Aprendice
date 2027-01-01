# faz_perg.py <matéria>: toda dica (final) que termina em pergunta -> conf/<m>-vq*.jsonl, para responder à pergunta e ver se ela escolhe a letra
import json,sys,re,os
sys.path.insert(0,'/home/user/Aprendice/ferramentas/fabrica');import dicas_lote as d
m=sys.argv[1];site=len(sys.argv)>2;N={} if site else json.load(open(f'final/{m}-novas.json'));L=[]
if not site:d.CONT='/tmp/claude-0/s/669820735588/scratchpad/dicas/foto'
A=json.dumps(json.load(open('/home/user/Aprendice/app/conteudo-fonte/anuladas-aprendice.json')))
for q,r,p in d.questoes(m):
    i=q['id'];p=N.get(i,p)
    if not p.rstrip().endswith('?') or f'"{i}"' in A:continue
    u=re.split(r'(?<=[.?!])\s+',p.strip())
    if not(len(u)==1 and len(p)<100 or len(u)>1 and len(u[-1])<55):continue   # só pergunta curta
    o=dict(id=i,certa=q['gab'],antiga=p,resposta=d.corta(r.get('resposta'),220),pergunta=d.uma(q.get('enun'))[-1000:])
    al={k:d.corta(v,160) for k,v in (q.get('alts') or {}).items() if v}
    if al:o['alternativas']=al
    elif r.get('erradas'):o['erradas']={k:d.corta(v,100) for k,v in r['erradas'].items()}
    L.append(o)
k=-(-len(L)//340)
for j in range(k):
    b=L[j*len(L)//k:(j+1)*len(L)//k];open(f'conf/{m}-vq{j+1}.jsonl','w').write('\n'.join(json.dumps(x,ensure_ascii=False) for x in b)+'\n');print(f'{m}-vq{j+1}',len(b),sum(len(json.dumps(x)) for x in b))
