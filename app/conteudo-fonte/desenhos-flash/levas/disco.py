# mat-d071: a tira amarela passava muito do centro e a coral saía do disco; as duas pontas (a própria peça gerada) foram encurtadas, e o disco debaixo delas vem do lado espelhado dele mesmo.
import numpy as np
from PIL import Image
r=np.array(Image.open('mat-d071.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]
# centro do disco pelas bordas
v=(r[...,1]>120)&(r[...,2]<140)&(r[...,0]<120); ys,xs=np.nonzero(v); cx=(xs.min()+xs.max())/2; cy=(ys.min()+ys.max())/2; print('centro',cx,cy)
am=(r[...,0]>220)&(r[...,1]>200)&(r[...,2]<110); co=(r[...,0]>220)&(r[...,1]<150)&(r[...,2]<130)
yc,xc=np.nonzero(co); cl,cr,cb=xc.min(),xc.max(),yc.max(); print('coral',cl,cr,yc.min(),cb)
o=r.copy(); ex=r[:,np.clip((2*cx-X[0]).round().astype(int),0,W-1)]; fim=round(cy)+62
m=(Y>fim)&(X>cl-9)&(X<cr+16)&(Y<cb+14); o[m]=ex[m]
pc=slice(cb-4,cb+9); C=r[pc,cl-7:cr+8]; azul=np.median(r[:12].reshape(-1,3),0); k_=(np.abs(C-azul).sum(2)>150)&((C.sum(2)<230)|(C[...,0]>200)); A_=o[fim-12:fim+1,cl-7:cr+8]; A_[:]=ex[fim-12:fim+1,cl-7:cr+8]; A_[k_]=C[k_]; o[fim-12:fim+1,cr+8:cr+16]=ex[fim-12:fim+1,cr+8:cr+16]
# ponta amarela: fica só uma beirada depois do percevejo
VD=np.median(r[560:700,300:440].reshape(-1,3),0); ev=np.tile(VD,(H,W,1)); h_=np.abs(Y-cy)<5; ev[h_]=r[Y,np.clip(X-130,0,W-1)][h_]; v_=np.abs(X-cx)<5; ev[v_]=r[np.clip(Y+130,0,H-1),X][v_]
ya,xa=np.nonzero(am&(Y>cy+8)&(X<cx)); d=((cx-xa)+(ya-cy))/2**.5; L=d.max(); print('ponta',L)
p=((cx-X)+(Y-cy))/2**.5; t=((X-cx)+(Y-cy))/2**.5; lado=np.abs(t)<(np.abs(((xa-cx)+(ya-cy))/2**.5).max()+9); k=int(round((L-31)/2**.5)); print('k',k)
z=(p>23)&(p<L+12)&lado; o[z]=ev[z]
fonte=(p>L-11)&(p<L+12)&lado; ys,xs=np.nonzero(fonte); dif=np.abs(r-ev).sum(2)>70
for y,x in zip(ys,xs):
    if dif[y,x]: o[y-k,x+k]=r[y,x]
Image.fromarray(o.round().astype('uint8')).save('mat-d071-c.png')
