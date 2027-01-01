# Consertos de 01/01/2027, por programa e sem gastar crédito, em mat-d073, um dos cinco desenhos de teste dos cartões novos.
# Rodar na pasta do original do Higgsfield (baixado de novo, de graça, pelo número da geração em mat-d073.txt). mat-d073-cheio.png já sai sem fundo;
# no fim, 420 px de altura, WebP qualidade 86.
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
