# bio-d074: a cigarra saía com as patas para baixo; ao pender para trás, a barriga e as patas ficam para cima e as asas para baixo (figura 2E do artigo).
# A peça gerada é virada no eixo do corpo e dobrada um pouco para baixo; a casca fica por cima. O tronco, cortado pela borda da imagem, fica mais estreito e fechado.
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
from scipy.interpolate import LinearNDInterpolator
r=np.array(Image.open('bio-d074.png').convert('RGB')).astype(float); H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]
bg=np.median(r[:60,500:1100].reshape(-1,3),0); d=np.sqrt(((r-bg)**2).sum(-1)); al=np.clip((d-22)/48,0,1)
F=np.where((al[...,None]>.02)&(al[...,None]<1),(r-(1-al[...,None])*bg)/np.maximum(al[...,None],.02),r).clip(0,255)
def pol(p,k=4): m=Image.new('L',(W*k,H*k)); ImageDraw.Draw(m).polygon([(x*k,y*k) for x,y in p],fill=255); return np.array(m.resize((W,H),Image.LANCZOS))/255.
# a casca é opaca: some a mancha do fundo e o fantasma do outro corpo; fica o marrom do peito, e o broto da asa, mais escuro, ganha a beirada dele
PE=np.array([161,117,76.]); ASA=np.array([131,87,46.]); esc_=F.sum(-1)<215
P1=pol([(434,279),(470,279),(500,268),(515,256),(530,260),(550,300),(562,345),(557,364),(530,369),(465,365),(440,368),(423,345),(419,305)]); P2=pol([(434,366),(465,364),(530,368),(556,363),(564,400),(556,445),(541,478),(531,507),(523,506),(495,500),(465,488),(437,476),(425,478)])
Q=(P1>.5)|(P2>.5); bx_=lambda y:452-(y-368)*.142; fant=Q&~esc_; lin_=(F.sum(-1)<330)&Q&~esc_
pert=nd.binary_dilation(esc_,iterations=2); esc0=np.clip((354-F.sum(-1))/(354-105),0,1); esc0=np.where(pert,esc0,0)[...,None]; PRETO=np.array([45,30,18.]); F[fant]=(PE*(1-esc0)+PRETO*esc0)[fant]; asa_=(P2>.5)&~esc_&(xx<bx_(yy)); F[asa_]=(ASA*(1-esc0)+PRETO*esc0)[asa_]; fio_=np.clip(2.4-np.abs(xx-bx_(yy))+.5,0,1)*(P2>.5)*(yy<477); F=F*(1-fio_[...,None])+np.array([45,30,18.])*fio_[...,None]
# adulto: tudo à direita da beirada da casca; a beirada rasgada, marrom, fica com a casca
beira=[(573,322),(566,340),(562,362),(561,385),(560,405),(556,430),(550,452),(545,470),(541,481)]
marrom=pol([(560,295),(592,300),(588,322),(577,331),(570,341),(560,345)])+pol([(530,455),(547,470),(555,476),(556,500),(530,500)]); marrom=marrom.clip(0,1)
ad=pol(beira+[(560,500),(700,900),(1199,900),(1199,200),(590,200),(584,300)])*al*(1-marrom)
casca=al*(1-pol(beira+[(560,500),(700,900),(1199,900),(1199,200),(590,200),(584,300)])*(1-marrom))
# vira no eixo do corpo (y=404) e dobra para baixo aos poucos: nada muda na beirada, 22 graus do meio do abdome em diante
X0,Y0=566.,404.; T=np.radians(22); S=np.arange(-30,520); th=T*np.clip((S-10)/210,0,1)**2*(3-2*np.clip((S-10)/210,0,1))
cx=X0-30+np.cumsum(np.cos(th)); cy=Y0+np.cumsum(np.sin(th)); gs,go=np.meshgrid(np.arange(-30,490,6),np.arange(-170,330,6)); k=gs+30
# destino de cada ponto da malha: o deslocamento 'go' para baixo no original vira para cima
px=cx[k]-15-(-go)*np.sin(th[k]); py=cy[k]+(-go)*np.cos(th[k]); fonte=np.stack([gs.ravel()+X0,go.ravel()+Y0],1)
f=LinearNDInterpolator(np.stack([px.ravel(),py.ravel()],1),fonte,fill_value=-99); q=f(np.stack([xx.ravel(),yy.ravel()],1)).reshape(H,W,2)
am=lambda c:nd.map_coordinates(c,[q[...,1],q[...,0]],order=1,cval=0)
A=am(ad); C=np.stack([am(F[...,i]*ad) for i in range(3)],-1)/np.maximum(A,1e-3)[...,None]
# tronco: 110 px mais estreito; o lado de fora repete a beirada de dentro; em cima e embaixo, fechado com o mesmo traço
def junta(c0,a0,c1,a1): a=a1+a0*(1-a1); return (c1*a1[...,None]+c0*(a0*(1-a1))[...,None])/np.maximum(a,1e-3)[...,None],a
TC=np.array([45,30,25.]); TR=(xx<292); bx=np.array([np.nonzero((d[y]<30)&(np.arange(W)>230))[0][0] if y<95 or y>740 else 0 for y in range(H)],float); ok=bx>0; bx=np.interp(np.arange(H),np.nonzero(ok)[0],bx[ok]); ESQ=125; le=ESQ+5*np.sin(np.arange(H)/95.)+3*np.sin(np.arange(H)/37.+1)
topo=lambda x:70+14*np.sin((x-ESQ)/175*np.pi)*-1; base=lambda x:822+14*np.sin((x-ESQ)/175*np.pi)
K=4; m=Image.new('L',(W*K,H*K)); g=ImageDraw.Draw(m); xs=np.arange(ESQ,302,3); ys=np.arange(70,823,4)
esqp=[(le[y],y) for y in ys[::-1]]; P=[(x,topo(x)) for x in xs]; B=[(x,base(x)) for x in xs[::-1]]; sil=P+[(460,topo(301)),(460,base(301))]+B+esqp
g.polygon([(x*K,y*K) for x,y in sil],fill=255); lim=np.array(m.resize((W,H),Image.LANCZOS))/255.
l=Image.new('L',(W*K,H*K)); g=ImageDraw.Draw(l); fim=lambda y:bx[int(y)]-1
cam=[(fim(topo(301)),topo(301)-0)]+[p for p in P[::-1] if p[0]<fim(70)-2]+[(le[y],y) for y in ys]+[p for p in B[::-1] if p[0]<fim(822)-2]+[(fim(822),base(301))]
cam=[(x,y) for x,y in cam]; g.line([(x*K,y*K) for x,y in cam],fill=255,width=18,joint='curve'); tr=np.array(l.resize((W,H),Image.LANCZOS))/255.
fora=xx<460; casca=np.where(fora,casca*lim,casca); cF,cA=junta(F,casca,np.broadcast_to(TC,F.shape),tr)
# a rachadura: a beirada rasgada da casca passa por cima do abdome que sai dela
L_=[(553,358),(566,366),(575,378),(567,388),(581,401),(571,413),(579,428),(566,437),(569,452),(556,461),(556,476),(543,484),(533,500),(520,470),(535,420),(540,380)]
m=Image.new('L',(W*K,H*K)); ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in L_],fill=255); lp=np.array(m.resize((W,H),Image.LANCZOS))/255.; m=Image.new('L',(W*K,H*K)); ImageDraw.Draw(m).line([(x*K,y*K) for x,y in L_[:13]],fill=255,width=19,joint='curve'); ll=np.array(m.resize((W,H),Image.LANCZOS))/255.
velha=pol([(545,366),(572,366),(572,440),(560,470),(545,488),(528,505),(524,500),(540,470),(552,435),(554,395)]); k_=(velha>.5)&(cF.sum(-1)<330); cF[k_]=PE; cF,cA=junta(cF,cA,np.broadcast_to(PE,F.shape),lp); cF,cA=junta(cF,cA,np.broadcast_to(TC,F.shape),ll)
o,a=junta(C,A,cF,cA); im=Image.fromarray(np.dstack([o.clip(0,255),a*255]).round().astype('uint8')); im.save('bio-d074-c.png')
im=im.crop(im.getbbox()); W,H=im.size; b=Image.new('RGBA',im.size,'#CFEFB0'); b.alpha_composite(im); e=Image.new('RGBA',im.size,'#23501F'); e.alpha_composite(im); z=Image.new('RGB',(W*2,H)); z.paste(b.convert('RGB'),(0,0)); z.paste(e.convert('RGB'),(W,0)); z.resize((W*2*3//4,H*3//4)).save('d074.jpg',quality=90)
