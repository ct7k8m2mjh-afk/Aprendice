# ultima.py <matéria> [pacotes sem teste de pergunta]: última leitura única = trocas dos conferentes + palavra só da certa + perguntas curtas dos pacotes dados -> conf/<m>-vu*.jsonl
import json,glob,sys,re,pal
sys.path.insert(0,'/home/user/Aprendice/ferramentas/fabrica');import dicas_lote as d
m=sys.argv[1];d.CONT='/tmp/claude-0/s/669820735588/scratchpad/dicas/foto';N=json.load(open(f'final/{m}-novas.json'));R={}
for f in glob.glob(f'conf/{m}-c*.json'):
    for i,v in json.load(open(f)).items():
        if v['voto'] in('muda','volta'):R.setdefault(i,[]).append('reescrita pelo conferente')
for l in open(f'conf/{m}-v9p1.jsonl'):R.setdefault(json.loads(l)['id'],[]).append('palavra só da certa')
S={json.loads(l)['id'] for p in sys.argv[2:] for l in open(f'{p.split("-")[0]}/{p}.jsonl')}
for f in glob.glob(f'conf/{m}-vq*.jsonl'):
    for l in open(f):
        i=json.loads(l)['id']
        if i in S:R.setdefault(i,[]).append('termina em pergunta')
L=[]
for q,r,p in d.questoes(m):
    i=q['id']
    if i not in R:continue
    t=N.get(i,p);o=dict(id=i,certa=q['gab'],antiga=t,por_que=R[i],resposta=d.corta(r.get('resposta'),260),questao=re.sub(r'\s+',' ',q.get('enun') or '').strip()[-1300:])
    al={k:d.corta(v,170) for k,v in (q.get('alts') or {}).items() if v}
    if al:o['alternativas']=al
    elif r.get('erradas'):o['erradas']={k:d.corta(v,100) for k,v in r['erradas'].items()}
    w=pal.so(m,i,t)
    if w:o['palavras_so_da_certa']=w
    o['print']='/home/user/Aprendice/app/conteudo-fonte/'+q['print'] if q.get('print') else f"/home/user/Aprendice/app/public/conteudo/{m}/prints/{i}.webp"
    L.append(o)
k=-(-len(L)//300)
for j in range(k):
    b=L[j*len(L)//k:(j+1)*len(L)//k];open(f'conf/{m}-vu{j+1}.jsonl','w').write('\n'.join(json.dumps(x,ensure_ascii=False) for x in b)+'\n');print(f'{m}-vu{j+1}',len(b),sum(len(json.dumps(x,ensure_ascii=False)) for x in b))
