# mat-d070, mat-d075 e mat-d076, montados só com peças já geradas (barras, aro, quadrados, seta, mão com lápis de outros desenhos), sem gastar crédito.
from pecas import *
from PIL import ImageDraw
import math
BR=(43,39,34)
def esc(p,k): return (p[0]/k,p[1],p[2])
AR=perfil(d31,(209+194.7,209.5),(1,0))
def arco(c,R,a0,a1,n=160): return [(c[0]+R*math.cos(math.radians(a)),c[1]-R*math.sin(math.radians(a))) for a in np.linspace(a0,a1,n)]
coral,azul,amar,creme=(244,121,96),(126,202,230),(246,211,69),(244,236,207)
# --- 070
T=Tela(430,430); c=(215,215); R=195; V=arco(c,R,112,112,1)[0]; A=arco(c,R,222,222,1)[0]; B=arco(c,R,318,318,1)[0]
T.risco(arco(c,R,-42,222),AR); T.risco(arco(c,R,222,318),CO,1.15)
# cunha no vértice
a1=math.atan2(-(A[1]-V[1]),A[0]-V[0]); a2=math.atan2(-(B[1]-V[1]),B[0]-V[0]); r=62
w=[V]+[(V[0]+r*math.cos(t),V[1]-r*math.sin(t)) for t in np.linspace(a1,a2,40)]
T.pol(w,BR); w2=[V]+[(V[0]+(r-3)*math.cos(t),V[1]-(r-3)*math.sin(t)) for t in np.linspace(a1,a2,40)]; T.pol(w2,amar)
T.risco([A,V],AZ); T.risco([B,V],AZ); 
for p in (V,A,B): T.ponto(p,12,creme)
print('070 ângulo',round(abs(math.degrees(a2-a1)),1),'arco 96'); T.grava('mat-d070-c.png')
# --- 075 / 076 quadrados do d007
Q={}
al=d07[...,3]>128; l,n=nd.label(al); 
for i,s in enumerate(nd.find_objects(l)):
    h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
    if h>100 and w>100: 
        q=d07[s].copy(); k=tuple(q[h//2,w//2,:3].round()); nome='coral' if k[2]<130 and k[1]<150 else 'azul' if k[2]>200 else 'amar'; Q.setdefault(nome,q)
print({k:v.shape for k,v in Q.items()})
def cel(T,n,x,y,w,h): T.peca(Q[n],x,y,w,h)
T=Tela(640,470); s=104; gp=6; yb=462
def grade(T,x,y,M):
    for i,l_ in enumerate(M):
        for j,n_ in enumerate(l_): cel(T,n_,x+j*(s+gp),y+i*(s+gp),s,s)
grade(T,8,yb-2*s-gp,[['azul']*3,['coral']*3]); grade(T,8+3*(s+gp)+44,yb-3*s-2*gp,[['azul','coral']]*3)
# seta do d011 virada amarela
d11=abre('mat-d011'); l,n=nd.label(d11[...,3]>128); bx=max(nd.find_objects(l),key=lambda b:(b[1].stop-b[1].start) if b[0].start<30 else 0)
st=d11[bx].copy(); 
lab=l[bx]==l[bx][np.nonzero(l[bx])[0][0],np.nonzero(l[bx])[1][0]]
T2=st; 
def troca(im,de,para,esc=(43,35,30)):
    de,para,esc=map(lambda v:np.array(v,float),(de,para,esc)); v=de-esc; t=np.clip(((im[...,:3]-esc)@v)/(v@v),0,1.05)[...,None]; o=im.copy(); o[...,:3]=esc+t*(para-esc); return o
sel=l[bx]==np.bincount(l[bx].ravel())[1:].argmax()+1; st[~nd.binary_dilation(sel,iterations=2),3]=0
se=np.pad(troca(st,(244,112,88),amar),((5,5),(5,5),(0,0))); dt=nd.distance_transform_edt(se[...,3]<=128); k_=se.shape[1]/370; f_=np.clip((1.7*k_-dt)+.5,0,1); base=np.dstack([np.full_like(f_,c) for c in BR]+[f_*255]); T.peca(base,120-5/k_,6-5/k_,370+10/k_,112+10/k_); T.peca(se,120-5/k_,6-5/k_,370+10/k_,112+10/k_)
for cx,cy in((8+52,yb-2*s-gp+52),(8+3*(s+gp)+44+52,yb-3*s-2*gp+52)): T.ponto((cx,cy),17,amar)
T.grava('mat-d075-c.png')
# --- mat-d076: a mão com o lápis de mat-d073, recortada lisa; a folha refeita com a cor e o contorno dela; os quadrados de mat-d007
TR=np.array([43,30,24.])
im=Image.open(P+'mat-d073.webp').convert('RGBA'); a=np.array(im).astype(int)
poly=[(697,668),(706,600),(716,566),(690,530),(680,470),(682,372),(715,320),(775,205),(880,180),(905,170),(975,15),(1022,35),(960,172),(1015,152),(1012,140),(1100,62),(1112,68),(1230,240),(1150,310),(1118,296),(1040,410),(905,505),(900,545),(880,560),(845,585),(800,598),(770,590),(745,620)]
m=Image.new('L',(im.width*4,im.height*4),0); ImageDraw.Draw(m).polygon([(x*4/3,y*4/3) for x,y in poly],fill=255); m=np.array(m.resize(im.size,Image.LANCZOS))>100
r,g,b,al=[a[...,k] for k in range(4)]
fundo=(al<128)|((r>185)&(g>185)&(b>170))|((abs(r-248)<14)&(abs(g-232)<16)&(abs(b-148)<30))|((r>225)&(abs(g-105)<45)&(abs(b-90)<45)) # papel, sombra, amarelo e coral do triângulo
fora=~m; l,n=nd.label(fundo|fora); k=np.zeros_like(m); k[l==l[0,0]]=True
q=m&~k
l2,n2=nd.label(q); t=nd.sum(q,l2,range(1,n2+1)); q=l2==(1+np.argmax(t))
coral=(r>215)&(g<160)&(g>60)&(b<g+6)&(r-g>75)&(b<140)&~((g>140)); coral=nd.binary_dilation(coral&(np.mgrid[:a.shape[0],:a.shape[1]][0]>150),iterations=1)&(r>150)
mao=a.copy(); mao[...,3]=np.where(q&~coral,al,0);
M=mao.astype(float); K=3
def sobe(v): return np.array(Image.fromarray(v.astype('float32')).resize((v.shape[1]*K,v.shape[0]*K),Image.BICUBIC))
m=M[...,3]>128; l,n=nd.label(nd.binary_opening(m,structure=np.ones((3,3)))); m=l==np.bincount(l.ravel())[1:].argmax()+1; m=nd.binary_fill_holes(nd.binary_closing(m,iterations=2)); u=nd.gaussian_filter(sobe(nd.binary_opening(m,structure=np.hypot(*np.mgrid[-2:3,-2:3])<2.3).astype(float)),3.6)>.5; l,n=nd.label(u); u=l==np.bincount(l.ravel())[1:].argmax()+1; D=nd.distance_transform_edt(u)
cheio=M[...,:3].copy(); ruim=(~m)|(M[...,3]<250); yy_,xx_=np.mgrid[:m.shape[0],:m.shape[1]]; rc,gc,bc=(cheio[...,k] for k in range(3)); pele=np.array([184,125,82.]); intr=((rc>205)&(gc<165)&(bc<150)&(gc<rc-60)&(bc>gc-45)&(rc-bc>70)&~((gc>140)&(bc<100)))|((np.abs(rc-gc)<26)&(np.abs(gc-bc)<30)&(rc>120)); perto=np.zeros_like(m); ys_,xs_=np.nonzero(m); print('mão em',xs_.min(),xs_.max(),ys_.min(),ys_.max()); alvo_=nd.binary_dilation(intr&m&(yy_>125)&(yy_<200)&(xx_>240),iterations=2)&(cheio.sum(-1)>300); cheio[alvo_]=pele*.86; idx=nd.distance_transform_edt(ruim,return_distances=False,return_indices=True); cheio=cheio[idx[0],idx[1]]; C=np.stack([sobe(cheio[...,k]) for k in range(3)],-1)
o=np.clip(1.25*K-np.abs(D-1.25*K)+.8,0,1)[...,None]; C=C*(1-o)+TR*o; hand=Image.fromarray(np.dstack([C,np.clip(D,0,1)*255]).clip(0,255).round().astype('uint8'))
tip=(702/3,666/3)
S=3; W,H=640,600
T=Image.new('RGBA',(W*S,H*S),(0,0,0,0))
d07=np.array(Image.open(P+'mat-d007.webp').convert('RGBA')); l,n=nd.label(d07[...,3]>128); Q={}
for s in nd.find_objects(l):
    h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
    if h>100 and w>100:
        c=d07[s]; p=c[h//2,w//2,:3]; nome='coral' if p[2]<130 and p[1]<150 else 'azul' if p[2]>200 else 'amar'; Q.setdefault(nome,c)
def palido(c):
    c=c.astype(float).copy(); mm=c[...,:3].sum(-1)>330; c[mm,:3]=c[mm,:3]*.38+np.array([250,244,228])*.62; return c.astype('uint8')
folha=Image.new('RGBA',T.size,(0,0,0,0)); d=ImageDraw.Draw(folha)
x0,y0,x1,y1=40,60,600,420
d.rectangle([x0*S,y0*S,x1*S,y1*S],fill=(253,246,226,255),outline=(43,30,24,255),width=3*S)
cw,ch=92,96; gx=5; X=x0+28; Y=y0+30
for j,nm in enumerate(['azul','coral','amar','azul','coral']):
    for i in range(3):
        c=Q[nm] if j<3 else palido(Q[nm]); c=Image.fromarray(c).resize((cw*S,ch*S),Image.LANCZOS)
        folha.alpha_composite(c,((X+j*(cw+gx)+(18 if j>2 else 0))*S,(Y+i*(ch+gx))*S))
c=lambda i,j:((X+j*(cw+gx)+cw/2)*S,(Y+i*(ch+gx)+ch/2)*S)
p0,p1=c(0,0),c(2,2); p1=(p1[0]+8*S,p1[1]+8*S)
d.line([p0,(p1[0]+3*S,p1[1]+3*S)],fill=(43,30,24,255),width=5*S)
import math
ang=3.5; folha=folha.rotate(ang,center=(W*S/2,H*S/2),resample=Image.BICUBIC)
def rot(p): 
    t=math.radians(-ang); x,y=p[0]-W*S/2,p[1]-H*S/2; return (x*math.cos(t)-y*math.sin(t)+W*S/2,x*math.sin(t)+y*math.cos(t)+H*S/2)
alvo=rot(p1); T.alpha_composite(folha)
f=1.0*S; mg=hand
big=Image.new('RGBA',(mg.width*3,mg.height*3)); big.paste(mg,(mg.width,mg.height)); tp=(mg.width+tip[0]*f,mg.height+tip[1]*f)
big=big.rotate(-100,center=tp,resample=Image.BICUBIC)
L=Image.new('RGBA',T.size); ox,oy=round(alvo[0]-tp[0]),round(alvo[1]-tp[1]); L.paste(big,(ox,oy)); T.alpha_composite(L)
T=T.crop(T.getbbox()); T.save('mat-d076-c.png')
print('mat-d076',T.size)
