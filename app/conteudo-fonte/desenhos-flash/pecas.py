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
# no êmbolo, o brilho apagava o contorno: o contorno também vem espelhado do lado direito do mesmo cilindro
for (x0,x1),(e0,e1) in zip(CIL,EMB):
    for x in np.where(colunas)[0]:
        if not x0<=x<x1: continue
        e=ant[:,x1-1-(x-x0)]; m=np.zeros(len(a),bool); m[e0-3:e1+3]=True; m&=(e[...,3]>60)&(e[...,:3].astype(int).sum(-1)<345); a[m,x]=e[m]
# a bolinha encostada no risco, no segundo cilindro, é trocada por uma cópia da do meio
q=a[...,:3].astype(int); az=(q[...,2]>215)&(q[...,0]<200)&(a[...,3]>200); lz,_=nd.label(az); bs=[o for k,o in enumerate(nd.find_objects(lz),1) if (lz==k).sum()>600]; cen=[((o[0].start+o[0].stop-1)/2,(o[1].start+o[1].stop-1)/2) for o in bs]; dois=sorted([c_ for c_ in cen if c_[1]>400])
alvo=min(dois[:2],key=lambda v:v[1]); meio=sorted(dois)[2]; RB=25; yy,xx=np.mgrid[-RB:RB+1,-RB:RB+1]; disco=np.hypot(yy,xx)<=24
ay,ax=int(round(alvo[0])),int(round(alvo[1])); my,mx=int(round(meio[0])),int(round(meio[1])); print('bolas',cen,'troca',alvo,'pela',meio)
src=a[my-RB:my+RB+1,mx-RB:mx+RB+1].copy(); dst=a[ay-RB:ay+RB+1,ax-RB:ax+RB+1]; dst[disco]=src[disco]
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
# os dois cantos da água: o azul vai até o contorno e somem os toquinhos da linha antiga
for y in range(128,186):
    x0,x1=parede(y)
    for x in list(range(int(x0)+2,int(x0)+14))+list(range(int(x1)-13,int(x1)-1)):
        v=N[y,x,:3].astype(int); yt=fim.get(x,0)+5
        if y>yt and ((v[0]>200 and v[2]<235) or (v.sum()<420 and y>=158 and x0+3<x<x1-2)): N[y,x,:3]=(155,217,242)
for y in range(150,188):
    e_,d_=558+(y-190)*.107,766-(y-190)*.108
    for x in list(range(int(e_)-1,int(e_)+16))+list(range(int(d_)-15,int(d_)+2)):
        if e_+1.7<x<d_-1.7 and y>fim.get(x,0)+5: N[y,x,:3]=(155,217,242)
# a cadeia tinha 11 carbonos (10 curvas e a ponta); o octan-1-ol tem 8: ficam 7 curvas e a ponta
X0=124; coluna=np.where(N[:330,X0,3]>120)[0]; coluna=coluna[coluna>250]; yc=(coluna.min()+coluna.max())/2; re=(coluna.max()-coluna.min()+1)/2; E=8
from PIL import ImageDraw
P=Image.new('RGBA',(60*E,60*E)); dd=ImageDraw.Draw(P); cz=tuple(int(v) for v in np.median(N[int(yc)-2:int(yc)+3,X0:X0+6,:3].reshape(-1,3),0)); esc_=tuple(int(v) for v in N[coluna.min()+1,X0,:3])
dd.ellipse([(30-re)*E,(30-re)*E,(30+re)*E,(30+re)*E],fill=esc_+(255,)); ri=re-3.2; dd.ellipse([(30-ri)*E,(30-ri)*E,(30+ri)*E,(30+ri)*E],fill=cz+(255,)); P=P.resize((60,60),Image.LANCZOS)
mol=N[:,:470].copy(); copo=N[:,470:].copy(); mol[:,:X0]=0; mol[310:,:200]=0; base=Image.new('RGBA',(470,N.shape[0])); base.alpha_composite(P,(X0-30,int(round(yc))-30)); corte=Image.fromarray(mol); base.alpha_composite(corte); mol=np.array(base)
mol=mol[:,X0-14:]; desce=46; M=np.zeros_like(mol); M[desce:]=mol[:-desce]; salva(np.hstack([M,copo]),'novo-qui-d066.webp')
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
