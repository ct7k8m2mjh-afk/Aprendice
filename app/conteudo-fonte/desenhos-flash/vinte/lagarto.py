# bio-d076: o sol saía cortado no canto da imagem e os raios, soltos dele, viravam tábuas cor de oliva. Saem os dois; entra o sol inteiro de geo-d016 (peça
# gerada), e os raios que já vinham ficam dourados e meio transparentes, começando fora do sol.
import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
RAIOS=len(sys.argv)<2
r=np.array(Image.open('bio-d076.png').convert('RGB')).astype(float); H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]
bg=np.median(r[60:200,700:1150].reshape(-1,3),0); d=lambda c:np.sqrt(((r-c)**2).sum(-1)); al=np.clip((d(bg)-22)/48,0,1)
F=np.where((al[...,None]>.02)&(al[...,None]<1),(r-(1-al[...,None])*bg)/np.maximum(al[...,None],.02),r).clip(0,255)
cr=np.median(r[420:440,185:205].reshape(-1,3),0); print('raio',cr,'fundo',bg)
m=(d(cr)<34); l,n=nd.label(m); t=np.bincount(l.ravel()); g=[i for i in range(1,n+1) if t[i]>1500]; print([(i,t[i],np.argwhere(l==i).min(0).tolist(),np.argwhere(l==i).max(0).tolist()) for i in g]); raio=np.isin(l,[i for i in g if np.argwhere(l==i).min()>0])
sol=(np.hypot(xx-57,yy-65)<201)&~nd.binary_dilation(raio,iterations=5)
perto=nd.binary_dilation(raio,iterations=4)&~raio
# beirada do raio com o traço escuro: o traço volta a ser traço, sem oliva
a2=np.clip((d(cr)-22)/60,0,1); esc=r.sum(-1)<330; entre=(d(bg)<70)|((np.abs(np.cross(cr-bg,r-bg)).sum(-1)/np.sqrt(((cr-bg)**2).sum())<14)&(d(cr)<np.sqrt(((cr-bg)**2).sum())+5))
A=al.copy(); A[raio|sol]=0; A[perto&entre]=0; k=perto&~entre; A[k]=np.minimum(A[k],a2[k]); F[k]=np.where(a2[k][:,None]>.05,(r[k]-(1-a2[k][:,None])*cr)/np.maximum(a2[k][:,None],.05),F[k]).clip(0,255)
base=np.dstack([F,A*255])
# as ondinhas passavam por cima da barriga e pareciam calor saindo do lagarto: saem (o calor vem do sol, não dele); o lugar é coberto pelo pedaço vizinho
hx,hy=505,530; on=(np.abs(r-np.array([240,133,45])).sum(-1)<95)&(xx>505)&(xx<640)&(yy>525)&(yy<655); on=nd.binary_dilation(on,iterations=5)
C3=base[...,:3]; fonte_=C3.copy(); idx=[]
# a linha da barriga é reta ali: acha a altura dela de um lado e do outro de cada ondinha e liga as duas
esc2=fonte_.sum(-1)<230; col=np.nonzero(on.any(0))[0]
for q in np.split(col,np.nonzero(np.diff(col)>1)[0]+1):
    a_,b_=q[0]-3,q[-1]+3; ya,yb=(float(np.mean(np.nonzero(esc2[545:600,k])[0]))+545 if esc2[545:600,k].any() else None for k in(a_,b_)); print('barriga',a_,b_,ya,yb)
    for x in range(a_,b_+1):
        f_=(x-a_)/(b_-a_); yl=ya*(1-f_)+yb*f_
        for y in np.nonzero(on[:,x])[0]:
            k_=1-min(max((y-yl-9)/8,0),1); da,db=int(round(y-(yl-ya)*k_)),int(round(y-(yl-yb)*k_)); C3[y,x]=fonte_[da,a_]*(1-f_)+fonte_[db,b_]*f_
base[...,:3]=C3
# três raios saindo do centro do sol, todos começando à mesma distância dele e com a mesma abertura, por trás do lagarto e da pedra
SX,SY,RS=146,130,84; an=np.degrees(np.arctan2(yy-SY,xx-SX)); di=np.hypot(xx-SX,yy-SY); ra=np.zeros((H,W))
velhos=nd.binary_dilation(raio|sol,iterations=7); A[velhos&(A<.55)&(r.sum(-1)>330)]=0
corpo=A>.9; gr=np.arange(15,95,.1); rr_=np.arange(RS+30,900,1.); bate=[]
for g_ in gr:
    X_,Y_=(SX+rr_*np.cos(np.radians(g_))).round().astype(int),(SY+rr_*np.sin(np.radians(g_))).round().astype(int); ok_=(X_<W)&(Y_<H); h_=corpo[Y_[ok_],X_[ok_]]; bate.append(rr_[ok_][h_.argmax()] if h_.any() else 0)
bate=np.array(bate); print('primeiro ângulo que encosta no lagarto',gr[bate>0][0]); fim_=np.interp(an,gr,bate)
for c_,meia in((gr[bate>0][0]+5.6,4.6),(52,4.9),(75,4.9)): fim=fim_+7; d_=np.radians(np.abs(an-c_)-meia)*di; ra=np.maximum(ra,np.clip(.5-d_,0,1)*np.clip(di-(RS+20)+.5,0,1)*(di<fim)*(np.abs(an-c_)<30))
a=ra*(1-A); na=A+a; c=(C3*A[...,None]+np.array([248,213,116.])*a[...,None])/np.maximum(na,1e-3)[...,None]; base=np.dstack([c,na*255])
l_,n_=nd.label(base[...,3]>6); tm=np.bincount(l_.ravel()); base[(tm<300)[l_],3]=0
im=Image.fromarray(base.clip(0,255).round().astype('uint8')); 
g=Image.open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','..','public','ilustracoes','flash2d','')+'geo-d016.webp').convert('RGBA'); w=np.array(g); ys,xs=np.nonzero((w[...,3]>40)&(np.mgrid[:g.height,:g.width][1]<130)&(np.mgrid[:g.height,:g.width][0]<130)); print(g.size,xs.min(),xs.max(),ys.min(),ys.max())
disco=g.crop((8,8,132,132)); k=np.array(disco); yy2,xx2=np.mgrid[:124,:124]; l2,_=nd.label(k[...,3]>20); t2=np.bincount(l2.ravel()); t2[0]=0; k[~nd.binary_dilation(l2==t2.argmax(),iterations=1),3]=0; lado=np.argwhere(l2==t2.argmax()); print('sol',lado.min(0),lado.max(0)); k=k[max(lado[:,0].min()-1,0):lado[:,0].max()+2,max(lado[:,1].min()-1,0):lado[:,1].max()+2]
disco=Image.fromarray(k).resize((168,168),Image.LANCZOS); im.alpha_composite(disco,(62,46)); im=im.crop(im.getbbox()); W,H=im.size; im.save('bio-d076-c.png'); z=Image.new('RGB',(W*2,H))
for i,c in enumerate(('#CFEFB0','#23501F')): b=Image.new('RGBA',im.size,c); b.alpha_composite(im); z.paste(b.convert('RGB'),(i*W,0))
z.resize((W*2*3//4,H*3//4)).save('d076.jpg',quality=90)
