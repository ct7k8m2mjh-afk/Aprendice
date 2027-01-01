"""dicas_palavra.py <matéria>: dicas com palavra que, entre as alternativas, só a certa tem.
É uma lista de suspeitas: cerca de uma em cada seis entrega mesmo. As outras são o assunto do enunciado
ou palavra comum, e ficam como estão. Quem decide é um professor, lendo cada uma.
Monte o conteúdo antes (app/scripts/converte.py)."""
import re
import sys
import unicodedata
import dicas_lote as d

n=lambda t:unicodedata.normalize('NFD',(t or '').lower()).encode('ascii','ignore').decode()
STOP=set('alternativa alternativas questao texto trecho enunciado comando pergunta afirmativa afirmativas'.split())
corta=lambda w:w[:6] if len(w)>6 else w
toks=lambda t:{corta(w) for w in re.findall('[a-z]{5,}',n(t)) if w not in STOP}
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

if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    lidas = achadas = 0
    for q, r, p in d.questoes(sys.argv[1]):
        a = alts(q)
        if len(a) < 4 or q['gab'] not in a:
            continue
        lidas += 1
        so = toks(a[q['gab']]) - set().union(*[toks(v) for k, v in a.items() if k != q['gab']])
        w = toks(p) & so
        if w:
            achadas += 1
            print(q['id'], sorted(w), '|', p, '| certa:', d.uma(a[q['gab']])[:160])
    print(f'{sys.argv[1]}: {lidas} com alternativas lidas, {achadas} para olhar')
