# palavra.py <m> : dicas (final/novas ou as do site) com palavra que, entre as alternativas, só a certa tem
import json,sys,re,os,unicodedata
sys.path.insert(0,'/home/user/Aprendice/ferramentas/fabrica')
import dicas_lote as d
m=sys.argv[1];N=json.load(open(f'final/{m}-novas.json')) if os.path.exists(f'final/{m}-novas.json') and len(sys.argv)<3 else {}
n=lambda t:unicodedata.normalize('NFD',(t or '').lower()).encode('ascii','ignore').decode()
STOP=set('alternativa alternativas questao texto trecho enunciado comando pergunta afirmativa afirmativas'.split())
st=lambda w:w[:6] if len(w)>6 else w
toks=lambda t:{st(w) for w in re.findall('[a-z]{5,}',n(t)) if w not in STOP}
def alts(q):
    a={k:v for k,v in (q.get('alts') or {}).items() if v}
    if len(a)>=4:return a
    e=q.get('enun') or ''
    p=[x for x in re.finditer(r'(?:^|\n|\s)\(?([A-Ea-e])(?:\)|\.)\s*(?:\( *\))?',e)]
    s=[];alvo='ABCDE'
    for ini in range(len(p)-1,-1,-1):
        if p[ini][1].upper()=='A':
            k=0;s=[]
            for x in p[ini:]:
                if k<5 and x[1].upper()==alvo[k]:s.append(x);k+=1
            if k>=4:break
            s=[]
    return {s[i][1].upper():e[s[i].end():(s[i+1].start() if i+1<len(s) else len(e))] for i in range(len(s))}
c=0;tot=0;L=[]
for q,r,p in d.questoes(m):
    p=N.get(q['id'],p);a=alts(q)
    if len(a)<4 or q['gab'] not in a:continue
    tot+=1
    so=toks(a[q['gab']])-set().union(*[toks(v) for k,v in a.items() if k!=q['gab']])
    w=toks(p)&so
    if w:
        c+=1;L.append(dict(id=q['id'],certa=q['gab'],antiga=p,palavras_so_da_certa=sorted(w),alternativas={k:re.sub(r'\s+',' ',v).strip()[:260] for k,v in a.items()},resposta=d.corta(r.get('resposta'),220),pergunta=d.uma(q.get('enun'))[-900:]));print(q['id'],sorted(w),'|',p,'| CERTA:',re.sub(r'\s+',' ',a[q['gab']])[:170])
print(m,'com alternativas lidas',tot,'suspeitas',c)

k=max(1,round(len(L)/250))
for j in range(k):
    b=L[j*len(L)//k:(j+1)*len(L)//k];nm=f'{m}-v9p{j+1}';open(f'conf/{nm}.jsonl','w').write('\n'.join(json.dumps(x,ensure_ascii=False) for x in b)+'\n');print(nm,len(b))
