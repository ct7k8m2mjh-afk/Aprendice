# por-d077: a casinha de por-d021 sem a chuva e sem as poças, por programa e sem gastar crédito.
from PIL import Image, ImageDraw
import numpy as np
S=4
src=Image.open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','..','public','ilustracoes','flash2d','por-d021.webp')).convert('RGBA')
W,H=src.size
k=838/W
L=[(138,236,114,322),(181,235,170,278),(190,285,167,368),(236,290,218,357),(292,238,266,333),(362,260,337,350),(306,343,278,447),(235,383,206,490),
(414,350,391,442),(382,428,394,443),(394,443,400,440),(470,328,445,420),(522,342,512,382),(544,385,515,492),(591,328,560,417),(633,352,607,432),(680,338,654,430),(728,323,715,368),
(578,457,547,565),(645,490,615,600),(708,466,679,572),(753,444,738,500),(772,490,741,596),(780,596,758,676),(710,602,680,714),(648,585,618,692),
(571,660,553,722),(461,680,446,736),(458,585,441,643),(393,646,370,735),(424,462,392,580),(480,425,456,514),(190,527,161,634),(219,587,191,688),(114,602,91,687),(167,470,142,563),(103,474,74,581),(77,432,62,490)]
n=np.array(src).astype(float)
m=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(m)
for x1,y1,x2,y2 in L:
    dx,dy=x2-x1,y2-y1; r=(dx*dx+dy*dy)**.5; e=3
    x1-=dx/r*e;y1-=dy/r*e;x2+=dx/r*e;y2+=dy/r*e
    d.line([x1/k*S,y1/k*S,x2/k*S,y2/k*S],fill=255,width=int(5.2*S))
mask=np.array(m.resize((W,H),Image.BOX))>20
# cada ponto apagado recebe a cor do vizinho limpo mais perto na horizontal (media dos dois lados)
out=n.copy()
for y in range(H):
    xs=np.where(mask[y])[0]
    for x in xs:
        a=x
        while a>=0 and mask[y,a]: a-=1
        b=x
        while b<W and mask[y,b]: b+=1
        ca=n[y,max(a-1,0)]; cb=n[y,min(b+1,W-1)]
        esc=lambda c:c[:3].sum()<165
        t=(x-a)/(b-a)
        if esc(ca) and not esc(cb): out[y,x]=cb
        elif esc(cb) and not esc(ca): out[y,x]=ca
        else: out[y,x]=ca*(1-t)+cb*t
im=Image.fromarray(out.clip(0,255).astype('uint8'),'RGBA')
# chao: some com as pocas
big=im.resize((W*S,H*S),Image.LANCZOS); g=ImageDraw.Draw(big)
chao=tuple(int(v) for v in n[380,100][:3])+(255,)
for box in [(98,696,306,756),(292,752,362,778),(450,758,588,796),(582,688,752,738)]:
    g.ellipse([v/k*S for v in box],fill=None)
def polyc(pts,f): g.polygon([(x/k*S,y/k*S) for x,y in pts],fill=f)
polyc([(96,694),(310,712),(312,760),(140,760),(94,722)],chao)
polyc([(290,750),(368,750),(368,782),(290,782)],chao)
polyc([(446,754),(592,754),(592,798),(446,798)],chao)
polyc([(580,690),(750,690),(738,726),(580,740)],chao)
ceu=(80,102,122,255)
polyc([(514,404),(520,326),(660,326),(662,440),(776,440),(800,600),(798,655),(598,655),(598,552),(620,536)],ceu)
polyc([(322,404),(300,240),(205,300),(206,425),(50,428),(44,655),(244,655),(244,554),(218,544)],ceu)
polyc([(342,396),(360,240),(392,322),(512,326),(510,404)],ceu)
polyc([(88,668),(246,668),(246,690),(330,700),(330,770),(150,770),(84,724)],chao)
polyc([(560,684),(600,680),(762,668),(752,700),(730,716),(690,748),(560,760)],chao)
polyc([(392,490),(419,527),(418,560),(372,560)],tuple(int(v) for v in n[295,190][:3])+(255,))
polyc([(690,696),(758,696),(757,722),(744,736),(736,744),(690,744)],chao)
# refaz os contornos que a chuva cruzava
esc=(43,39,34,255)
def ln(x1,y1,x2,y2,w=3.4): g.line([x1/k*S,y1/k*S,x2/k*S,y2/k*S],fill=esc,width=int(w/k*S))
ln(40,662,248,662); ln(594,662,806,662)
ln(336,401,512,410); ln(512,410,613,535)       # cumeeira e agua direita
polyc([(338,404),(346,402),(452,544),(443,556),(338,432)],(110,79,58,255)); ln(338,402,446,546,3.2); ln(338,430,442,556,3.2); ln(446,546,440,558,3); ln(424,536,424,704,3.2)                          # beiral da empena
ln(250,682,424,704); ln(424,704,593,674)        # base da casa
ln(446,546,613,535,3); ln(440,558,606,546,3.4)  # beiral
im=big.resize((W,H),Image.LANCZOS)
al=np.array(src)[...,3]; o=np.array(im); o[...,3]=al; im=Image.fromarray(o)
# a nuvem grande saía da moldura (e cortava a linha dela); passa a ser cortada na moldura, como as outras. O chão, que parecia água, fica cinza-esverdeado.
a=np.array(im.convert('RGBA')).astype(float); H,W=a.shape[:2]; yy,xx=np.mgrid[:H,:W]
bord=np.array([np.nonzero(a[y,:,3]>128)[0].max() if (a[y,:,3]>128).any() else -1 for y in range(H)])
ys=np.array([y for y in range(70,215) if not 96<=y<=166]); c=np.polyfit(ys,bord[ys],4); f=np.polyval(c,np.arange(H))
k=(yy>=97)&(yy<=165); lim=np.clip(f[:,None]-xx+.5,0,1); a[...,3]=np.where(k,np.minimum(a[...,3],lim*255),a[...,3]); t=(np.clip(1.5-np.abs(xx-(f[:,None]-1.3))+.3,0,1)*k)[...,None]; a[...,:3]=a[...,:3]*(1-t)+np.array([45,30,38.])*t
ch=np.median(a[380:392,180:240,:3].reshape(-1,3),0); d=np.abs(a[...,:3]-ch).sum(-1); m=np.clip((60-d)/25,0,1)*(yy>331); m=m[...,None]; a[...,:3]=a[...,:3]+m*(np.array([70,88,84.])-ch)
Image.fromarray(a.clip(0,255).round().astype('uint8')).save('por-d077-c.png')
