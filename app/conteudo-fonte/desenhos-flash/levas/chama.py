# qui-d067: o fogo encostava no átomo; a latinha com a chama (peça gerada) desceu, e o pedaço do anel que ela tapava é a continuação do próprio anel, tirada do trecho ao lado.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('qui-d067.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; fundo=np.median(r[:12].reshape(-1,3),0); dif=np.abs(r-fundo).sum(2)>110
cx=cy=0.; cr=(r.min(2)>185)&(r[...,0]>225); ys,xs=np.nonzero(cr&(Y<760)); cx=(xs.min()+xs.max())/2; cy=ys.min()+(xs.max()-xs.min())/2
def raio(t):
    for q in np.arange(390,250,-.25):
        y,x=cy+q*np.sin(t),cx+q*np.cos(t)
        if dif[int(round(y)),int(round(x))]: return q
for _ in range(4):
    A=[(cx+raio(np.radians(a))*np.cos(np.radians(a)),cy+raio(np.radians(a))*np.sin(np.radians(a))) for a in list(range(20,66,5))+list(range(115,300,5))]; A=np.array(A); M=np.c_[A,np.ones(len(A))]; q_=np.linalg.lstsq(M,(A**2).sum(1),rcond=None)[0]; cx,cy=q_[0]/2,q_[1]/2
ta,tb=np.radians(77.5),np.radians(102.5); ra,rb=raio(ta),raio(tb); print('centro',cx,cy,'raios',ra,rb,[round(raio(np.radians(a)),1) for a in(20,40,60,120,140,160,200,250,300)])
vd=(r[...,1]>195)&(r[...,0]<150)&(r[...,2]<150)&(Y>cy+200)&(np.abs(X-cx)<160); vd=nd.binary_fill_holes(nd.binary_closing(vd,iterations=7)); d=nd.distance_transform_edt(~vd)
t=np.arctan2(Y-cy,X-cx); q=np.hypot(Y-cy,X-cx); u=np.clip((t-ta)/(tb-ta),0,1); ro=ra+(rb-ra)*u; anel=(t>ta)&(t<tb)&(q<ro+6)&(q>ro-46)
w=6.0; chama=np.clip(w-d+.5,0,1); fio=np.median(r[(r.sum(2)<120)],0); base=np.hypot(Y-cy,X-cx)>ro+3; lata=dif&base&(Y>cy+ra-10)&((np.abs(X-cx)<250)); lata=nd.binary_closing(lata,iterations=1); a=np.maximum(chama,nd.gaussian_filter(lata.astype(float),.6)*(lata|nd.binary_dilation(lata)))
o=r.copy(); z=(nd.binary_dilation(a>0,iterations=3))&(Y>cy+150); o[z]=fundo; o[(np.abs(X-cx)<70)&(Y>cy+215)&(q<ro-34)]=fundo
qa=q*ra/ro; P=np.stack([nd.map_coordinates(r[...,i],[cy+qa*np.sin(ta),cx+qa*np.cos(ta)],order=1) for i in range(3)],-1); za=anel&nd.binary_dilation(z,iterations=3); o[za]=P[za]
# o anel embaixo é redesenhado inteiro entre 62 e 118 graus, com os raios medidos dos dois lados, para não sobrar emenda
def bordas(t):
    q_=np.arange(270,360,.25); v=np.stack([nd.map_coordinates(r[...,i],[cy+q_*np.sin(t),cx+q_*np.cos(t)],order=1) for i in range(3)],-1); cl=v.min(1)>150; k_=np.nonzero(cl)[0]; esc=(v.sum(1)<230); e_=np.nonzero(esc)[0]; return q_[e_[0]],q_[k_[0]],q_[k_[-1]],q_[e_[-1]]
AN=[a for a in list(range(28,70,3))+list(range(111,152,3))]; B=np.array([bordas(np.radians(a)) for a in AN]); Mx=np.c_[np.ones(len(AN)),np.cos(np.radians(AN)),np.sin(np.radians(AN))]; cf=np.linalg.lstsq(Mx,B,rcond=None)[0]; print('resto',np.abs(Mx@cf-B).max(0).round(2))
R4=cf[0]+np.cos(t)[...,None]*cf[1]+np.sin(t)[...,None]*cf[2]; rampa=(np.abs(t-np.pi/2)<np.radians(26)).astype(float); cre=np.median(r[(np.abs(q-(B[0,1]+B[0,2])/2)<4)&(np.abs(t-np.radians(45))<.3)],0)
fx=lambda a,b:np.clip(q-a+.5,0,1)*np.clip(b-q+.5,0,1); w0=fx(R4[...,0]-.6,R4[...,3]+.6)*rampa; w1=fx(R4[...,1],R4[...,2])*rampa; lim_=(q>R4[...,0]-9)&(q<R4[...,3]+9)&(rampa>=1); o[lim_]=fundo; o=o*(1-w0[...,None])+fio*w0[...,None]; o=o*(1-w1[...,None])+cre*w1[...,None]
S=84; r=np.where(((d>1.2)&(d<w+2)&(chama>0)&(Y<cy+ra+40))[...,None],fio,r); N=np.tile(fundo,(H+S+10,W,1)); N[:H]=o; A=a[...,None]; N[S:S+H]=N[S:S+H]*(1-A)+r*A
Image.fromarray(N.round().clip(0,255).astype('uint8')).save('qui-d067-c.png')
