# Conserto de 01/01/2027 em fis-d006 e mat-d053, por programa e sem gerar de novo: reaproveita as peças do próprio desenho.
# Rodar numa pasta com os dois WebP de antes (commit e33bfe9c9); grava novo-<cartão>.webp.
from PIL import Image, ImageDraw
import numpy as np, math
def salva(im, nome):
    bb=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); im=im.crop(bb)
    m=round(im.height*.02); t=Image.new('RGBA',(im.width+2*m,im.height+2*m)); t.paste(im,(m,m))
    if t.height>420: t=t.resize((round(t.width*420/t.height),420),Image.LANCZOS)
    t.save(nome,quality=86,method=6,exact=False); print(nome,t.size)
# fis-d006: as 5 bolas com o mesmo passo na horizontal e a trajetória virando parábola de verdade
a=Image.open('fis-d006.webp').convert('RGBA'); cx,cy=527.5,174; K=4; P=155; H=78
g=a.crop((480,120,660,230)); W,Hh=g.size; m=Image.new('L',(W*K,Hh*K),0); d=ImageDraw.Draw(m); X,Y=(cx-480)*K,(cy-120)*K
d.ellipse((X-39.5*K,Y-39.5*K,X+39.5*K,Y+39.5*K),fill=255); d.rectangle((X,Y-13*K,X+(W*K),Y+13*K),fill=255)
pc=np.array(g); pc[...,3]=np.minimum(pc[...,3],np.array(m.resize((W,Hh),Image.LANCZOS))); g=Image.fromarray(pc)
L=P*4+300; A=H*4+160; arco=Image.new('RGBA',(L*K,A*K),(83,46,14,0)); d=ImageDraw.Draw(arco); x0,y0=60+2*P,60
f=lambda x:(x0+x, y0+H*(x/P)**2)
pts=[f(x/10) for x in range(-20*P,20*P+1)]; s=0; cor=(83,46,14,255); seg=[]; prev=pts[0]
def traco(seg):
    if len(seg)<2: return
    q=[(x*K,y*K) for x,y in seg]; d.line(q,fill=cor,width=round(5*K),joint='curve')
    for x,y in (q[0],q[-1]): d.ellipse((x-2.5*K,y-2.5*K,x+2.5*K,y+2.5*K),fill=cor)
bolas=[f(i*P) for i in range(-2,3)]
# cada trecho entre duas bolas tem traços inteiros, com folga igual nas duas pontas
for i in range(4):
    t=[p for p in pts if bolas[i][0]<=p[0]<=bolas[i+1][0] and all(math.dist(p,b)>46 for b in bolas)]
    ac=[0]
    for u,v in zip(t,t[1:]): ac.append(ac[-1]+math.dist(u,v))
    n=round((ac[-1]+21)/(13+21)); e=(ac[-1]+21)/n
    for k in range(n): traco([p for p,c in zip(t,ac) if k*e<=c<=k*e+e-21])
arco=arco.resize((L,A),Image.LANCZOS)
for x,y in bolas: arco.alpha_composite(g,(math.floor(x-(cx-480)+.5),math.floor(y-(cy-120)+.5)))
salva(arco,'novo-fis-d006.webp')
# mat-d053: a pergunta fala em 2k e 7k; a pilha da direita passa de 3 para 7 blocos, e o bloco solto fica em cima da menor
b=Image.open('mat-d053.webp').convert('RGBA'); b=b.resize((b.width*2,b.height*2),Image.LANCZOS)
esq=b.crop((10,400,264,840)); coral=b.crop((198,0,450,270)); dirr=b.crop((384,270,640,840))
# o coral divide linhas com as pilhas: guarda só o que é dele
c=np.array(coral); c[...,3]=np.where(np.arange(c.shape[0])[:,None]>=258,0,c[...,3]); coral=Image.fromarray(c)
T=159; corte=300 # linha dentro do corpo da pilha, longe da face de cima
alto=dirr.crop((0,0,dirr.width,corte)); anel=dirr.crop((0,corte,dirr.width,corte+T)); resto=dirr.crop((0,corte,dirr.width,dirr.height))
D=Image.new('RGBA',(dirr.width,dirr.height+4*T)); D.paste(alto,(0,0))
for k in range(4): D.paste(anel,(0,corte+k*T))
D.paste(resto,(0,corte+4*T))
t=Image.new('RGBA',(256*2+150,D.height)); t.alpha_composite(D,(256+110,0)); t.alpha_composite(esq,(0,D.height-esq.height)); t.alpha_composite(coral,(1,D.height-esq.height-345))
salva(t,'novo-mat-d053.webp')
