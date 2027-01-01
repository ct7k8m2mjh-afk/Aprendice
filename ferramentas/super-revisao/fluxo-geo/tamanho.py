# uso: tamanho.py -> lista questões já revistas com mais de 420 palavras visíveis e crescimento > 40%
import json,glob,re
T='docs/revisao-site/super-revisao/trabalho/'
def vis(r):
  o=[]
  for p in r.get('passos') or []: o+=[p.get('faz') or '',str(p.get('conta') or ''),p.get('porque') or '']
  if isinstance(r.get('erradas'),dict): o+=[str(v) for v in r['erradas'].values()]
  for k in('resposta','armadilha','pista'): o.append(r.get(k) if isinstance(r.get(k),str) else '')
  return len(' '.join(o).split())
def lista(lim=420,cresc=1.4):
  src={};out=[]
  for f in sorted(glob.glob(T+'geo-G0*.json')):
    m=re.fullmatch(r'geo-(G\d\d\.\d-\d)\.json',f.split('/')[-1])
    if not m: continue
    for q in json.load(open(f)):
      src.setdefault(q['fonte'],None) or src.__setitem__(q['fonte'],json.load(open(q['fonte'])))
      n=src[q['fonte']][q['id']]; n=n.get('resolucao',n); a,b=vis(q['resolucao_no_site']),vis(n)
      if b>lim and b>cresc*a: out.append((b,a,q['id'],m.group(1)))
  return sorted(out,reverse=True)
if __name__=='__main__':
  L=lista(); print(len(L)); [print(*x) for x in L]
