# geo-d073: o céu ficou sem pintar (cor do fundo) e a moldura passava por baixo da rua, no vazio; o céu ganhou o cinza-azulado da chuva e a moldura acaba onde a rua acaba.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('geo-d073.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; f=np.median(r[:12].reshape(-1,3),0); k=1024/654
d=np.abs(r-f).sum(2); dentro=(X>(1158-660)*k-6)&(X<(1247-660)*k+1)&(Y>(790-660)*k-12)&(Y<(1012-660)*k+14); ceu=np.array([176,196,206.]); w=np.clip(1-(d-20)/90,0,1)*dentro; l,n=nd.label(w>.3); t=np.bincount((l*dentro).ravel()); w[~np.isin(l,np.nonzero(t>60)[0]) if n else False]*=1
o=r*(1-w[...,None])+ceu*w[...,None]
# chuva sobre o céu: mesma cor, separada do fundo antigo; a cunha entre os prédios vira calçada
CH=np.array([152,214,236.]); v_=CH-f; tt=np.clip(((r-f)@v_)/(v_@v_),0,1); rs=np.linalg.norm(r-(f+tt[...,None]*v_),axis=2); ch=dentro&(rs<40)&(r.sum(2)>190); novo=ceu*(1-tt[...,None])+np.array([128,204,232.])*tt[...,None]; o[ch]=novo[ch]
cx_=(X>488)&(X<558)&(Y>550)&(Y<590); a_=np.clip((r[...,2]-r[...,0]-8)/24,0,1)*cx_*(r.sum(2)<470)*(r.sum(2)>110); lu=np.clip(r@[.3,.59,.11]/125,.2,1.)[...,None]; o=o*(1-a_[...,None])+np.array([198,198,196.])*lu*a_[...,None]
# moldura embaixo da rua
fundo2=np.ones((H,W),bool); esc=r.sum(2)<230; yl=(1139-660)*k; yr=(1170-660)*k; xl,xm,xr=(727-660)*k,(993-660)*k,(1247-660)*k; yb=(1262-660)*k
lim=np.where(X<xm,yl+(yb-yl)*(X-xl)/(xm-xl),yb+(yr-yb)*(X-xm)/(xr-xm))+1
z=(Y>lim)&(X>xl-8)&(X<xr+8); o[z]=f
Image.fromarray(o.round().clip(0,255).astype('uint8')).save('geo-d073-c.png')
