# ferr.py: as ferramentas de conserto da revisão dos 532 desenhos (01/01/2027). Trabalham no webp do site (420 px de altura, com transparência) e só
# mexem no pedaço pedido: o resto do desenho fica igual. Coordenadas em pixels do webp (x para a direita, y para baixo); polígono = [(x,y),...].
#   d=abre('his-d041'); contorna(d,cx(10,380,200,420)); salva('his-d041',d)
# Lê de ENTRA (o desenho do site) e grava em SAI (pasta da prova), nunca por cima do original.
import os,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
AQUI=os.path.dirname(os.path.abspath(__file__)); ENTRA=os.environ.get('ENTRA',os.path.join(AQUI,'../../../public/ilustracoes/flash2d')); SAI=os.environ.get('SAI','novos')
TRACO=(43,33,26); K=4
CAIXA={'bio':((233,246,204),(40,50,12)),'qui':((255,228,236),(73,26,50)),'mat':((227,238,250),(16,45,83)),'por':((242,232,250),(54,34,76)),'fis':((255,231,213),(71,34,11)),'geo':((217,245,225),(17,54,37)),'his':((244,232,215),(55,43,28)),'fs':((254,240,206),(56,44,12)),'ing':((255,230,225),(78,25,27))}
def abre(i):
    "desenho do site como matriz HxWx4 de 0 a 255 (float)"
    return np.array(Image.open(i if os.sep in i else f'{ENTRA}/{i}.webp').convert('RGBA')).astype(float)
def salva(i,d,q=92):
    os.makedirs(SAI,exist_ok=True); Image.fromarray(d.clip(0,255).round().astype('uint8'),'RGBA').save(f'{SAI}/{i}.webp','WEBP',quality=q,method=6,alpha_quality=100)
def cx(x0,y0,x1,y1): return [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
def bola(x,y,r,ry=None):
    t=np.linspace(0,2*np.pi,73)[:-1]; return [(x+r*np.cos(a),y+(ry or r)*np.sin(a)) for a in t]
def curva(p,fecha=False,n=14):
    "pontos suavizados (Catmull-Rom) que passam por todos os pontos dados"
    p=[np.array(q,float) for q in p]; m=len(p); g=(lambda i:p[i%m]) if fecha else (lambda i:p[min(max(i,0),m-1)]); o=[]
    for i in range(m if fecha else m-1):
        a,b,c,e=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.arange(n)/n: o.append(tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3)))
    return o if fecha else o+[tuple(p[-1])]
def mascara(d,pol):
    "0 a 1, serrilha suavizada; pol = polígono, lista de polígonos ou matriz pronta"
    if isinstance(pol,np.ndarray): return pol.astype(float)
    if pol and isinstance(pol[0][0],(list,tuple)): return np.maximum.reduce([mascara(d,q) for q in pol])
    H,W=d.shape[:2]; im=Image.new('L',(W*K,H*K),0); ImageDraw.Draw(im).polygon([(x*K,y*K) for x,y in pol],fill=255); return np.array(im.resize((W,H),Image.BOX))/255.
def mlinha(d,pts,w):
    H,W=d.shape[:2]; im=Image.new('L',(W*K,H*K),0); g=ImageDraw.Draw(im); q=[(x*K,y*K) for x,y in pts]; g.line(q,fill=255,width=max(1,round(w*K)),joint='curve'); r=w*K/2
    for x,y in (q if len(q)<400 else q[::2]+[q[-1]]): g.ellipse([x-r,y-r,x+r,y+r],fill=255)
    return np.array(im.resize((W,H),Image.BOX))/255.
def sobre(d,m,cor,op=1.):
    "pinta a cor por cima onde m (0 a 1), somando a opacidade"
    m=m*op; a=d[...,3]/255.; o=m+a*(1-m); s=np.maximum(o,1e-6)[...,None]; d[...,:3]=(np.array(cor[:3],float)*m[...,None]+d[...,:3]*(a*(1-m))[...,None])/s; d[...,3]=o*255; return d
def risca(d,pts,w=2.6,cor=TRACO): return sobre(d,mlinha(d,pts,w),cor)
def forma(d,pol,cor,w=2.6,traco=TRACO):
    "forma cheia com contorno escuro (w=0: sem contorno)"
    sobre(d,mascara(d,pol),cor); return risca(d,list(pol)+[pol[0]],w,traco) if w else d
def tira(d,pol):
    "deixa transparente"
    d[...,3]*=1-mascara(d,pol); return d
def perto(d,cor,t0=30,t1=60):
    "1 onde a cor do ponto é parecida com a dada (distância até t0), caindo a 0 em t1"
    return np.clip((t1-np.sqrt(((d[...,:3]-np.array(cor,float))**2).sum(-1)))/(t1-t0),0,1)*(d[...,3]>40)
def troca(d,pol,de,para,t0=40,t1=90,sombra=True):
    "troca uma cor por outra só dentro do polígono, sem tocar no contorno; sombra=True guarda claro e escuro da pintura"
    m=(mascara(d,pol)*perto(d,de,t0,t1))[...,None]; n=np.array(para,float)+((d[...,:3]-np.array(de,float)).mean(-1,keepdims=True) if sombra else 0); d[...,:3]=d[...,:3]*(1-m)+n*m; return d
def cor(d,x,y,r=2):
    "cor mediana em volta do ponto"
    p=d[max(0,y-r):y+r+1,max(0,x-r):x+r+1].reshape(-1,4); p=p[p[:,3]>200]; return tuple(np.median(p[:,:3],0)) if len(p) else None
def pedaco(d,pol,folga=2):
    "recorta uma peça (com a transparência); devolve matriz pequena"
    o=d.copy(); o[...,3]*=mascara(d,pol); y,x=np.where(o[...,3]>4); return o[max(0,y.min()-folga):y.max()+1+folga,max(0,x.min()-folga):x.max()+1+folga]
def transforma(p,ang=0,esc=1.,escy=None,espelha=False,vira=False):
    "gira (graus, sentido anti-horário), aumenta ou espelha uma peça sem franja escura"
    q=p.copy(); q[...,:3]*=q[...,3:]/255.
    if espelha: q=q[:,::-1]
    if vira: q=q[::-1]
    f=[Image.fromarray(q[...,c].astype('float32'),'F') for c in range(4)]; w,h=f[0].size; ey=escy or esc; f=[c.resize((max(1,round(w*esc)),max(1,round(h*ey))),Image.LANCZOS) for c in f]
    if ang: f=[c.rotate(ang,Image.BICUBIC,expand=True) for c in f]
    o=np.stack([np.array(c) for c in f],-1).clip(0,255); o[...,:3]=(o[...,:3]/np.maximum(o[...,3:]/255.,1e-3)).clip(0,255); return o
def cola(d,p,x,y,centro=True,atras=False):
    "cola a peça com o centro (ou o canto de cima à esquerda) em x,y; atras=True põe por baixo do que já existe"
    h,w=p.shape[:2]; x0,y0=(round(x-w/2),round(y-h/2)) if centro else (round(x),round(y)); H,W=d.shape[:2]; l=np.zeros_like(d); a,b,c,e=max(0,x0),max(0,y0),min(W,x0+w),min(H,y0+h); l[b:e,a:c]=p[b-y0:e-y0,a-x0:c-x0]
    cima,baixo=(d,l) if atras else (l,d); A,B=cima[...,3]/255.,baixo[...,3]/255.; o=A+B*(1-A); r=np.zeros_like(d); r[...,:3]=(cima[...,:3]*A[...,None]+baixo[...,:3]*(B*(1-A))[...,None])/np.maximum(o,1e-6)[...,None]; r[...,3]=o*255; d[:]=r; return d
def contorna(d,pol,w=2.,traco=TRACO,corta=.5,tudo=False):
    "fecha o contorno: linha escura por dentro da borda do desenho, só no trecho de borda dentro do polígono e só onde ainda não há linha (tudo=True passa por cima)"
    a=d[...,3]/255.; dentro=a>corta; di=nd.distance_transform_edt(np.pad(dentro,1))[1:-1,1:-1]-.5; m=np.clip(w-di+.5,0,1)*dentro*mascara(d,pol)
    if not tudo:
        esc=(d[...,:3].mean(-1)<95)&dentro&(di<w+2.2); esc=nd.binary_opening(esc,np.ones((1,3)))|nd.binary_opening(esc,np.ones((3,1))); g=esc&(nd.uniform_filter(esc.astype(float),7)>.17); m=m*(1-np.clip(nd.gaussian_filter(nd.binary_dilation(g,iterations=2).astype(float),.6)*1.3,0,1))
    m=np.clip(nd.gaussian_filter(m,.4)*1.15,0,1); d[...,:3]=d[...,:3]*(1-m[...,None])+np.array(traco,float)*m[...,None]; d[...,3]=np.where((m>.15)&dentro,255,d[...,3]); return d
MEIO=(118,96,76)
def risca_escuro(d,pol,claro=(245,235,205),t0=70,t1=110,traco=MEIO):
    "tracejado claro que some no fundo claro: enche os tracinhos com um marrom médio, que aparece nos dois temas (no escuro o site ainda põe o fio claro em volta)"
    m=mascara(d,pol)*perto(d,claro,t0,t1); d[...,:3]=d[...,:3]*(1-m[...,None])+np.array(traco,float)*m[...,None]; return d
def tampa(d,pol,ref=None,c=None):
    "cobre com a cor lisa do lado: ref=(x,y) de onde tirar a cor, ou c=cor"
    return sobre(d,mascara(d,pol),c or cor(d,*ref))
def aumenta_tela(d,e=0,c=0,dr=0,b=0): return np.pad(d,((c,b),(e,dr),(0,0)))
