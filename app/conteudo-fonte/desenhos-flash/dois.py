# Acabamento de 01/01/2027, por programa e sem gastar crédito, nas segundas versões de qui-d078 e bio-d070 (cena nova, feita com as fotos vistas antes).
# Entrada: os originais do Higgsfield. Saída: *-pronto.png, ainda com o fundo; depois, chave.py e fecha.py.
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
TC=np.array([45,30,25.])
# qui-d078: peça de plástico brilhante destoava do traço dos outros. Sai o brilho e a borda em relevo (cada parte fica de uma cor só), e o contorno cai
# de 8 para cerca de 4 px
K=2; im=Image.open('qui-d078.png').convert('RGB'); W,H=im.size; r=np.array(im.resize((W*K,H*K),Image.LANCZOS)).astype(float); fb=np.median(r[:80,:80].reshape(-1,3),0)
CH={'fundo':fb,'amarelo':(243,178,52),'verde':(77,178,139),'cinza':(139,142,144),'azul':(58,137,198),'vermelho':(228,56,44),'branco':(251,250,246),'traco':(60,38,28)}
AM=[('fundo',fb),('amarelo',(243,178,52)),('amarelo',(219,149,37)),('verde',(77,178,139)),('verde',(44,155,119)),('cinza',(139,142,144)),('cinza',(110,112,114)),('cinza',(170,172,174)),('azul',(58,137,198)),('azul',(30,112,175)),('azul',(108,166,212)),('vermelho',(231,56,44)),('vermelho',(205,42,32)),('vermelho',(240,110,98)),('branco',(255,255,255)),('branco',(214,214,216)),('traco',(60,38,28)),('traco',(23,58,65))]
d=np.stack([((r-np.array(c,float))**2).sum(-1) for _,c in AM]); q=d.argmin(0); nomes=[n for n,_ in AM]; lab=np.array([list(CH).index(n) for n in nomes])[q]; T=list(CH).index('traco')
# cada parte pintada é uma mancha só: o que estiver dentro dela (brilho, sombra) toma a cor da maioria; restos de mistura na beira do traço viram traço
tr=lab==T; tr=nd.binary_closing(tr,iterations=2); l,n=nd.label(~tr); saida=np.zeros_like(lab)
for i in range(1,n+1):
    m=l==i
    if m.sum()<400: tr|=m; continue
    saida[m]=np.bincount(lab[m]).argmax()
barra=np.array(Image.new('L',(W*K,H*K)))>0; fino=nd.distance_transform_edt(tr); larg=4.0*K
# o traço emagrece por igual dos dois lados; os riscos do movimento, que já são finos, ficam
l2,n2=nd.label(tr); dentro=fino>2.1*K
risco=np.zeros_like(tr)
for i,s in enumerate(nd.find_objects(l2),1):
    m=l2[s]==i
    if (fino[s]*m).max()<3.2*K and m.sum()>200: risco[s]|=m
barra=nd.binary_opening(tr,structure=np.ones((13*K,13*K))); barra=nd.binary_dilation(barra,iterations=2)&tr
novo=dentro|risco|barra; idx=nd.distance_transform_edt(tr,return_distances=False,return_indices=True); cor=saida[idx[0],idx[1]]; cor[novo]=T; C=np.array([np.array(c,float) for c in CH.values()]); C[T]=TC
# o bloco verde tinha um degrau no canto, que parecia defeito, e o contorno saía com pontinhos: blocos, bolinhas e barra são refeitos nas mesmas
# medidas, com contorno de 4 px e uma cor só; a barra da ligação cai de 41 para 32 px, com o
# miolo creme (toda escura, sumia no tema escuro, e ela é a resposta da pergunta). Os lados ganham uma ondulação de até 1,5 px, de traço à mão. A molécula de água e os riscos são os do original
k=6; E=C[cor].astype('uint8'); base=Image.fromarray(E).resize((W*3,H*3),Image.LANCZOS); g=ImageDraw.Draw(base); z3=lambda *v:[round(x*3) for x in v]; tc=tuple(int(v) for v in TC); col=lambda n:tuple(int(v) for v in CH[n])
g.rectangle(z3(100,300,1100,780),fill=tuple(int(v) for v in fb))
risc=np.array(Image.fromarray(E).resize((W*3,H*3),Image.LANCZOS)); mm=np.zeros((H*3,W*3),bool); mm[290*3:470*3,575*3:684*3]=True; mm[440*3:,650*3:]=False; dr=np.sqrt(((risc.astype(float)-fb)**2).sum(-1))>12; l,_=nd.label(dr&mm); t=np.bincount(l.ravel()); t[0]=0; gr=np.isin(l,np.where(t>300)[0])
def bloco(x0,y0,x1,y1,n): g.rounded_rectangle(z3(x0,y0,x1,y1),radius=3*68,fill=tc); g.rounded_rectangle(z3(x0+4,y0+4,x1-4,y1-4),radius=3*64,fill=col(n))
def bola(x,y,rr,n): g.ellipse(z3(x-rr,y-rr,x+rr,y+rr),fill=tc); g.ellipse(z3(x-rr+4,y-rr+4,x+rr-4,y+rr-4),fill=col(n))
bloco(125,324,507,751,'amarelo'); bloco(693,324,1075,751,'verde'); g.rectangle(z3(500,516.5,700,548.5),fill=tc); g.rectangle(z3(500,520.5,700,544.5),fill=(245,238,214)); bola(467.5,532.5,80,'cinza'); bola(732,532.5,80,'azul')
o=np.array(base); o[gr&(np.mgrid[:H*3,:W*3][1]<690*3)]=risc[gr&(np.mgrid[:H*3,:W*3][1]<690*3)]; 
rg=np.random.default_rng(7); ond=[nd.zoom(rg.normal(size=(8,10)),(H*3/8,W*3/10),order=3)[:H*3,:W*3] for _ in'xy']; ond=[v/np.abs(v).max()*1.5*3 for v in ond]; yy3,xx3=np.mgrid[:H*3,:W*3]
o=np.dstack([nd.map_coordinates(o[...,c].astype(np.float32),[yy3+ond[0],xx3+ond[1]],order=1,mode='nearest') for c in range(3)]).clip(0,255).astype('uint8'); Image.fromarray(o).resize((W,H),Image.LANCZOS).save('qui-d078-pronto.png')
# bio-d070: o tronco ia até a borda da imagem e acabava cortado reto: ganha um corte arredondado em cima e embaixo; sai um risquinho solto na face do coral
b=Image.open('bio-d070.png').convert('RGB'); W,H=b.size; a=np.array(b).astype(float); fb=np.median(a[:60,:60].reshape(-1,3),0); K=4
def masc(f): m=Image.new('L',(W*K,H*K),0); f(ImageDraw.Draw(m)); return np.array(m.resize((W,H),Image.LANCZOS))[...,None]/255.
t=np.linspace(0,1,40); sobe=[(500+x*190,34-16*np.sin(np.pi*x)+2*np.sin(9*x)) for x in t]; desce=[(470+x*260,858+16*np.sin(np.pi*x)+2*np.sin(9*x)) for x in t]; z=lambda p:[(x*K,y*K) for x,y in p]
fora=masc(lambda g:(g.polygon(z([(0,-5)]+[(0,34)]+sobe+[(W,34),(W,-5)]),fill=255),g.polygon(z([(0,H+5),(0,858)]+desce+[(W,858),(W,H+5)]),fill=255))); tronco=(np.sqrt(((a-fb)**2).sum(-1))>60)
a=a*(1-fora)+fb*fora
for p,y0 in((sobe,34),(desce,858)):
    L=masc(lambda g:g.line(z(p),fill=255,width=round(4*K),joint='curve')); y=int(y0); xs=np.where(tronco[y,440:760])[0]+440; faixa=np.zeros((H,W,1)); faixa[:,xs[0]:xs[-1]+1]=1; L=L*faixa; a=a*(1-L)+TC*L
# o poleiro é o talo de uma folha, que não se divide em forquilha: fica uma ponta só de cada lado
for cx,cima,baixo in(((0,200),[(203,591.7),(170,604.6),(140,618),(110,634),(86,649)],[(203,616.2),(172,629.8),(142,644),(118,656),(97,667)]),((1000,W),[(997,592),(1030,604),(1060,618),(1090,633.5),(1114,649)],[(997,616.4),(1030,630),(1060,645),(1083,656.5),(1103,667)])):
    zona=np.zeros((H,W,1)); zona[584:705,cx[0]:cx[1]]=1; a=a*(1-zona)+fb*zona; cont=cima+baixo[::-1]; pt=((cima[-1][0]+baixo[-1][0])/2,(cima[-1][1]+baixo[-1][1])/2); rr=np.hypot(cima[-1][0]-pt[0],cima[-1][1]-pt[1])
    L=masc(lambda g:(g.line(z(cima),fill=255,width=round(3.9*K),joint='curve'),g.line(z(baixo),fill=255,width=round(3.9*K),joint='curve'),g.ellipse([(pt[0]-rr-2.2)*K,(pt[1]-rr-2.2)*K,(pt[0]+rr+2.2)*K,(pt[1]+rr+2.2)*K],fill=255))); D=masc(lambda g:(g.polygon(z(cont),fill=255),g.ellipse([(pt[0]-rr+2.2)*K,(pt[1]-rr+2.2)*K,(pt[0]+rr-2.2)*K,(pt[1]+rr-2.2)*K],fill=255)))
    D2=masc(lambda g:(g.line(z(cima),fill=255,width=round(3.9*K),joint='curve'),g.line(z(baixo),fill=255,width=round(3.9*K),joint='curve'))); a=a*(1-L)+TC*L; a=a*(1-D)+np.array([221,213,191.])*D; a=a*(1-D2)+TC*D2
cara=np.zeros((H,W),bool); cara[338:368,774:808]=True; esc=cara&(a.sum(-1)<430); esc=nd.binary_dilation(esc,iterations=2)&cara; a[esc]=np.median(a[345:360,760:772].reshape(-1,3),0)
Image.fromarray(a.round().clip(0,255).astype('uint8')).save('bio-d070-pronto.png')
