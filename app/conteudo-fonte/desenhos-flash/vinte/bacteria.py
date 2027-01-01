# bio-d065: a bactéria saiu dentro da célula. A peça gerada vai para fora, encostada por fora na curva de baixo, à esquerda, e o lugar dela fica lilás.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('bio-d065.png').convert('RGB')).astype(float); H,W=r.shape[:2]
bg=np.median(np.concatenate([r[:60,:60].reshape(-1,3),r[-60:,:60].reshape(-1,3)]),0); d=np.sqrt(((r-bg)**2).sum(-1)); al=np.clip((d-22)/48,0,1)
F=np.where((al[...,None]>.02)&(al[...,None]<1),(r-(1-al[...,None])*bg)/np.maximum(al[...,None],.02),r).clip(0,255)
li=np.median(r[150:200,480:560].reshape(-1,3),0); m=np.sqrt(((r-li)**2).sum(-1))<16; l,n=nd.label(m); t=np.bincount(l.ravel()); t[0]=0; cel=l==t.argmax()
buraco=nd.binary_fill_holes(cel)&~cel; l,n=nd.label(buraco); yy,xx=np.mgrid[:H,:W]; k=l[760,285]; b=l==k; print('lilás',li,'bactéria',b.sum(),np.argwhere(b).min(0),np.argwhere(b).max(0)); assert k
# o DNA da bactéria é circular, fechado: sai o fio de pontas soltas, entra um laço fechado com a mesma cor, a mesma grossura e o mesmo contorno
from PIL import ImageDraw
creme=np.median(r[(np.abs(r-np.array([247,238,216])).sum(-1)<14)&b],0); az=nd.binary_dilation(b&(r[...,2]>r[...,0]+25),iterations=6); corz=np.median(r[az&(r[...,2]>215)&(r[...,0]<160)],0); print('fio',corz,'creme',creme); r[az]=creme
C0=np.array([290.,752.]); U=np.array([.731,.682]); N=np.array([-.682,.731]); tt=np.linspace(0,2*np.pi,400); s_=np.sin(tt); P=C0+np.outer(104*s_,U)+np.outer(32*np.sin(2*tt)+15*(1-s_**2)+9,N); K=4
def fio(pts,w):
    from scipy.spatial import cKDTree
    q=np.array(pts); q=np.concatenate([q[:-1]+(q[1:]-q[:-1])*f for f in np.arange(0,1,.1)]+[q[-1:]]); Y_,X_=np.mgrid[560:960,80:480]; D=cKDTree(q).query(np.stack([X_.ravel(),Y_.ravel()],1))[0].reshape(X_.shape); z=np.zeros((H,W)); z[560:960,80:480]=np.clip(w/2-D+.5,0,1); return z[...,None]
E_=np.array([43,39,34.]); i0=np.argmin(np.abs(tt-np.pi)); cruz=P[i0-34:i0+34]
for pts in (np.vstack([P,P[:1]]),cruz):
    for w_,c_ in((10.6,E_),(6.6,corz)): m_=fio(pts if w_>8 or pts is not cruz else P[i0-38:i0+38],w_); r=r*(1-m_)+c_*m_
# os poros atravessam as duas camadas: em cada um a de fora dobra e encontra a de dentro
ccx,ccy,RM,w0=513.5,508.,216.,8.5; k3=3; Y3,X3=(np.mgrid[:H*k3,:W*k3]+.5)/k3-.5; rr=np.hypot(X3-ccx,Y3-ccy); th=np.arctan2(Y3-ccy,X3-ccx); g45=np.pi/4; t3=(th-np.round(th/g45)*g45)*RM; L3=w0+23.7; zona=(rr>183)&(rr<245)
d3=np.hypot(rr-RM,np.maximum(L3-np.abs(t3),0)); pe=(1-(rr-RM)/np.maximum(d3,1e-6))/2; d2=19.7+pe*3.8; d1=23.7+pe*3.8; CO=np.median(r[(np.abs(r-np.array([248,110,84])).sum(-1)<30)],0); q3=np.clip((rr-196)/3,0,1)[...,None]; q3=np.where((np.abs(t3)>w0+6)[...,None],(rr>RM)[...,None],q3); fundo3=li*q3+creme*(1-q3)
cor3=np.where((d3<4.5)[...,None],li,np.where((d3<8)[...,None],E_,np.where((d3<d2)[...,None],CO,np.where((d3<d1)[...,None],E_,fundo3)))); big=np.repeat(np.repeat(r,k3,0),k3,1); big[zona]=cor3[zona]; r=big.reshape(H,k3,W,k3,3).mean((1,3)); F=np.where((al<1)[...,None],F,r)
b=nd.binary_dilation(b,iterations=1); aB=b.astype(float); borda=nd.binary_dilation(b,iterations=1)&~nd.binary_erosion(b,iterations=2); v=r.sum(-1); aB[borda]=np.clip((li.sum()-v[borda])/(li.sum()-110),0,1)
P=np.where((aB[...,None]>.02)&(aB[...,None]<1),np.array([43,35,30.]),r); bact=Image.fromarray(np.dstack([P,aB*255]).round().astype('uint8'))
F[nd.binary_dilation(b,iterations=3)]=li; cell=Image.fromarray(np.dstack([F,al*255]).round().astype('uint8'))
C=Image.new('RGBA',(W+120,H+120)); C.alpha_composite(cell,(120,0)); dx,dy=-176,186; q=np.argwhere(aB>0); y0,x0=q.min(0); y1,x1=q.max(0)+1; C.alpha_composite(bact.crop((x0,y0,x1,y1)),(120+x0+dx,y0+dy))
C=C.crop(C.getbbox()); C.save('bio-d065-c.png'); print(C.size); z=Image.new('RGBA',C.size,'#23501F'); z.alpha_composite(C); z.convert('RGB').resize((C.width*2//3,C.height*2//3)).save('z3.jpg',quality=90)
