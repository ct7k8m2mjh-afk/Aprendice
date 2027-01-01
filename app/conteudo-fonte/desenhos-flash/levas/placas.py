# fis-d077: as placas saíram em perspectiva, abrindo como folhas de livro; viram placas retas de frente, com a mesma cor e o mesmo contorno (a pergunta fala de duas placas paralelas).
import numpy as np
from PIL import Image
r=np.array(Image.open('fis-d077.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; k=1024/654; f=np.median(r[:12].reshape(-1,3),0); fio=np.median(r[r.sum(2)<130],0); o=r.copy()
for esq in(1,0):
    xi=(190 if esq else 464)*k; xo=(124 if esq else 530)*k; y0,y1=(730-660)*k,(1253-660)*k; cin=np.median(r[int(y0)+150:int(y0)+170,int(min(xi,xo))+12:int(max(xi,xo))-25].reshape(-1,3),0); ok=(X>min(xi,xo))&(X<max(xi,xo))&(Y>y0-3)&(Y<y1+3)
    lar=(np.abs(r-f).sum(2)<150)|((np.minimum(np.abs(Y-y0-60*k*np.abs(X-xo)/abs(xi-xo)),np.abs(Y-y1+45*k*np.abs(X-xo)/abs(xi-xo)))<9))
    lar&=(Y<y0+68*k)|(Y>y1-54*k); o[ok&lar]=cin; o[(np.abs(X-xi)<5)&((np.abs(Y-y0-61*k)<12)|(np.abs(Y-y1+46*k)<12))&((X-xi)*(1 if esq else -1)>2)]=f
    for m in((np.abs(Y-y0-1)<2.4)&(X>min(xi,xo)-3)&(X<max(xi,xo)+3),(np.abs(Y-y1+1)<2.4)&(X>min(xi,xo)-3)&(X<max(xi,xo)+3),(np.abs(X-xi)<2.4)&(Y>y0-1)&(Y<y1+1)&((Y<y0+72*k)|(Y>y1-58*k))): o[m]=fio
from scipy import ndimage as nd
fi=(np.linalg.norm(r-f,axis=2)>120)&((X<(102-0)*k)|(X>(552)*k))&(r.sum(2)<330); fi=nd.binary_dilation(fi,iterations=2)&((X<101*k)|(X>553*k)); de=nd.distance_transform_edt(fi); a1=nd.gaussian_filter(fi.astype(float),.7)[...,None]; o=o*(1-a1)+fio*a1; a2=np.clip(de-3.2,0,1)[...,None]; o=o*(1-a2)+np.array([176,172,166.])*a2
for x0,x1 in((103*k-3,190*k+3),(464*k-3,551*k+3)): z=(X>x0)&(X<x1)&((Y>y1+2.0)&(Y<y1+12)|(Y<y0-1.6)&(Y>y0-12)); o[z]=f
Image.fromarray(o.round().astype('uint8')).save('fis-d077-c.png')
