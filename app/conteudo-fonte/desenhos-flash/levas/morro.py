# qui-d074: o morro verde terminava antes da montanha; ele foi esticado de lado até as mesmas pontas dela, e a bola e a seta acompanharam.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('qui-d074.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]
vd=(r[...,1]>r[...,0]+35)&(r[...,1]>r[...,2]+35); l,n=nd.label(vd); vd=nd.binary_fill_holes(l==np.argmax(np.bincount(l.ravel())[1:])+1); ys,xs=np.nonzero(vd); print('verde',xs.min(),xs.max(),ys.min(),ys.max())
mv=nd.binary_dilation(vd,iterations=6)&(r.sum(2)<260)|vd; azul=(r[...,2]>190)&(r[...,0]<120); az=nd.binary_dilation(nd.binary_fill_holes(azul),iterations=6); ya,xa=np.nonzero(azul); cx,cy,R=xa.mean(),ya.mean(),(xa.max()-xa.min())/2; print('bola',cx,cy,R)
cinza=(np.abs(r[...,0]-r[...,1])<12)&(np.abs(r[...,1]-r[...,2])<12)&(r[...,0]>110); yc,xc=np.nonzero(cinza); print('montanha',xc.min(),xc.max(),yc.max())
x0,x1=xs.min(),xs.max(); a0,a1=xc.min()-9,xc.max()+12; e=(a1-a0)/(x1-x0)
o=r.copy(); G=np.median(r[int(cy)-95:int(cy)-60,int(cx)+20:int(cx)+70].reshape(-1,3),0)
esc=(r.sum(2)<230); ls,n=nd.label(esc&(X>cx-130)&(X<cx+5)&(Y>cy)&(Y<cy+130)); seta=None
for i,s in enumerate(nd.find_objects(ls),1):
    h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
    if 30<h<110 and 30<w<110 and (ls[s]==i).sum()>600: seta=ls==i; print('seta',s)
disco=np.hypot(X-cx,Y-cy)<R+6.5; S=nd.binary_dilation(seta,iterations=2); ap=nd.binary_dilation(disco|S,iterations=3)&~nd.binary_dilation(vd,iterations=7); o[ap]=G
# morro esticado (antes, o contorno antigo sai de cima da montanha)
velho=nd.binary_dilation(mv,iterations=3)&(Y<779)&~nd.binary_dilation(disco|S,iterations=1); cz=np.where((X>600)[...,None],np.median(r[640:660,690:720].reshape(-1,3),0),G); o[velho&(r.sum(2)<330)]=cz[velho&(r.sum(2)<330)]
sx=(X-a0)/e+x0; A=nd.gaussian_filter(mv.astype(float),.5); M=nd.map_coordinates(A,[Y,sx],order=1)*(X>a0-8)*(X<a1+8); P=np.stack([nd.map_coordinates(r[...,i],[Y,sx],order=1) for i in range(3)],-1); P=np.where((nd.binary_dilation(disco|S,iterations=3)[Y.astype(int),np.clip(sx,0,W-1).astype(int)])[...,None]&True,P,P)
o=o*(1-M[...,None])+P*M[...,None]
# bola e seta: mesma altura relativa, encostadas na nova encosta
topo=lambda x:np.nonzero(M[:,int(round(x))]>.5)[0].min()
nx=a0+(cx-x0)*e; dist=min(np.hypot(x-nx,topo(x)-cy) for x in np.arange(nx-60,nx+90)); dy=0.
while dist>R+5.0 or dist<R+3.0:
    dy+=.5 if dist>R+5 else -.5; dist=min(np.hypot(x-nx,topo(x)-cy-dy) for x in np.arange(nx-60,nx+90))
dx=nx-cx; print('bola anda',dx,dy); K=np.clip(R+6.5-np.hypot(X-cx,Y-cy)+.5,0,1); K=np.maximum(K,nd.gaussian_filter(S.astype(float),.6)*(S|nd.binary_dilation(S)))
k=nd.shift(K,(dy,dx),order=1); Q=np.stack([nd.shift(r[...,i],(dy,dx),order=1) for i in range(3)],-1); o=o*(1-k[...,None])+Q*k[...,None]
Image.fromarray(o.round().clip(0,255).astype('uint8')).save('qui-d074-c.png')
