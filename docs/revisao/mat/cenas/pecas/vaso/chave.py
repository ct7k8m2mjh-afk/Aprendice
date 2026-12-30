# tira o magenta: alfa pela distância, descontamina a borda; devolve RGBA numpy
import numpy as np
from PIL import Image
from scipy import ndimage
def tira(src, D0=60., D1=170.):
    o=np.asarray((Image.open(src) if isinstance(src,str) else src).convert('RGB')).astype(float)
    b=np.concatenate([o[:8].reshape(-1,3),o[-8:].reshape(-1,3),o[:,:8].reshape(-1,3),o[:,-8:].reshape(-1,3)]); bg=np.median(b,0)
    # quanto de magenta há no ponto: R e B altos e G baixo (o cinza, o azul e o marrom não têm isso)
    k=np.minimum(o[...,0],o[...,2])-o[...,1]; kb=min(bg[0],bg[2])-bg[1]
    a=1-np.clip(k/kb,0,1); a=np.clip((a-.06)/.86,0,1)
    F=o.copy(); m=(a>0)&(a<1); F[m]=(o[m]-(1-a[m,None])*bg)/np.maximum(a[m,None],.15); F=np.clip(F,0,255)
    # sobra rosada na borda: tira
    ex=np.clip(np.minimum(F[...,0],F[...,2])-F[...,1]-6,0,None)*(a<1); F[...,0]-=ex; F[...,2]-=ex; F[a==0]=0
    lab,n=ndimage.label(a>.05)
    if n:
        t=ndimage.sum(np.ones_like(a),lab,range(1,n+1)); a[np.isin(lab,np.nonzero(t<=40)[0]+1)]=0
    return np.dstack([np.clip(F,0,255),a*255]).round().astype(np.uint8)
def caixa(A,m=4):
    ys,xs=np.nonzero(A[...,3]>110); return max(0,xs.min()-m),max(0,ys.min()-m),min(A.shape[1],xs.max()+1+m),min(A.shape[0],ys.max()+1+m)
from PIL import ImageFilter
def fio(A, px, op=.62, cor=(252,250,245), so=None):
    """fio claro fino por fora do desenho (solução aprovada nos flashcards): some na folha clara e solta o contorno na escura"""
    a=A[...,3]/255.; cheio=ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(a>.3,8),iterations=4))[8:-8,8:-8]; d=ndimage.distance_transform_edt(~cheio); r=np.clip(px+.5-d,0,1)*op; r[cheio]=0
    if so is not None: r[~so]=0
    t=a+r*(1-a); F=A[...,:3].astype(float); C=(F*a[...,None]+np.array(cor)*(r*(1-a))[...,None])/np.maximum(t,1e-6)[...,None]
    return np.dstack([np.clip(C,0,255),t*255]).round().astype(np.uint8)
def salva(A, larg, esc, nome, q=88, margem=6, anel=True):
    """A em RGBA grande; larg = largura na tela (px do desenho) do recorte A; sai com `esc` vezes isso, com o fio de 1,1 px"""
    im=Image.fromarray(A); w=round(larg*esc); h=round(A.shape[0]*w/A.shape[1]); P=np.asarray(im).astype(float); P[...,:3]*=P[...,3:]/255
    im=[Image.fromarray(P[...,i].astype(np.float32)).resize((w,h),Image.LANCZOS) for i in range(4)]; P=np.dstack([np.asarray(i) for i in im]); al=np.clip(P[...,3:],0,255); P=np.dstack([np.clip(P[...,:3]/np.maximum(al/255,1e-3),0,255),al]).round().astype(np.uint8)
    P=np.pad(P,((margem,margem),(margem,margem),(0,0))); P=fio(P,1.1*esc) if anel else P; Image.fromarray(P).save(nome,'WEBP',quality=q,method=6,alpha_quality=95)
    import os; print(nome,P.shape[1],P.shape[0],'na tela',round(P.shape[1]/esc,2),round(P.shape[0]/esc,2),os.path.getsize(nome)//1024,'KB'); return P
