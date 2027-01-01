# Quatro desenhos de Química montados só com peças já geradas (bolas, varetas, balança, setas de outros desenhos), sem gastar crédito.
from pecas import *
import math
d49,d53,d12,d54,d26=(abre(k) for k in('qui-d049','qui-d053','qui-d012','mat-d054','qui-d026'))
def bola(im,c,r):
    x,y=c; s=r+3; q=im[round(y-s):round(y+s)+1,round(x-s):round(x+s)+1].copy(); yy,xx=np.mgrid[:q.shape[0],:q.shape[1]]; D=np.hypot(xx-(x-round(x-s)),yy-(y-round(y-s)))
    q[...,3]=np.minimum(q[...,3],np.clip(r-D+.5,0,1)*255); q[D>r-1.5,:3]=(43,35,30); return q,r
def cor(q,de,para): # troca a cor da bola, guardando a sombra e o contorno
    im,r=q; o=im.copy(); esc=np.array([43,35,30.]); v=np.array(de,float)-esc; t=np.clip(((o[...,:3]-esc)@v)/(v@v),0,1.06)[...,None]; o[...,:3]=esc+t*(np.array(para,float)-esc); return o,r
def centro(im,x,y,r): # acerta o centro e o raio pela área opaca ligada à bola: o maior disco que cabe
    return (x,y),r
VERM,CINZ,AZUL,BRAN=(bola(d49,c,r) for c,r in(((273,74),54),((276,245),54.5),((153,345),54.5),((52,287),32)))
CL=cor(BRAN,(245,238,214),(214,222,104)); CARB=bola(d53,(76,126),57)
def po(T,b,c,R):
    im,r=b; k=R/r; h,w=im.shape[:2]; T.peca(im,c[0]-w*k/2,c[1]-h*k/2,w*k,h*k)
VE=perfil(d53,(106,210),(168,-66)); VC=perfil(d49,(349,292),(-95,149))
def grava(T,n):
    a=T.a.copy(); al=a[...,3:]; a[...,:3]=np.where(al>0,a[...,:3]*255/np.maximum(al,1e-3),0); im=Image.fromarray(a.clip(0,255).round().astype('uint8')); im=im.crop(im.getbbox()); im.save(n); print(n,im.size)
# --- qui-d076: duas correntes em zigue-zague, o átomo diferente no meio
E=2; T=Tela(560*E,470*E); R=47*E; dx,dy=108*E,72*E
for oy,b in((60*E,VERM),(290*E,AZUL)):
    P=[(60*E+i*dx,oy+(dy if i%2 else 0)) for i in range(5)]
    for p,q in zip(P,P[1:]): T.risco([p,q],VE,E*.86)
    for i,p in enumerate(P): po(T,b if i==2 else CARB,p,R)
grava(T,'qui-d076-c.png')
# --- seta curva (qui-d012) e seta reta (qui-d026)
l,n=nd.label(d12[...,3]>60); k=l[round(523-430):round(524-430)+1,300:312]; k=np.bincount(k[k>0]).argmax(); sc=d12.copy(); sc[~nd.binary_dilation(l==k,iterations=2),3]=0; ys,xs=np.nonzero(sc[...,3]>20); sc=sc[ys.min():ys.max()+1,xs.min():xs.max()+1]; print('seta curva',sc.shape)
l,n=nd.label(d26[...,3]>60); k=l[209,300]; sr=d26.copy(); sr[l!=k,3]=np.where(nd.binary_dilation(l==k,iterations=1)[l!=k],sr[l!=k,3],0); ys,xs=np.nonzero(sr[...,3]>20); sr=sr[ys.min():ys.max()+1,xs.min():xs.max()+1]; print('seta reta',sr.shape)
def lisa(im,cor,k=6,s=.55): # contorno liso: o recorte pequeno é ampliado, suavizado e só então preenchido
    m=np.pad(nd.binary_fill_holes(np.pad(im[...,3]>90,2)),4).astype(float); u=nd.gaussian_filter(nd.zoom(m,k,order=1),k*s); a=np.clip((u-.45)*k*1.2+.5,0,1); a=np.array(Image.fromarray((a*255).astype('uint8')).resize((m.shape[1]*3,m.shape[0]*3),Image.LANCZOS)).astype(float); return np.dstack([np.full_like(a,c) for c in cor]+[a])
def gira(im,g,k=1.,esp=False):
    q=im.copy(); q[...,:3]*=q[...,3:]/255; q=Image.merge('RGBA',[Image.fromarray(q[...,i].clip(0,255).astype('uint8')) for i in range(4)])
    if esp: q=q.transpose(Image.FLIP_LEFT_RIGHT)
    q=q.resize((round(q.width*k*2),round(q.height*k*2)),Image.LANCZOS).rotate(g,Image.BICUBIC,expand=True); q=q.resize((q.width//2,q.height//2),Image.LANCZOS); o=np.array(q).astype(float); o[...,:3]=o[...,:3]*255/np.maximum(o[...,3:],1); return o.clip(0,255)
def pm(T,im,c): T.peca(im,c[0]-im.shape[1]/2,c[1]-im.shape[0]/2,im.shape[1],im.shape[0])
# --- qui-d077: propeno; o H chega ao carbono que tem dois H, o Cl ao outro
T=Tela(560*E,520*E); z=lambda x,y:(x*E,y*E); C1,C2,C3=z(182,300),z(312,300),z(384,418); u=lambda c,g,L:(c[0]+L*E*math.cos(math.radians(g)),c[1]+L*E*math.sin(math.radians(g)))
for s in(-14,14): T.risco([(C1[0],C1[1]+s*E),(C2[0],C2[1]+s*E)],VE,E*.72)
T.risco([C2,C3],VE,E*.86); H=[(C1,u(C1,232,84)),(C1,u(C1,128,84)),(C2,u(C2,-52,84)),(C3,u(C3,-22,80)),(C3,u(C3,58,80)),(C3,u(C3,142,80))]
for a,b in H: T.risco([a,b],VC,E*.95)
for c in(C1,C2,C3): po(T,CARB,c,46*E)
for a,b in H: po(T,BRAN,b,26*E)
po(T,BRAN,z(168,66),26*E); po(T,CL,z(298,52),40*E)
TS=(58,38,27); sc3=lisa(sc,TS); sd=gira(sc3,-112,1.25*E/3); pm(T,sd,z(179,170)); sd=gira(sc3,-112,1.25*E/3); pm(T,sd,z(309,170)); grava(T,'qui-d077-c.png')
# --- qui-d070: balança (lado direito de mat-d054 e o espelho dele), sem as bolinhas amarelas
m=d54[:,:482].copy(); X=243.5; dir_=m[:,244:482].copy()
cx=381.5-244
def sobe(im):
    q=im.copy(); q[...,:3]*=q[...,3:]/255; q=np.stack([np.array(Image.fromarray(q[...,k].astype('float32')).resize((im.shape[1]*E,im.shape[0]*E),Image.BICUBIC)) for k in range(4)],-1).clip(0,255); q[...,:3]=np.where(q[...,3:]>1,q[...,:3]*255/np.maximum(q[...,3:],1),0).clip(0,255); return q
dg=sobe(dir_); yy,xx=(np.mgrid[:420*E,:238*E]+.5)/E; rz=np.sqrt(np.clip(1-((xx-cx)/86.)**2,0,1)); 
med=[(x,236+int(np.argmin(dir_[236:252,x,:3].sum(-1)+(dir_[236:252,x,3]<200)*999))) for x in (64,68,71,74,76,199,202,205,208)]; print('beirada de trás medida',med,[round(float(251.5-12.3*np.sqrt(1-((x-cx)/86)**2)),1) for x,_ in med])
e_=np.polyfit([np.log(np.sqrt(1-((x-cx)/86)**2)) for x,_ in med],[np.log((251.5-y)/12.3) for x,y in med],1); print(e_); tras=251.5-12.3*np.maximum(rz,1e-6)**max(e_[0],.5)*min(np.exp(e_[1]),1.0); frente=252.+15.6*rz
amb=dir_[252,72,:3]; print('cor de dentro',amb); K_=np.array([38,30,38.])
# por dentro do prato: some a fila de bolinhas amarelas, volta a cor de dentro e a beirada de trás
reg=np.clip((xx-76)*E,0,1)*np.clip((200-xx)*E,0,1)*(yy>225)*(yy<frente+1); p=dg.copy(); a=np.clip((yy-tras+1.7)*E,0,1); fio=np.clip((1.7-np.abs(yy-tras))*E,0,1)[...,None]; novo=np.dstack([K_*fio+amb*(1-fio),a*255]); p=np.where((reg>0)[...,None],novo,p)
# a bacia, com a beirada da frente, fica por cima das bolas
bacia=dg.copy(); bacia[...,3]*=np.clip((yy-frente+1.7)*E,0,1)*(yy<300)*(np.abs(xx-cx)<84)
def lado(pares):
    T=Tela(238*E,420*E); g=lambda im:T.peca(im,0,0,238*E,420*E); g(p); w=sum(2*max(r1,r2) for (_,r1),(_,r2) in pares)+14*(len(pares)-1); x=cx-w/2
    for (b1,r1),(b2,r2) in pares: # (em cima, embaixo)
        m_=max(r1,r2); y=264-r2; po(T,b1,((x+m_)*E,(y-r2-r1+1.5)*E),r1*E); po(T,b2,((x+m_)*E,y*E),r2*E); x+=2*m_+14
    g(bacia); return T.a
br,cl=(BRAN,18),(CL,26); Dm=lado([(br,cl),(br,cl)]); Em=lado([(cl,cl),(br,br)]); Em=Em[:,::-1]
# as bolas do lado esquerdo não se espelham (o brilho fica sempre à esquerda): o lado esquerdo é montado de novo com a luz certa
def lado_esq(pares):
    global p,bacia; gp,gb=p,bacia; T=Tela(238*E,420*E); T.peca(gp[:,::-1].copy(),0,0,238*E,420*E); c2=237-cx-6; w=sum(2*max(r1,r2) for (_,r1),(_,r2) in pares)+14*(len(pares)-1); x=c2-w/2
    for (b1,r1),(b2,r2) in pares: m_=max(r1,r2); y=264-r2; po(T,b1,((x+m_)*E,(y-r2-r1+1.5)*E),r1*E); po(T,b2,((x+m_)*E,y*E),r2*E); x+=2*m_+14
    T.peca(gb[:,::-1].copy(),0,0,238*E,420*E); return T.a
Em=lado_esq([(br,br),(cl,cl)]); T=Tela(476*E,420*E); T.a=np.concatenate([Em,Dm],1); grava(T,'qui-d070-c.png')
# --- qui-d068: a esfera de qui-d012 sem o buraco tracejado e sem o brilho em arco; a menor tem 60% da largura, com o mesmo traço
c,(rx,ry)=(173.5,230.),(155.5,162.5); e=d12[60:400,10:340].copy(); cy0,cx0=c[1]-60,c[0]-10; Y,X=np.mgrid[:e.shape[0],:e.shape[1]]; rr=np.hypot((X-cx0)/rx,(Y-cy0)/ry); th=np.degrees(np.arctan2((Y-cy0)/ry,(X-cx0)/rx))
def de(ang): return np.stack([nd.map_coordinates(e[...,k],[cy0+rr*ry*np.sin(np.radians(ang)),cx0+rr*rx*np.cos(np.radians(ang))],order=1) for k in range(4)],-1)
f=(th>-57)&(th<-27)&(rr>.72)&(rr<1.15); e2=de(th-26); base=np.median(e[int(cy0)-30:int(cy0)+30,int(cx0)-30:int(cx0)+30,:3].reshape(-1,3),0); e=np.where(f[...,None],e2,e); 
# a sombra de baixo, à direita, afina até sumir na beirada, no lugar onde estava o buraco
som=np.median(e[int(cy0+.6*ry):int(cy0+.66*ry),int(cx0+.66*rx):int(cx0+.7*rx),:3].reshape(-1,3),0); lado_=lambda g:next((q for q in np.arange(.6,.95,.005) if nd.map_coordinates(e[...,:3].sum(-1),[[cy0+q*ry*np.sin(np.radians(g))],[cx0+q*rx*np.cos(np.radians(g))]],order=1)[0]<(som.sum()+base.sum())/2),.95); r8=lado_(-4); print('sombra',som,'base',base,'raio em -4',r8)
zz=(th>-60)&(th<-4)&(rr<.96); lim_=r8+(1.0-r8)*np.clip((-4-th)/44,0,1)**1.0; mix=np.clip((rr-lim_)*rx+.5,0,1)[...,None]; e[zz,:3]=(som*mix+base*(1-mix))[zz]
br_=(rr<.945)&(e[...,:3].sum(-1)>base.sum()+14)&((X<cx0+20)&(Y<cy0+10)); br_=nd.binary_dilation(br_,iterations=4)&(rr<.95); e[br_,:3]=base
e[rr>1.06,3]=0
def esfera(R): # disco sem contorno + contorno de 3,2 px na escala final; o brilho é um só, curto, como o das bolas de qui-d049
    k=R*E/rx; h=e.copy(); h[rr>.975]=0; T=Tela(round(2*R*E+90),round(2*R*E*ry/rx+90)); cc=(T.W/2,T.H/2); miolo=np.where((rr>.9)[...,None],0,0)
    g=e.copy(); pr=rr>.955; g2=np.stack([nd.map_coordinates(e[...,j],[cy0+.945*ry*np.sin(np.radians(th)),cx0+.945*rx*np.cos(np.radians(th))],order=1) for j in range(3)],-1); g[pr,:3]=g2[pr]; g[...,3]=np.clip((1.0-rr)*rx+.5,0,1)*255
    ky=k*rx/ry; T.peca(g,cc[0]-cx0*k,cc[1]-cy0*ky,g.shape[1]*k,g.shape[0]*ky); yy_,xx_=np.mgrid[:T.H,:T.W]; D=np.hypot(xx_-cc[0],yy_-cc[1]); a=np.clip(1.9*E-np.abs(D-R*E+1.5*E)+.5-.4*E,0,1)*255; T.por(np.dstack([a*v/255 for v in(43,35,30)]+[a]))
    u_=((xx_-cc[0])+(yy_-cc[1]))/1.414/(R*E); v_=((xx_-cc[0])-(yy_-cc[1]))/1.414/(R*E); a=np.clip((1-np.hypot((u_+.72)/.10,v_/.21))*R*E*.1,0,1)*.38*255; T.por(np.dstack([a]*4)); return T.a
def cola(T,a,c):
    o_=np.argwhere(a[...,3]>0); (y0,x0),(y1,x1)=o_.min(0),o_.max(0)+1; y,x=round(c[1]-a.shape[0]/2)+y0,round(c[0]-a.shape[1]/2)+x0; z=np.zeros_like(T.a); z[y:y+y1-y0,x:x+x1-x0]=a[y0:y1,x0:x1]; T.por(z)
T=Tela(480*E,450*E); G,M=z(140,178),z(386,346); cola(T,esfera(128),G); cola(T,esfera(77),M)
sc2=lisa(sc,TS); sr2=lisa(sr,TS,s=.9)
ELET=bola(d12,(411,46),19.5); po(T,ELET,z(360,42),26*E); pm(T,gira(sc2,-4,1.05*E/3),z(283,66)); g=math.degrees(math.atan2(M[1]-G[1],M[0]-G[0])); uu=np.array([math.cos(math.radians(g)),math.sin(math.radians(g))]); d0=128+12; d1=np.hypot(M[0]-G[0],M[1]-G[1])/E-77-12; pm(T,gira(sr2,-g,(d1-d0)/sr.shape[1]*E/3),np.array(G)+uu*(d0+d1)/2*E); grava(T,'qui-d068-c.png')
