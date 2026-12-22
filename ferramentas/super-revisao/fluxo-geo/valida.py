#!/usr/bin/env python3
"""valida.py prof LOTE | prof2 LOTE id... | leigo LOTE t | corr R | conf R   (R = LOTE ou LOTE.leigoN)
Imprime UMA linha JSON. ok=false traz "falta": o que consertar."""
import json,sys,os,subprocess,copy,re
R0='/home/user/Aprendice/';os.chdir(R0);T='docs/revisao-site/super-revisao/trabalho/'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tamanho import vis
def sai(ok,**k): print(json.dumps(dict(ok=ok,**k),ensure_ascii=False)); sys.exit(0)
def ler(p):
  if not os.path.exists(p): sai(False,falta=f'arquivo {p} não existe')
  try: return json.load(open(p))
  except Exception as e: sai(False,falta=f'{p}: JSON inválido: {e}')
def base(r): return r.split('.leigo')[0]
def lote(r): return ler(T+base(r)+'.json')
def fontes(q):
  d=json.load(open(q['fonte'])); return d[q.get('fonte_id') or q['id']]
def poe(r,campo,novo,apagar=False):
  p=r;ks=campo.split('.')
  for k in ks[:-1]: p=p[int(k)] if isinstance(p,list) else p.setdefault(k,{})
  k=ks[-1]
  if isinstance(p,list):
    i=int(k)
    if apagar: p.pop(i)
    elif i==len(p): p.append(novo)
    else: p[i]=novo
  elif apagar: p.pop(k,None)
  else: p[k]=novo
def depois(r,corr):
  """palavras visíveis por questão com as correções"""
  Q={q['id']:q for q in lote(r)};res={}
  for c in corr:
    if c['id'] not in res:
      x=copy.deepcopy(fontes(Q[c['id']])); res[c['id']]=x.get('resolucao',x)
  for c in corr:
    if c['campo'].split('.')[0] in('conceito','equivocos','caminhos','quadro','visual','fontes'): continue
    poe(res[c['id']],c['campo'],c['novo'],c.get('apagar'))
  return res
def marcas(res):
  o=[]
  for i,r in res.items():
    t=json.dumps({k:r.get(k) for k in('passos','erradas','resposta','armadilha','pista')},ensure_ascii=False)
    if '**' in t or '~~' in t: o.append(i)
  return o
def seco(arq):
  p=subprocess.run(['python3','ferramentas/resolucoes/sr3.py','aplica',arq,'--seco'],capture_output=True,text=True)
  return p.returncode==0,(p.stdout+p.stderr).strip()[-600:]
a=sys.argv[1:]
if a[0]=='prof':
  d=ler(T+a[1]+'.professor.json');ids=[q['id'] for q in lote(a[1])]
  f=[i for i in ids if i not in d]
  if f: sai(False,falta='faltam no professor.json: '+' '.join(f))
  risco=[i for i in ids if str(d[i].get('certeza')).lower()!='alta' or any(p.get('gravidade')=='erro' for p in d[i].get('problemas') or []) ]
  G={q['id']:q['gabarito_oficial'] for q in lote(a[1])}
  dif=[i for i in ids if str(d[i].get('minha_letra')).strip().upper()[:1]!=str(G[i]).strip().upper()[:1]]
  sai(True,risco=sorted(set(risco+dif)),letra_diferente=dif,problemas=sum(len(d[i].get('problemas') or []) for i in ids))
if a[0]=='prof2':
  d=ler(T+a[1]+'.professor2.json');f=[i for i in a[2:] if i not in d]
  if f: sai(False,falta='faltam no professor2.json: '+' '.join(f))
  G={q['id']:q['gabarito_oficial'] for q in lote(a[1])}
  sai(True,letra_diferente=[i for i in a[2:] if str(d[i].get('minha_letra')).strip().upper()[:1]!=str(G[i]).strip().upper()[:1]])
if a[0]=='leigo':
  L,t=a[1],a[2];d=ler(T+f'{L}.leigo{t}.json');ids=[q['id'] for q in ler(T+f'{L}.leigo{t}-questoes.json')]
  f=[i for i in ids if i not in {x.get('id') for x in d}]
  if f: sai(False,falta='faltam no arquivo do leigo: '+' '.join(f))
  p=subprocess.run(['python3','ferramentas/resolucoes/leigo.py','confere',L,t],capture_output=True,text=True).stdout
  m=re.search(r'falharam: (.*)',p); sai(True,falharam=m.group(1).split() if m else [])
if a[0] in('corr','conf'):
  r=a[1];C=ler(T+r+'.correcoes.json')
  if not isinstance(C,list): sai(False,falta='correcoes.json tem de ser lista')
  Q={q['id']:q for q in lote(r)}
  ch=[(c.get('id'),c.get('campo')) for c in C]
  if len(set(ch))!=len(ch): sai(False,falta='duas correções para o mesmo campo: '+str([x for x in set(ch) if ch.count(x)>1]))
  for i in {c[0] for c in ch}:
    cs=[c[1] for c in ch if c[0]==i]
    for g in('passos','erradas'):
      if g in cs and any(x.startswith(g+'.') for x in cs): sai(False,falta=f'{i}: "{g}" inteiro junto com "{g}.N"')
  if any(i not in Q for i,_ in ch): sai(False,falta='id fora do lote: '+str([i for i,_ in ch if i not in Q]))
  if a[0]=='corr':
    if not C: sai(True,n=0,longas={},vazia=True)
    ok,o=seco(T+r+'.correcoes.json')
    if not ok: sai(False,falta='aplica --seco recusou: '+o)
    res=depois(r,C)
    if marcas(res): sai(False,falta='marca ** ou ~~ na resolução de '+' '.join(marcas(res)))
    P={i:vis(x) for i,x in res.items()}
    if any(v>420 for v in P.values()): sai(False,falta='acima de 420 palavras visíveis, encurte: '+str({i:v for i,v in P.items() if v>420}))
    sai(True,n=len(C),longas={i:v for i,v in P.items() if v>330})
  K=ler(T+r+'.conferencia.json');kk={(k.get('id'),k.get('campo')) for k in K}
  f=[c for c in ch if c not in kk]
  if f: sai(False,falta='correções sem conferência: '+str(f))
  N={(c['id'],c['campo']):c['novo'] for c in C if 'novo' in c}
  for k in K:
    if not k.get('ok',True):
      v=k.get('como_deve_ficar')
      if v in(None,''): sai(False,falta=f"{k['id']} {k['campo']}: ok=false sem como_deve_ficar")
      n=N.get((k['id'],k['campo']))
      if n is not None and type(n) is not type(v): sai(False,falta=f"{k['id']} {k['campo']}: como_deve_ficar tem de ser do tipo {type(n).__name__}")
  p=subprocess.run(['python3','ferramentas/resolucoes/sr3.py','final',r],capture_output=True,text=True)
  if p.returncode or 'VERS' in p.stdout: sai(False,falta='sr3.py final: '+(p.stdout+p.stderr)[-500:])
  F=json.load(open(T+r+'.final.json'))
  if F:
    ok,o=seco(T+r+'.final.json')
    if not ok: sai(False,falta='o resultado final não aplica: '+o)
    res=depois(r,F)
    if marcas(res): sai(False,falta='marca ** ou ~~ em '+' '.join(marcas(res)))
    P={i:vis(x) for i,x in res.items()}
    if any(v>400 for v in P.values()): sai(False,falta='acima de 400 palavras visíveis, encurte em como_deve_ficar: '+str({i:v for i,v in P.items() if v>400}))
  else: P={}
  sai(True,n=len(F),refeitas=sum(not k.get('ok',True) for k in K),longas={i:v for i,v in P.items() if v>340})
