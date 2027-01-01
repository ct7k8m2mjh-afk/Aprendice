# fis-d071 e qui-d066 sem a pista que entregava a resposta (os termômetros iguais; a camada que não se mistura). Com as próprias peças.
from PIL import Image
from scipy import ndimage as nd
import numpy as np
def salva(a,nome):
    im=Image.fromarray(a); bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop(bb); t=Image.new('RGBA',(im.width+16,im.height+16)); t.paste(im,(8,8))
    if t.height>420: t=t.resize((round(t.width*420/t.height),420),Image.LANCZOS)
    t.save(nome,quality=90,method=6); print(nome,t.size)
# gás: saem os dois termômetros e o risco laranja; os cilindros ficam mais perto
a=np.array(Image.open('fis-d071.webp').convert('RGBA')); c=a[...,:3].astype(int); W=a.shape[1]
lar=(c[...,0]>200)&(c[...,1]>110)&(c[...,1]<190)&(c[...,2]<130)&(a[...,3]>0); l,n=nd.label(nd.binary_opening(lar,structure=np.ones((9,3)))); risco=nd.binary_dilation(l>0,iterations=3)&~((abs(c[...,0]-c[...,2])<45)&(a[...,3]>200))
colunas=nd.binary_dilation(risco.sum(0)>40,iterations=2); lx,nx=nd.label(colunas); ant=a.copy(); bola=nd.binary_dilation((c[...,2]>215)&(c[...,0]<200)&(a[...,3]>200),iterations=6)&~lar
# o cilindro é simétrico: onde o risco passava, a boca e o fundo vêm do lado direito do primeiro cilindro, espelhado; no êmbolo fica o que já havia
CIL=[(13,216),(407,610)]; E0,E1=CIL[0]; EMB=[(84,140),(195,250)]
for (x0,x1),(e0,e1) in zip(CIL,EMB):
    for x in np.where(colunas)[0]:
        if not x0<=x<x1: continue
        esp=ant[:,E1-1-(x-x0)]; n_=np.zeros_like(a[:,x]); n_[:66]=esp[:66]; n_[362:]=esp[362:]
        fica=bola[:,x]|((np.arange(len(a))>=e0)&(np.arange(len(a))<e1)&~lar[:,x]); n_[fica]=ant[fica,x]; a[:,x]=n_
col=(a[...,3]>40).any(0); l,n=nd.label(col); fx=[(s[0].start,s[0].stop) for s in nd.find_objects(l)]; print('faixas',fx)
cil=[f for f in fx if f[1]-f[0]>150]; p=[a[:,x0:x1] for x0,x1 in cil]; vao=92; N=np.zeros((a.shape[0],p[0].shape[1]+vao+p[1].shape[1],4),a.dtype); N[:,:p[0].shape[1]]=p[0]; N[:,-p[1].shape[1]:]=p[1]; salva(N,'novo-fis-d071.webp')
# octanol: o copo fica só com água; some a camada de cima
b=np.array(Image.open('qui-d066.webp').convert('RGBA')); d=b[...,:3].astype(int); w=np.array([156,215,240]); 
azul=(abs(d-w).sum(-1)<60); ys,xs=np.where(azul); x0,x1=xs.min(),xs.max(); bege=(d[...,0]>205)&(d[...,1]>195)&(d[...,2]>150)&(d[...,2]<205)&(b[...,3]>200); bege[:,:x0]=False; bege[:,x1+1:]=False
l,n=nd.label(bege); t=np.bincount(l.ravel()); g=[k for k in np.argsort(-t) if k][:2]; topo,faixa=sorted(g,key=lambda k:np.where(l==k)[0].min())
mt=nd.binary_dilation(l==topo,iterations=1); mf=nd.binary_dilation(l==faixa,iterations=1); N=b.copy()
# a superfície vira água (um azul mais claro) e a faixa, água; some a linha curva que separava as duas
def tinge(m,novo):
    velho=np.median(d[l==(topo if m is mt else faixa)],0); f=np.clip(d.sum(-1)/velho.sum(),0,1.05)[...,None]; N[...,:3]=np.where(m[...,None],(np.array(novo)*f).clip(0,255),N[...,:3])
tinge(mt,(190,229,245)); tinge(mf,(155,217,242))
parede=lambda y:(553.5+(y-150)*.118,770.5-(y-150)*.118); fim={}
for x in range(550,775):
    q=np.where(l[:,x]==topo)[0]
    if len(q): fim[x]=q.max()
for x in range(553,773):
    yt=fim.get(x,fim[min(fim,key=lambda v:abs(v-x))])+6
    for y in range(yt,188):
        x0,x1=parede(y)
        if x0+2.6<x<x1-1.6: N[y,x,:3]=(155,217,242)
salva(N,'novo-qui-d066.webp')
# hemácias: sai a terceira, estourada (a resposta "rompimento das hemácias" vale como certa); ficam a água entrando e a célula inchada, com espaços iguais
h=np.array(Image.open('bio-d001.webp').convert('RGBA')); K=h.shape[1]/1500; z=lambda v:round(v*K); o=h.copy()
y0,y1=z(232),z(640)
med=lambda y,u,v:np.median(h[y,z(u):z(v)],0)
for y in range(y0,y1): o[y,z(140):z(168)]=med(y,112,136); o[y,z(168):z(1400)]=np.median(np.vstack([h[y,z(480):z(545)],h[y,z(1392):z(1410)]]),0)
for u,v in ((140,168),(168,1400)): o[y0:y1,z(u):z(v)]=nd.gaussian_filter1d(o[y0:y1,z(u):z(v)].astype(float),4,axis=0)
def poe(x0,x1,nx):
    pc=h[y0:y1,z(x0):z(x1)]; e=nd.binary_fill_holes(nd.binary_closing(pc[...,:3].astype(int).sum(-1)<330,iterations=1))|((pc[...,0]>150)&(pc[...,1]<140)); e=nd.binary_dilation(nd.binary_opening(e),iterations=1)
    f=nd.gaussian_filter(e.astype(float),.6)[...,None]; w=pc.shape[1]; al=o[y0:y1,z(nx):z(nx)+w].astype(float); o[y0:y1,z(nx):z(nx)+w]=(pc*f+al*(1-f)).astype('uint8')
poe(138,474,300); poe(552,908,846); salva(o,'novo-bio-d001.webp')
