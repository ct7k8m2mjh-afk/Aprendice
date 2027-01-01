# Consertos pequenos de 01/01/2027, por programa e sem gastar crédito, nas segundas versões de qui-d078 e bio-d070 (cena nova, feita com as fotos vistas antes).
# Entrada: os originais do Higgsfield. Saída: *-pronto.png, ainda com o fundo; depois, chave.py e fecha.py.
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
TC=np.array([45,30,25.])
# qui-d078: a imagem fica como veio do gerador (blocos, bolinhas, água e riscos). Só a barra da ligação muda: escura, sumia no tema escuro, e ela é a
# resposta da pergunta. O miolo fica creme, e o contorno que ela já tinha continua
r=np.array(Image.open('qui-d078.png').convert('RGB')).astype(float); H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]; barra=(xx>540)&(xx<660)&(yy>505)&(yy<560); alvo=np.array([23,58,65.]); d=np.sqrt(((r-alvo)**2).sum(-1))
miolo=barra&(r[...,2]>r[...,0]+8)&(d<45); miolo=nd.binary_closing(miolo,iterations=3)&barra; l,_=nd.label(miolo); t=np.bincount(l.ravel()); t[0]=0; miolo=nd.binary_fill_holes(l==t.argmax()); m=nd.gaussian_filter(miolo.astype(float),.7)[...,None]
r=r*(1-m)+np.array([245,238,214.])*m; Image.fromarray(r.round().clip(0,255).astype('uint8')).save('qui-d078-pronto.png'); print('miolo da barra',int(miolo.sum()),'px')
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
