# Consertos de 01/01/2027, por programa e sem gastar crédito, em três dos cinco desenhos de teste dos cartões novos: mat-d073, bio-d070 e qui-d078.
# Rodar na pasta dos originais do Higgsfield (baixados de novo, de graça, pelo número da geração em <id>.txt). Depois, chave.py em bio-d070-pe.png
# e qui-d078-gota.png; mat-d073-cheio.png já sai sem fundo. No fim, 420 px de altura, WebP qualidade 86.
# mat-d073: o lápis vinha encostado no lado do triângulo, longe da linha que ele começou. O triângulo muda de lugar (e fica um pouco menor), e a
# ponta do lápis cai no fim da linha; a manga sai, fica o punho. Sem gerar de novo. Entrada: o original do Higgsfield (mat-d073.png).
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
import numpy as np
r=np.array(Image.open('mat-d073.png').convert('RGB')).astype(float); H,W=r.shape[:2]; s=r.sum(-1); sat=r.max(-1)-r.min(-1)
def pol(p): m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(p,fill=255); return np.array(m)>0
creme=np.median(r[640:700,500:800].reshape(-1,3),0); SC=creme.sum(); TR=np.array([45,30,25.])
area=pol([(548,160),(600,70),(690,48),(708,0),(838,0),(900,96),(846,134),(806,205),(706,285),(650,312),(606,326),(578,352),(566,349),(572,300),(548,250)])
papel=pol([(163,184),(969,127),(1009,717),(205,774)])
azul=r[...,2]>r[...,0]+35; verm=(r[...,0]>215)&(r[...,1]<150)&(r[...,2]>70)&(r[...,2]<150)&(np.mgrid[:H,:W][0]>300); mao=area&~azul&~verm&((sat>52)&(s<690)|(s<330)); mao&=~pol([(540,352),(566,338),(571,346),(578,350),(600,345),(600,380),(540,380)]); mao&=~((np.mgrid[:H,:W][0]>=346)&(np.mgrid[:H,:W][1]<600)); mao=nd.binary_opening(mao)|(mao&(s<330)); l,_=nd.label(mao); t=np.bincount(l.ravel()); t[0]=0; mao=l==t.argmax()
# a manga: fica só o punho, cortado no contorno que ele já tem
manga=pol([(826,0),(838,14),(856,38),(874,64),(892,92),(905,110),(1199,110),(1199,0)]); mao&=~manga
aM=mao.astype(float); an=nd.binary_dilation(mao,iterations=2)&~mao; aM[an]=np.clip((SC-s[an])/(SC-110),0,1)*(papel[an])
# triângulo original, com a linha, recortado do papel; o pedaço que o lápis tocava é copiado de mais adiante no mesmo lado
q=r.copy(); yy,xx=np.mgrid[:H,:W]; toque=np.hypot(xx-574,yy-343)<30; q[toque]=r[np.clip(yy+26,0,H-1),np.clip(xx+36,0,W-1)][toque]
reg=pol([(454,250),(480,262),(950,600),(945,628),(270,676),(258,655),(438,262)]); dif=np.sqrt(((q-creme)**2).sum(-1)); nucleo=reg&(dif>40); nucleo=nd.binary_fill_holes(nucleo); aT=nucleo.astype(float); an=nd.binary_dilation(nucleo,iterations=2)&~nucleo; aT[an]=np.clip((SC-q.sum(-1)[an])/(SC-110),0,1)
q[an]=TR; T=Image.fromarray(np.dstack([q,aT*255]).astype('uint8')); E=.88; T=T.resize((round(W*E),round(H*E)),Image.LANCZOS); dx,dy=574-491*E,346-416*E
# a linha que veio seguia a bissetriz (chegaria a 42% do lado de baixo): sai, e entra uma que mira o meio do lado (a mediana de verdade), sem marcar o ponto
DX=-16; dx+=DX; cam=Image.new('RGBA',(W,H)); cam.paste(T,(round(dx),round(dy))); V=(545+DX,236); P=(574,346)
def traco(im,pts,larg,corl,k=4):
    c=Image.new('L',(im.width*k,im.height*k),0); g=ImageDraw.Draw(c); pts=[(x*k,y*k) for x,y in pts]; g.line(pts,fill=255,width=round(larg*k),joint='curve')
    for x,y in(pts[0],pts[-1]): g.ellipse((x-larg*k/2,y-larg*k/2,x+larg*k/2,y+larg*k/2),fill=255)
    c=c.resize(im.size,Image.LANCZOS); o=np.array(im).astype(float); a=np.array(c)[...,None]/255.; b=o[...,3:]/255; na=a+b*(1-a); o[...,:3]=(np.array(corl)*a+o[...,:3]*b*(1-a))/np.maximum(na,1e-3); o[...,3:]=na*255; return Image.fromarray(o.clip(0,255).astype('uint8'))
c=np.array(cam).astype(float); am=np.median(c[430:470,560:640,:3].reshape(-1,3),0); velha=Image.new('L',(W,H),0); ImageDraw.Draw(velha).line([(546+DX,240),(574+DX,352)],fill=255,width=13); velha=(np.array(velha)>0)&(np.mgrid[:H,:W][0]>=245); c[velha,:3]=am
cam=traco(Image.fromarray(c.astype('uint8')),[V,P],4,(45,30,25)); cam=np.array(cam).astype(float)
# papel limpo (sem o triângulo antigo), depois o triângulo no lugar novo, por baixo da mão e com a sombra dela
base=r.copy(); velho=nd.binary_dilation(nucleo,iterations=4)&(aM<.5); base[velho]=creme
sombra=np.where(papel&(aM<.5)&~velho,np.clip(base.sum(-1)/SC,.55,1),1.); sombra[sombra>.985]=1; a=cam[...,3:]/255*(1-aM[...,None])
base=base*(1-a)+cam[...,:3]*sombra[...,None]*a
# fora do papel só ficam a mão, o lápis e o punho
fundo=np.median(r[:60,:60].reshape(-1,3),0); d=np.sqrt(((r-fundo)**2).sum(-1)); chave=np.clip((d-22)/48,0,1); dentro=nd.binary_dilation(papel,iterations=3); alfa=np.where(dentro,np.where(papel,1,chave),0.)
m2=nd.binary_dilation(nd.binary_fill_holes(mao),iterations=2); alfa=np.maximum(alfa*~manga,np.where(m2&~papel,np.where(nd.binary_erosion(mao),1,chave),0)*~manga); alfa[manga&papel]=1
cor=np.where((alfa[...,None]>.02)&(alfa[...,None]<1),(base-(1-alfa[...,None])*fundo)/np.maximum(alfa[...,None],.02),base).clip(0,255)
im=Image.fromarray(np.dstack([cor,alfa*255]).astype('uint8')); g=ImageDraw.Draw(im)
g.line([(826,1),(838,15),(856,39),(874,65),(891,91)],fill=(45,30,25,255),width=5,joint='curve');
# o terço de baixo da folha estava vazio: sai uma tira de 84 px (a borda é inclinada, por isso a parte de baixo anda 6 px para a esquerda)
n_=np.array(im); up=n_[:620].copy(); lo=n_[704:]; lo=np.hstack([lo[:,6:],np.zeros((lo.shape[0],6,4),lo.dtype)]); im=Image.fromarray(np.vstack([up,lo]))
# sobra do azul do fundo no contorno da mão e da folha vira a cor do contorno
n_=np.array(im).astype(int); az=(n_[...,2]>n_[...,0]+8)&(n_[...,2]>n_[...,1]+4)&(n_[...,:3].max(-1)<190); n_[az,:3]=(45,30,25); im=Image.fromarray(n_.astype('uint8'))
# contorno da folha liso (saía serrilhado), por baixo da mão; fora dela não sobra nada
TC=(45,30,25); n_=np.array(im); mm=np.zeros((im.height,W),bool); mm[:620]=nd.binary_dilation(mao,iterations=2)[:620]; PF=[(163,184),(969,127),(1003,633),(199,690)]
ff=Image.new('L',im.size,0); ImageDraw.Draw(ff).polygon(PF,fill=255); fora=np.array(ff)==0
for pz,k in(([(545,147),(577,147),(571,160),(545,161)],None),([(819,130),(856,128),(856,142),(814,145),(812,141)],np.median(n_[147:151,824:834,:3].reshape(-1,3),0))):
    zz=Image.new('L',im.size,0); ImageDraw.Draw(zz).polygon(pz,fill=255); zz=np.array(zz)>0; n_[zz]=(*(creme if k is None else k),255); mm&=~zz
n_[fora&~mm,3]=0; fo=traco(Image.fromarray(n_),PF+PF[:1],4.5,TC); fo=np.array(fo); fo[mm]=n_[mm]; im=Image.fromarray(fo)
# a imagem acabava no alto: o lápis ganha a ponta de trás, com borracha, e o punho ganha o canto
AL=70; n_=np.array(im); im=Image.fromarray(np.vstack([np.zeros((AL,W,4),n_.dtype),n_])); K=4; G=Image.new('RGBA',(W*K,im.height*K)); g=ImageDraw.Draw(G); z=lambda p:[(x*K,(y+AL)*K) for x,y in p]
u=np.array([.427,-.904]); n=np.array([.904,.427]); c0=np.array([730.9,3.6]); w=11.3; bd=lambda a,b,w=w:[tuple(c0+u*a-n*w),tuple(c0+u*b-n*w),tuple(c0+u*b+n*w),tuple(c0+u*a+n*w)]
for a0,b0,corp in((-9,20,(252,183,46)),(20,31,(188,194,196)),(31,47,(240,128,128))): p=bd(a0,b0); g.polygon(z(bd(a0,b0,w-1)),fill=corp); g.line(z(p[1:3]),fill=TC,width=5*K)
for t in(-1,1): g.line(z([tuple(c0+u*-10+n*w*t),tuple(c0+u*47+n*w*t)]),fill=TC,width=round(4.6*K))
for q_ in bd(47,47)[1:3]: g.ellipse([*[v*K-10 for v in(q_[0],q_[1]+AL)],*[v*K+10 for v in(q_[0],q_[1]+AL)]],fill=TC)
g.polygon(z([(793,2),(811,-14),(815,-14),(834,12),(800,9)]),fill=(63,124,76)); g.line(z([(806,15),(817,6),(829,1)]),fill=TC,width=4*K,joint='curve'); g.line(z([(792.2,3.2),(796,0),(811,-13),(815,-14),(838,15)]),fill=TC,width=5*K,joint='curve')
# o canto vivo do punho fica redondo, como os outros três
P=np.array([893.,93.]); d1=np.array([-.585,-.811]); d2=np.array([-.846,.533]); ap=Image.new('L',im.size,0); ImageDraw.Draw(ap).polygon([(x,y+AL) for x,y in(P+d1*13,P+5*(d1+d2)/1.2,P+d2*13,P+d2*6+np.array([6,8]),P+np.array([9,4]),P+d1*13+np.array([8,-5]))],fill=255); n_=np.array(im); n_[np.array(ap)>0,3]=0; im=Image.fromarray(n_)
cur=[tuple((1-t)**2*(P+d1*14-np.array([2.,0]))+2*t*(1-t)*(P-np.array([2.5,0]))+t*t*(P+d2*14-np.array([2.2,3.6]))) for t in np.linspace(0,1,12)]; g.polygon(z(cur),fill=(45,92,55)); g.line(z(cur),fill=TC,width=5*K,joint='curve')
im=Image.alpha_composite(im,G.resize(im.size,Image.LANCZOS))
bb=im.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox(); im=im.crop(bb); f=Image.new('RGBA',(im.width+20,im.height+20)); f.paste(im,(10,10)); f.save('mat-d073-cheio.png'); print(f.size)

# bio-d070: veio uma segunda fruta pendurada embaixo do galho; a cena é de uma fruta só
b=np.array(Image.open('bio-d070.png').convert('RGB')); z=lambda p:[(500+x/6,460+y/6) for x,y in p]; m=Image.new('L',(b.shape[1]*4,b.shape[0]*4),0)
ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in z([(540,273),(598,269),(628,271),(688,313),(740,347),(770,440),(1120,440),(1120,1500),(60,1500),(60,480),(400,470),(520,440)])],fill=255); m=np.array(m.resize((b.shape[1],b.shape[0]),Image.LANCZOS))/255.
fb=np.median(b[:60,:60].reshape(-1,3),0); b=(b*(1-m[...,None])+fb*m[...,None]).astype('uint8'); # de olhos fechados, os dois pareciam dividir a fruta contentes (puxava para mutualismo): olhos abertos
def olho(im,cx,cy,viu,esc):
    K=6; x0,y0=cx-30,cy-30; rc=np.array(im.crop((x0,y0,x0+60,y0+60))).astype(float); d_=nd.binary_dilation(rc.sum(-1)<np.median(rc.sum(-1))-70,iterations=3); y_,x_=np.mgrid[:60,:60]; d_&=np.hypot(x_-30,y_-30)<17; rc[d_]=np.median(rc[(np.hypot(x_-30,y_-30)<20)&~d_],0)
    p=Image.fromarray(rc.astype('uint8')).resize((60*K,60*K),Image.LANCZOS); g=ImageDraw.Draw(p); e=lambda x,y,a,b,c:g.ellipse([(x-a)*K,(y-b)*K,(x+a)*K,(y+b)*K],fill=c); e(30,31,8.2*esc,9.4*esc,(38,26,20)); e(30+viu*2.6,27.4,2.7*esc,3.1*esc,(250,246,236)); im.paste(p.resize((60,60),Image.LANCZOS),(x0,y0))
b=Image.fromarray(b); olho(b,484,329,1,1); olho(b,740,302,-1,1); b.save('bio-d070-uma.png')

# o desenho era largo demais (2,2 por 1) e enchia menos da metade do quadro: cada pássaro gira 20 graus em volta da fruta, com o seu lado do galho, e
# fica mais em pé. A fruta fica inteira (a mordida parecia de dente e longe dos
# bicos), e o galho acaba num cabo curto que segura a fruta (parecia equilibrada em cima dele); os bicos voltam por cima
r=np.array(Image.open('bio-d070-uma.png').convert('RGB')).astype(float); H,W=r.shape[:2]; fb=np.median(r[:60,:60].reshape(-1,3),0); CX,CY,RX,RY=598.3,426.2,73.7,75.8; K=4; yy,xx=np.mgrid[:H,:W]; ANG=20
def suave(f): m=Image.new('L',(W*K,H*K),0); f(ImageDraw.Draw(m)); return np.array(m.resize((W,H),Image.LANCZOS))/255.
def rgba(cor,masc): a=np.clip((np.sqrt(((cor-fb)**2).sum(-1))-22)/48,0,1); c=(cor-(1-a[...,None])*fb)/np.maximum(a[...,None],.05); return Image.fromarray(np.dstack([c.clip(0,255),a*masc*255]).astype('uint8'))
ql=lambda p:[(x*K,y*K) for x,y in p]; el=suave(lambda g:g.ellipse([(CX-RX)*K,(CY-RY)*K,(CX+RX)*K,(CY+RY)*K],fill=255))
bA=suave(lambda g:g.polygon(ql([(524,327),(530.5,331),(550.5,365),(553,371),(552,376.5),(547,376.5),(506,372.5)]),fill=255)); bC=suave(lambda g:g.polygon(ql([(599.5,371.5),(600,368),(601.5,363),(605,355),(610,347),(620,336),(650,336),(650,342),(632,350),(624,354),(617.5,358.5),(610,364.5),(604.5,371.5)]),fill=255))
el2=suave(lambda g:g.ellipse([(CX-RX-3)*K,(CY-RY-3)*K,(CX+RX+3)*K,(CY+RY+3)*K],fill=255)); fr=r.copy(); amb=np.median(r[395:440,570:620].reshape(-1,3),0); tapa=suave(lambda g:(g.polygon(ql([(532,356),(560,352),(560,368),(552,382),(542,384),(536,378)]),fill=255),g.polygon(ql([(580,358),(594,344),(646,344),(628,362),(622,377),(580,377)]),fill=255),g.polygon(ql([(638,362),(690,350),(690,437),(640,437)]),fill=255)))[...,None]; fr=fr*(1-tapa)+amb*tapa
esp=fr[:,np.clip(np.round(2*CX-np.arange(W)).astype(int),0,W-1)]; lim=(xx>646.5)|((xx>CX)&(yy>430)); fr[lim]=esp[lim]; arco=suave(lambda g:g.arc([(CX-RX)*K,(CY-RY)*K,(CX+RX)*K,(CY+RY)*K],0,360,fill=255,width=round(4.3*K)))[...,None]; fr=fr*(1-arco)+np.array(TC)*arco
fruta=rgba(fr,el); fa=np.array(fruta); fa[el>.5,3]=np.maximum(fa[el>.5,3],255); fruta=Image.fromarray(fa); SOBE,JUNTA=-4,2; amar=(r[...,0]>170)&(r[...,1]>110)&(r[...,2]<80)&(el2>.01); bA=bA*~nd.binary_dilation(amar); bC=bC*~nd.binary_dilation(amar)
tela=Image.new('RGBA',(W,H+120),tuple(int(v) for v in fb)+(255,)); cima=[]
for lado,bico,ang in((xx<CX,bA,ANG),(xx>=CX,bC,-ANG)):
    c=rgba(r,np.maximum((1-el2)*lado,bico)); c=c.rotate(ang,Image.BICUBIC,center=(CX,CY)); sh=JUNTA if ang>0 else -JUNTA; c=np.array(c.transform(c.size,Image.AFFINE,(1,0,-sh,0,1,SOBE))); g2=c.copy(); g2[~lado,3]=0; tela.alpha_composite(Image.fromarray(g2)); c[yy>CY-4,3]=0; c[~((np.abs(xx-CX)<110))|(yy<CY-130),3]=0; cima.append(Image.fromarray(c))
GA=(85,66,54); poe=lambda f,cor_:tela.alpha_composite(Image.fromarray(np.dstack([np.zeros((tela.height,W,3))+np.array(cor_,float),suave2(f)*255]).astype('uint8')))
def suave2(f): m=Image.new('L',(W*K,tela.height*K),0); f(ImageDraw.Draw(m)); return np.array(m.resize((W,tela.height),Image.LANCZOS))
def risco(pts,l): return lambda g:(g.line(ql(pts),fill=255,width=round(l*K),joint='curve'),[g.ellipse([(x-l/2)*K,(y-l/2)*K,(x+l/2)*K,(y+l/2)*K],fill=255) for x,y in(pts[0],pts[-1])])
suave2_=suave2; suave2=lambda f:suave2_(f)/255.
# a forquilha do galho: um vértice só embaixo, e em cima o cabo curto até a fruta
poe(lambda g:g.polygon(ql([(587,512),(591.5,497),(605,497),(609,512),(614,526),(614,533),(598.5,523.5),(583,533),(583,526)]),fill=255),GA); poe(risco([(582,535.5),(598.5,525.5),(615,537)],4.5),TC); poe(risco([(585.5,510.5),(589.5,505),(591.5,497)],4.5),TC); poe(risco([(610.5,511),(607,505.5),(605,497)],4.5),TC)
tela.alpha_composite(fruta); d_=np.array(cima[1]); d_[xx<643,3]=0; cima[1]=Image.fromarray(d_); [tela.alpha_composite(c) for c in cima]
# a ponta do bico coral afina até a fruta (o recorte deixava caroços) e o contorno da asa, que vinha aberto, fecha
poe(lambda g:g.polygon(ql([(647,356),(639,360.5),(629,367.5),(617.5,378.5),(618.5,380.5),(631,375),(641,372),(647,371)]),fill=255),TC); poe(lambda g:g.polygon(ql([(648,359.5),(641,363.3),(633,368.5),(641,367),(648,364)]),fill=255),(214,172,162)); poe(risco([(844.5,444.5),(853,450.8),(862,458.8)],4.5),TC)
tela.convert('RGB').save('bio-d070-pe.png')

# qui-d078: a gota parecia cair na junção (o contrário da pergunta) e o elo parecia duas peças só encostadas. A gota vira com a ponta para a junção e
# voa para longe, com três riscos atrás; o risco do meio do elo sai, e o elo é uma peça só
r=np.array(Image.open('qui-d078.png').convert('RGB')).astype(float); H,W=r.shape[:2]; fb=np.median(r[:60,:60].reshape(-1,3),0); K=4
g_=Image.fromarray(r[118:294,540:660].astype('uint8')); gota=np.zeros((240,240,3))+fb; gota[32:208,60:180]=np.array(g_); r[112:336,540:664]=fb
dd=np.sqrt(((gota-fb)**2).sum(-1)); cheia=nd.binary_fill_holes(dd>60); esc=(gota.sum(-1)<330); dentro=cheia&~nd.binary_dilation(esc,iterations=1); m=lambda x:Image.fromarray((x*255).astype('uint8')).resize((240*K,240*K),Image.LANCZOS).rotate(148,Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6*K)).point(lambda v:max(0,min(255,int((v-127)*6+127))))
mc,md=m(cheia.astype(float)),m(nd.binary_dilation(dentro,iterations=1).astype(float)); D=np.array(md)/255.; yy,xx=np.mgrid[:240*K,:240*K]
L=np.zeros((240*K,240*K,3))+np.array([142,211,240.]); som=D-np.roll(np.roll(D,-11*K,0),-11*K,1)>.5; L[som]=(95,181,211); ys,xs=np.where(D>.5); bx,by=np.median(xs),np.median(ys); L[(((xx-bx+17*K)/(7*K))**2+((yy-by+20*K)/(12*K))**2)<1]=(214,241,251)
A=np.array(mc)[...,None]/255.; L=L*D[...,None]+np.array(TC)*(1-D[...,None]); GT=Image.fromarray(np.dstack([L,A*255]).clip(0,255).astype('uint8')); tela=Image.fromarray(r.astype('uint8')).convert('RGBA'); cx,cy=672,176
c=Image.new('RGBA',(W*K,H*K)); c.paste(GT,(cx*K-120*K,cy*K-120*K)); g=ImageDraw.Draw(c); ux,uy=.53,-.848
for o,a0,a1 in((-24,128,154),(0,112,150),(24,128,154)):
    p=[(cx-ux*a-uy*o,cy-uy*a+ux*o) for a in(a0,a1)]; g.line([(x*K,y*K) for x,y in p],fill=TC,width=8*K)
    for x,y in p: g.ellipse([(x-4)*K,(y-4)*K,(x+4)*K,(y+4)*K],fill=TC)
tela=np.array(Image.alpha_composite(tela,c.resize((W,H),Image.LANCZOS)).convert('RGB')).astype(float)
tela[402:554,583:618]=tela[402:554,582:583]; Image.fromarray(tela.astype('uint8')).save('qui-d078-gota.png')
