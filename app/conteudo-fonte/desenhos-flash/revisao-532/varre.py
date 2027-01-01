# varre.py: procura em TODOS os desenhos os três defeitos de acabamento que se repetem, para não consertar só os que alguém viu: (a) trecho comprido da
# borda de fora sem o contorno escuro; (b) traço fino que some no tema claro (contraste abaixo de 1,35 com a caixa); (c) mancha meio transparente (sombra de chão). Saída: varre.json
import glob,json,os,sys
from concurrent.futures import ProcessPoolExecutor
from ferr import *
from grupo0 import esc_tela
lum=lambda c:(lambda v:.2126*v[...,0]+.7152*v[...,1]+.0722*v[...,2])(np.where(c/255<=.04045,c/255/12.92,((c/255+.055)/1.055)**2.4))
def um(p):
    i=os.path.basename(p)[:-5]; d=abre(p); e=esc_tela(d); a=d[...,3]/255.; D=a>.5; r,n=nd.label(~D); D2=D|((np.bincount(r.ravel())<260)[r]&(r>0)); g=max(1,round(2.2/e)); esc=(d[...,:3].mean(-1)<105)&D; b=D2&~nd.binary_erosion(D2,np.ones((3,3)),border_value=0); sem=b&~nd.binary_dilation(esc,iterations=g+1)
    r,n=nd.label(nd.binary_dilation(sem,np.ones((3,3)))); t=np.bincount((r*sem).ravel(),minlength=n+1)[1:]*e if n else np.zeros(1); cx_=np.array(CAIXA[i.split('-')[0]][0],float); q=d[...,:3]*a[...,None]+cx_*(1-a[...,None]); L0,L=lum(cx_),lum(q); con=(np.maximum(L0,L)+.05)/(np.minimum(L0,L)+.05)
    f=(a>.25); k=max(3,round(6/e)); fino=f&~nd.binary_opening(f,np.ones((k,k))); r,n=nd.label(fino); pal=0; 
    if n:
        A=np.bincount(r.ravel()); C=nd.median(con,r,range(1,n+1)); pal=sum(A[j+1]*e*e for j in range(n) if C[j]<1.35 and A[j+1]*e*e>5)
    s=(a>.06)&(a<.84); s=nd.binary_opening(s,np.ones((4,4))); return i,round(float(t.max())),round(float(t[t>25].sum())),round(float(pal)),round(float(s.sum()*e*e))
if __name__=='__main__':
    A=sorted(glob.glob(ENTRA+'/*.webp'))
    with ProcessPoolExecutor() as x: V=list(x.map(um,A,chunksize=8))
    json.dump(V,open(os.environ.get('SAIDA','varre.json'),'w')); print(len(V)); 
    for k,nome in ((1,'borda sem contorno (maior trecho)'),(3,'traço fino que some'),(4,'meio transparente')): print(nome,[(v[0],v[k]) for v in sorted(V,key=lambda v:-v[k])[:70]])
