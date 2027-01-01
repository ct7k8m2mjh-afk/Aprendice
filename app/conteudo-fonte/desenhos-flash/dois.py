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
Image.fromarray(C[cor].astype('uint8')).resize((W,H),Image.LANCZOS).save('qui-d078-pronto.png')
# bio-d070: o tronco ia até a borda da imagem e acabava cortado reto: ganha um corte arredondado em cima e embaixo; sai um risquinho solto na face do coral
b=Image.open('bio-d070.png').convert('RGB'); W,H=b.size; a=np.array(b).astype(float); fb=np.median(a[:60,:60].reshape(-1,3),0); K=4
def masc(f): m=Image.new('L',(W*K,H*K),0); f(ImageDraw.Draw(m)); return np.array(m.resize((W,H),Image.LANCZOS))[...,None]/255.
t=np.linspace(0,1,40); sobe=[(500+x*190,34-16*np.sin(np.pi*x)+2*np.sin(9*x)) for x in t]; desce=[(470+x*260,858+16*np.sin(np.pi*x)+2*np.sin(9*x)) for x in t]; z=lambda p:[(x*K,y*K) for x,y in p]
fora=masc(lambda g:(g.polygon(z([(0,-5)]+[(0,34)]+sobe+[(W,34),(W,-5)]),fill=255),g.polygon(z([(0,H+5),(0,858)]+desce+[(W,858),(W,H+5)]),fill=255))); tronco=(np.sqrt(((a-fb)**2).sum(-1))>60)
a=a*(1-fora)+fb*fora
for p,y0 in((sobe,34),(desce,858)):
    L=masc(lambda g:g.line(z(p),fill=255,width=round(4*K),joint='curve')); y=int(y0); xs=np.where(tronco[y,440:760])[0]+440; faixa=np.zeros((H,W,1)); faixa[:,xs[0]:xs[-1]+1]=1; L=L*faixa; a=a*(1-L)+TC*L
cara=np.zeros((H,W),bool); cara[338:368,774:808]=True; esc=cara&(a.sum(-1)<430); esc=nd.binary_dilation(esc,iterations=2)&cara; a[esc]=np.median(a[345:360,760:772].reshape(-1,3),0)
Image.fromarray(a.round().clip(0,255).astype('uint8')).save('bio-d070-pronto.png')
