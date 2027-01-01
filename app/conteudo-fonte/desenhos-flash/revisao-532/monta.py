# monta.py [id...]: refaz todos os consertos de uma vez (grupo0 a grupo4, e por cima o grupo5) a partir dos desenhos de antes e grava em SAI.
#   mkdir -p /tmp/antes && git archive 27a3ac187 app/public/ilustracoes/flash2d | tar -x -C /tmp/antes --strip-components=4
#   ENTRA=/tmp/antes SAI=/tmp/depois python3 monta.py      (nunca sem ENTRA: lendo os já consertados, o conserto entra duas vezes)
import os,re,sys,importlib
from concurrent.futures import ProcessPoolExecutor
from grupo0 import T,f,limpa,fundo_de,abre,salva
from grupo5 import V
T=dict(T)
for g in (1,2,3,4):
    m=importlib.import_module(f'grupo{g}'); T.update({k.replace('_','-'):v for k,v in vars(m).items() if re.fullmatch(r'(bio|qui|fis|mat|por|his|ing|geo|fs)_d\d+',k)})
# cenas dos grupos 1, 3 e 4 que, além do conserto, tinham o fio da cor do fundo (trechos onde a borda é só recorte)
LIMPA={'por-d009':None,'por-d016':None,'por-d025':None,'por-d066':None,'ing-d028':[(0,0,1,1)],'geo-d010':None,'his-d048':[(0,.8,.33,1),(.33,.93,1,1),(.9,.8,1,1)],'ing-d038':[(0,.76,.22,1),(.22,.88,1,1),(.78,.76,1,1)]}
def faz(i):
    d=(T[i] if i in T else lambda d:d)(abre(i))
    if i in LIMPA: q=LIMPA[i] and [f(d,*v) for v in LIMPA[i]]; d=limpa(d,fundo_de(i),q,q)
    salva(i,V[i](d) if i in V else d); return i
if __name__=='__main__':      # his-d068 e qui-d044 foram gerados de novo depois desta revisão (gerados.py) e ficam de fora
    assert os.environ.get('ENTRA'),'diga em ENTRA a pasta com os desenhos de antes'
    with ProcessPoolExecutor(4) as x: print(len(list(x.map(faz,sys.argv[1:] or sorted({*T,*V}-{'his-d068','qui-d044'})))))
