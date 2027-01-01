import re,unicodedata,sys
sys.path.insert(0,'/home/user/Aprendice/ferramentas/fabrica')
import dicas_lote as d
d.CONT='/tmp/claude-0/s/669820735588/scratchpad/dicas/foto'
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

_c={}
def so(m,i,dica):
    if m not in _c:_c[m]={q['id']:q for q,_,_ in d.questoes(m)}
    q=_c[m].get(i);a=alts(q) if q else {}
    if len(a)<4 or q['gab'] not in a:return []
    return sorted(toks(dica)&(toks(a[q['gab']])-set().union(*[toks(v) for k,v in a.items() if k!=q['gab']])))
