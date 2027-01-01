# grupo2.py: conserto por programa de 26 desenhos apontados na revisão dos 532 (01/01/2027). Uma função por desenho; as peças saem do próprio
# desenho (ou de outro do site, dito na função) e só linha, fio, seta e cor lisa são traçados aqui.
#   SAI=pasta python3 grupo2.py [id ...]     (sem id: todos)
import sys
from ferr import *

def solta(b,fraco=170):
    "apaga os fiapos: o que ficou solto e é todo meio transparente"
    n,k=nd.label(b[...,3]>3,np.ones((3,3))); m=nd.maximum(b[...,3],n,range(k+1)); b[(m[n]<fraco)|(b[...,3]<=3)]=0; return b
def apara(d,folga=10):
    "corta a sobra transparente, para o desenho continuar centrado no cartão"
    y,x=np.where(d[...,3]>20); p=d[max(0,y.min()-folga):y.max()+1+folga,max(0,x.min()-folga):x.max()+1+folga]; H,W=d.shape[:2]
    return aumenta_tela(p,*(max(0,folga-a) for a in (x.min(),y.min(),W-1-x.max(),H-1-y.max())))

def fis_d021(d):
    for y0,y1 in ((10,140),(265,395)): d[y0:y1,230:452]=d[y0:y1,230:452][:,::-1].copy()
    return d
def fis_d055(d):
    # o encaixe e o começo do fio da 2ª lâmpada, repetidos na 1ª e na 3ª (as três são iguais, a 144 px uma da outra)
    o=d.copy()
    for a,b,dx in ((303,330,-144),(250,275,144),(303,330,144)): d[103:128,a+dx:b+dx]=o[103:128,a:b]
    return d
def fis_d022(d):
    e=pedaco(d,cx(731,130,786,155),0); return cola(d,e,565,342,centro=False,atras=True)
def fis_d057(d):
    pilha=pedaco(d,cx(12,32.5,83,171.5),0); d=aumenta_tela(d,b=12)
    # o fio grosso ganha 12 px em cima e embaixo, para a pilha (igual à do circuito de cima) caber entre os cantos
    for y0,y1,dy,r in ((222,270,-12,272),(360,410,12,358)):
        p=d[y0:y1,82:522].copy(); d[y0:y1,82:522]=0; d[y0+dy:y1+dy,82:522]=p
        for y in (range(y1+dy,y1) if dy<0 else range(y0,y0+dy)): d[y,494:522]=d[r,494:522]
    q=d[205:,82:120].copy(); d[205:,:326]=0; d[205:,288:326]=q; d[246:390,288:326]=0
    d[237:250,288:300]=d[236,288:300]; d[246:250,300:326]=d[245,300:326]; d[383:390,288:314]=d[390,288:314]
    return cola(d,pilha,300,316.5)
def mat_d011(d):
    # a moeda inteira: a metade de cima da 1ª moeda da pilha da direita com a metade de baixo da última
    m=np.zeros((100,232,4)); m[:69]=d[166:235,497:729]; m[69:]=d[374:405,491:723]; m[62:69]=m[69]
    m[62:69]=np.where(np.abs(np.arange(232)-115.5)[None,:,None]<100,d[228:235,497:729],m[62:69])
    s=.78; m=transforma(m,esc=s); seta=transforma(pedaco(d,[(100,5),(610,5),(610,158),(480,158),(200,252),(100,252)]),-5,.7)
    n=np.zeros((420,540,4))
    for cxx,k,jeito in ((106,5,(0,7,-5,6,-3)),(434,6,(0,-6,5,-7,6,-2))):
        for i in range(k): cola(n,m,cxx+jeito[i]*s,404-38-i*46.5*s)
    return cola(n,seta,273,100)

def refaz_contorno(d,x0,y0,x1,y1,w=3.7,traco=(62,24,4),centro=None):
    "na caixa, só fica o miolo cinza da mola (ou a mancha amarela que passa por centro) e um contorno novo em volta; o resto some. Mede em 4x, para não serrilhar"
    m=6; b=d[y0-m:y1+m,x0-m:x1+m]
    f=lambda c:np.array(Image.fromarray(c.astype('float32'),'F').resize((c.shape[1]*4,c.shape[0]*4),Image.BICUBIC))
    miolo=(f(b[...,:3].min(-1))>100)&(f(b[...,:3].max(-1)-b[...,:3].min(-1))<48)&(f(b[...,3])>200); miolo=nd.binary_opening(miolo,np.ones((5,5)))
    if centro: n,_=nd.label((f(b[...,:3].mean(-1))>140)&(f(b[...,0]-b[...,2])>40)); miolo=nd.binary_fill_holes(n==n[(centro[1]-y0+m)*4,(centro[0]-x0+m)*4])
    c=np.clip((w-nd.distance_transform_edt(~miolo)/4)*4+.5,0,1); red=lambda a:a.reshape(a.shape[0]//4,4,-1,4).mean((1,3)); c,g=red(c),red(miolo.astype(float))
    n=b.copy(); novo=(1-g)*((b[...,:3].mean(-1)>55)|(b[...,3]<200))
    n[...,:3]=b[...,:3]*(1-novo[...,None])+np.array(traco,float)*novo[...,None]; n[...,3]=c*255; d[y0:y1,x0:x1]=n[m:-m,m:-m]
def fis_d017(d):
    # tracejadas velhas: some a coluna inteira onde não há mola atrás; encostado na mola, o contorno é refeito
    for y,X in ((128,((66,168),(252,290),(440,546))),(231,((66,97),(252,356),(440,546))),(321,())):
        b=d[y-4:y+5]; b[:,(d[y-6,:,3]<25)&(d[y+6,:,3]<25)]=0
        for a,c in X: refaz_contorno(d,a,y-5,c,y+6)
    tira(d,[(330,132.6),(336,130.9),(342,128.4),(347,125.3),(350,122.5),(360,122.5),(360,133)]); d[317:326,462:536]=d[371:380,462:536]; d[314:326,266:342]=d[398:410,460:536]
    # a mola sem peso ganha o mesmo gancho das outras: assim o fim dela se mede igual (29 px a cada peso)
    rabo=pedaco(d,cx(282,244,314,271.5),0); ponta=transforma(pedaco(d,cx(112,215,127,236),0),-90,.93); d[214:240,97:130]=0
    y,x=np.where(d[244:272,282:314,3]>4); cola(d,rabo,97+x.min(),215+y.min(),centro=False); cola(d,ponta,119.5,240)
    t=np.zeros_like(d)
    for y in (244.5,273,302):
        for x in np.arange(14,590,20.6): risca(t,[(x,y),(x+10,y)],2.4,(130,45,8))
    return cola(d,t,0,0,centro=False,atras=True)
def preenche(d,m,bom):
    "enche a máscara m com a cor do ponto bom mais perto, suavizada: some o remendo"
    i=nd.distance_transform_edt(~bom,return_distances=False,return_indices=True); c=d[...,:3][i[0],i[1]]; return sobre_cor(d,m,np.stack([nd.gaussian_filter(c[...,k],3) for k in range(3)],-1))
def sobre_cor(d,m,c): d[...,:3]=d[...,:3]*(1-m[...,None])+c*m[...,None]; d[...,3]=np.maximum(d[...,3],m*255); return d
def sem_termometro(d,x,cabelo=None,barra=None):
    "x leva as medidas da 1ª pessoa para a da vez; dentro do queixo volta a pele, fora volta o cabelo (ou nada); a linha do queixo e a da boca continuam"
    L=lambda p:[(x(a),y) for a,y in p]; queixo=curva([(122,112),(117.5,121.5),(113,128.3),(107,133.3),(99,137.3),(90,139.5)])
    t=mascara(d,[L([(88.5,119.5),(91,115.5),(99,114),(127,134),(117,144)]),L(bola(122.5,139,9.5))])
    cara=mascara(d,L(queixo+[(78,139.5),(78,86),(122,86)])); esc=(40,24,16)
    lim=(d[...,:3].mean(-1)>140)&(d[...,3]>250)&(nd.distance_transform_edt(t<.05)>1.5)
    f=t*(1-cara); pelo=mascara(d,cabelo) if cabelo else np.ones_like(t)*bool(barra)
    d[...,3]*=1-f*(1-pelo)
    if cabelo or barra: sobre(d,f*pelo,cor(d,*(barra or (627,122))))
    preenche(d,t*cara,lim&(cara>.9)); t=np.clip(nd.gaussian_filter(t,.8)*2,0,1)
    for p in (L(queixo),cabelo and cabelo[:-2]):
        if p: sobre(d,mlinha(d,p,2.1)*t,esc)
    return risca(d,L(curva([(86.5,119.7),(91,117.9),(99,117.2),(107,118.4),(113.5,121.8)])),2.1,esc)
def mat_d005(d):
    sem_termometro(d,lambda a:a); sem_termometro(d,lambda a:a+193,barra=(322,128)); sem_termometro(d,lambda a:562-a)
    return sem_termometro(d,lambda a:753.5-a,cabelo=curva([(621.5,132),(625,136.5),(635,140.5),(648,143.5),(662,146)])+[(662,100),(621.5,100)])

def apaga(d,caixa,semente,tol=45,traco=(50,25,12),larg=2.5):
    "tira uma mancha de fundo (parede, brilho) a partir de um ponto dela, até os contornos; a borda misturada volta a ser só contorno, meio transparente"
    x0,y0,x1,y1=caixa; b=d[y0:y1,x0:x1]; S=semente if isinstance(semente,list) else [semente]; g=np.zeros(b.shape[:2],bool)
    for p in S:
        c=b[p[1]-y0,p[0]-x0,:3]; n,_=nd.label((np.sqrt(((b[...,:3]-c)**2).sum(-1))<tol)&(b[...,3]>6)); k=n[p[1]-y0,p[0]-x0]; g|=(n==k)&(k>0)
    dist,i=nd.distance_transform_edt(~g,return_indices=True); q=(dist<=larg)&~g&(b[...,3]>6); f=b[...,:3][i[0],i[1]]; t=np.array(traco,float)
    k=np.clip(((b[...,:3]-f)*(t-f)).sum(-1)/np.maximum(((t-f)**2).sum(-1),1),0,1); u=q&(k<.97)
    b[...,:3]=np.where(u[...,None],t,b[...,:3]); b[...,3]=np.where(u,b[...,3]*k,b[...,3]); b[g]=0; return d
def fis_d026(d):
    # o canto de baixo à direita passa a ser o espelho do canto da esquerda (a caixa é simétrica em x=230)
    e=np.roll(d[:,::-1],-1,1); m=mascara(d,[(387,300),(461,300),(461,420),(351,420),(351,353),(387,353)])[...,None]; return d*(1-m)+e*m
def fis_d035(d):
    apaga(d,(45,25,265,165),(55,60)); d[:,:25]=0; solta(d[25:165,45:265])
    for c in ((45,151,126,161.5),(150.6,153.5,195.2,161.5),(219.2,151,250,161.5),(236,142.5,250,168),(228,45,250,65),(236,60,239,68)): tira(d,cx(*c))
    return apara(d)
def fis_d033(d):
    apaga(d,(18,110,40,146),(28,125),60); return risca(d,curva([(20.5,144.2),(24.5,142.7),(29,141.6),(35,140.9)]),1.9,(66,32,16))
def fis_d070(d):
    for x in (0,425): troca(d,cx(x+20,80,x+205,292),(247,192,138),(186,219,229),60,110)
    return d
def mat_d037(d):
    # parábola de verdade (y = 372 - 0,00971x²), com a mesma grossura do começo ao fim; as bolinhas sobem 9 px para ficar nela
    b1,b2=pedaco(d,bola(66,209,11.5)),pedaco(d,bola(331.5,209,11.5)); d[:]=0; E=(43,33,26); x=np.linspace(-183.5,183.5,160)
    P=[(198.5+a,372-.00971*a*a) for a in x]
    risca(d,P,16,E); risca(d,P,9.5,(242,113,91))
    for y in np.arange(20,410,27.6): risca(d,[(198.5,y-3.5),(198.5,y+6.5)],8.2,E); risca(d,[(198.5,y-3.5),(198.5,y+6.5)],4.2,(250,243,218))
    cola(d,b1,65.5,200); return cola(d,b2,331.5,200)
def mat_d047(d):
    return apaga(d,(140,0,425,420),[(230,250),(345,250),(230,395),(345,395)],60,(45,25,14),3)
def fis_d018(d):
    # as três barras ficam do tamanho da de baixo (112 px), sem sair do meio de cada bola; a divisa da barra do meio continua na metade
    for l in ([*range(3,64),*range(76,139)],[*range(148,184),*range(190,240),*range(246,284)]):
        b=d[l,120:170].copy(); d[l[0]:l[-1]+1,120:170]=0; d[l[0]+6:l[0]+6+len(l),120:170]=b
    return d
def fis_d037(d):
    P=[]
    for y in (160,213,266):
        for x in (591.5,640.5,689.5): P.append((x,y,pedaco(d,bola(x,y,22),0)))
    d[110:320,545:734]=0
    for x,y,p in P: cola(d,p,x,y); risca(d,bola(x,y,21.5)+[(x+21.5,y)],2.8,(45,28,18))
    return apara(d)

def fis_d052(d):
    refaz_contorno(d,345,112,500,249,3.6,(74,46,14),(430,170))
    for a,b,c in ((340,401,(392,250)),(440,500,(450,250))): apaga(d,(a,248,b,275),c,70,(60,30,12),2.5)
    solta(d[246:275,340:400]); solta(d[246:275,442:500]); return d
def pedaco_em(d,pol):
    "recorta a peça e diz onde ela estava"
    o=d.copy(); o[...,3]*=mascara(d,pol); y,x=np.where(o[...,3]>4); return o[y.min():y.max()+1,x.min():x.max()+1],x.min(),y.min()
def raios(d,x,y):
    "só os raios amarelos em volta da lâmpada que passa por x,y (o vidro e o contorno dela ficam de fora)"
    n,_=nd.label((d[...,:3].mean(-1)>120)&(d[...,3]>200)); v=nd.binary_dilation(n==n[y,x],iterations=7); v[335:,x-46:x+46]=True
    o=d.copy(); o[...,3]*=~v*((d[...,0]-d[...,2]>30)&(d[...,:3].mean(-1)>105)&(d[...,0]>150)); return o
def pinta_raios(r): r[...,:3]=(248,186,28); r[...,3]=np.where(r[...,3]>110,255,r[...,3]); return r
def fis_d053(d):
    # raios num amarelo que aparece no claro. Os da esquerda da lâmpada forte saíam cortados atrás do cronômetro: viram o espelho dos da direita, e a lâmpada anda 40 px
    d=aumenta_tela(d,dr=40); e,r=raios(d,165,200),raios(d,577,200); e[:,320:]=0; r[:,:385]=0
    relogio=np.maximum.reduce([mascara(d,bola(372,223,51)),mascara(d,bola(372,156,22)),mascara(d,[(390,182),(405,164),(421,177),(408,192)])])
    for k in (e,r): k[376:]=0; d[...,3]*=1-nd.binary_dilation(k[...,3]>0,iterations=1)*(relogio<.5)*(d[...,:3].mean(-1)>95)
    solta(d[:,:480]); lamp=d[:,480:782].copy(); d[:,480:]=0; d[:,520:822]=lamp
    m=r[:,566:782].copy(); r[:]=0; r[:,606:822]=m; r[:,412:606]=m[:,:21:-1]
    for k in (e,r): cola(d,pinta_raios(k),0,0,centro=False,atras=True)
    return d
def fis_d054(d):
    # cada lâmpada fica com um fio em cima e um embaixo, como a primeira: sai o fio da esquerda da 2ª e da 3ª
    for dx in (238,464):
        x=442 if dx==238 else 668; d[34:316,x:x+20]=0; d[300:348,x:262+dx]=0; d[276:348,256+dx:300+dx]=d[276:348,256:300]; d[16:36,x:x+20]=d[16:36,420:421]
    return d
def fis_d061(d):
    # sai o laço que não ligava nada e o fio da lâmpada ganha miolo, da caixa até o soquete
    d[286:313,40:80]=d[330:331,40:80]
    for p in (cx(0,280,66,420),cx(0,364,126,420),[(122,360.5),(165,361.9),(165,420),(122,420)]): tira(d,p)
    risca(d,[(122,358.5),(162,359.9)],3.1,(58,32,10)); c=(92,99,97); E=(66,36,12)
    v=d[...,3]<128; n,_=nd.label(v[226:330,383:552]); k=n[310-226,440-383]; m=np.zeros(v.shape); m[226:330,383:552]=n==k
    z=np.zeros_like(d); z[...,:3]=c; z[...,3]=nd.binary_dilation(m,iterations=2)*255; cola(d,z,0,0,centro=False,atras=True)
    sobre(d,mascara(d,[(368,287),(384,285.3),(384,298),(368,297)]),c); risca(d,[(368.5,287.6),(376,286),(385,284.8)],3.6,E); return d
def fis_d068(d):
    # o motorista do carro azul, de cabelo preto, entra também no vermelho
    p,x,y=pedaco_em(d,[[(196,239.5),(232,239.5),(247,262),(248,290.5),(196,290.5)],[(249,290.5),(249,285),(256,272),(262,272),(268,283),(264,290.5)]]); p[...,3]*=1-perto(p,(251,248,240),16,40)
    troca(p,cx(0,0,80,60),(165,104,62),(70,54,52),50,80); return cola(d,p,x-29,y-220,centro=False)
def fis_d003(d):
    E=(43,26,10); forma(d,[(546,176),(563.5,176),(563.5,217),(577,217),(555,245),(533,217),(546,217)],(241,235,203),3.2,E); X,Y=116.5,208
    for k in range(12): a=np.pi*k/6; g=14 if k%3==0 else 8; risca(d,[(X+69*np.sin(a),Y-69*np.cos(a)),(X+(69-g)*np.sin(a),Y-(69-g)*np.cos(a))],3.6,E)
    forma(d,[(X-4.5,Y-3),(X+4.5,Y+4),(X+39,Y-44)],(120,104,76),3,E); return forma(d,bola(X,Y,7.5),(120,104,76),3.2,E)
def mat_d006(d):
    # as casas encostam nos caminhos; a ponta dos caminhos de baixo cresce um pouco, para entrar atrás da casa
    casas=[(pedaco(d,cx(*c),0),c[0]+x,c[1]) for c,x in (((24,62,214,240),45),((578,62,768,240),-45),((1129,62,1322,240),-135))]
    L=[pedaco_em(d,cx(215,20,577,320)),pedaco_em(d,cx(769,20,1128,320))]; n=np.zeros_like(d)
    for p,x,y,dx in ((*L[0],0),(*L[1],-90)): cola(n,p,x+dx,y,centro=False)
    for a,b,sx in (((238,205),(220,235),1),((556,205),(574,235),-1),((699,190),(682,219),1),((1020,190),(1037,219),-1)):
        u=(.866*sx,.5); q=[(a[0]+u[0]*2,a[1]-3),(b[0]+u[0]*2,b[1]+3),(b[0]+u[0]*36,b[1]+u[1]*36+3),(a[0]+u[0]*36,a[1]+u[1]*36-3)]; p,x,y=pedaco_em(n,q)
        for k in (24,46): cola(n,p,x-round(k*u[0]),y-round(k*u[1]),centro=False)
    for p,x,y in casas: cola(n,p,x,y,centro=False)
    return apara(n,14)
def mat_d028(d):
    return risca(d,[(566.5,50.3),(574.5,44.5)],3.4,(30,26,16))
def mat_d057(d):
    # dente rachado à esquerda e dentes de baixo mais afastados que os de cima (assim ela não giraria): o dente bom ao lado é girado 20 graus para o lugar do rachado, e a metade de baixo vira o espelho da de cima. São 18 dentes iguais
    X,Y=196.5,223.; setor=lambda a,b,r0=116,r1=192:[(X+r*np.cos(np.radians(g)),Y-r*np.sin(np.radians(g))) for r,G in ((r1,np.linspace(a,b,40)),(r0,np.linspace(b,a,40))) for g in G]
    o=d.copy(); o[...,:3]*=o[...,3:]/255.; g=np.stack([np.array(Image.fromarray(o[...,k].astype('float32'),'F').rotate(20,Image.BICUBIC,center=(X+.5,Y+.5))) for k in range(4)],-1).clip(0,255); g[...,:3]=(g[...,:3]/np.maximum(g[...,3:]/255.,1e-3)).clip(0,255)
    m=mascara(d,setor(159.5,180.5)); m[:,:3]=0; d=np.where(m[...,None]>.5,g,d); m=mascara(d,setor(-180,-19))[...,None]>.5; n=np.zeros_like(d); k=np.arange(224,d.shape[0]); n[k]=d[446-k]; n[223]=d[223]; d=np.where(m,n,d)
    for q in (cx(20,0,300,110),[(385,70),(590,70),(590,138),(560,118),(480,105),(420,112),(390,130)]):
        n,k=nd.label((mascara(d,q)>.5)&(d[...,3]>6)); t=nd.sum(n>0,n,range(k+1)); d[(n>0)&(t[n]>300)&(t[n]<4000),:3]=MEIO
    return d
def mat_d045(d):
    # célula verde com núcleo roxo fora do meio, cada uma num lugar, e três organelas: não parece mais outra coisa
    V,N=(196,226,150),(128,98,172)
    C=[(293.5,85),(223.5,266),(362.5,266),(83.5,449),(223.5,449),(362.5,449),(502.5,449)]
    J=[(-22,-14),(20,-20),(-18,22),(-24,8),(14,-24),(24,12),(-10,-25)]
    for (x,y),(a,b) in zip(C,J):
        q=bola(x,y,69); cena=(d[...,:3].mean(-1)>150)&(mascara(d,q)>.9)
        h,w=np.where((mascara(d,q)>.9)&(perto(d,(242,123,100),40,60)>.9)); u,v=w.mean()+.5,h.mean()+.5
        nuc=pedaco(d,bola(u,v,23),0); preenche(d,mascara(d,bola(u,v,27)),cena&(mascara(d,bola(u,v,30))<.01)); troca(d,q,(250,231,199),V,70,120)
        cola(d,nuc,x+a,y+b); troca(d,bola(x+a,y+b,22),(242,123,100),N,60,110); k=np.arctan2(b,a)
        for g,r,o in ((2.3,38,.5),(3.3,30,2.2),(4.1,42,1.2)):
            px,py=x+r*np.cos(k+g),y+r*np.sin(k+g); C1,S1=np.cos(o),np.sin(o)
            forma(d,[(px+8*np.cos(h)*C1-5*np.sin(h)*S1,py+8*np.cos(h)*S1+5*np.sin(h)*C1) for h in np.linspace(0,6.2,40)],(120,172,84),2.4,(58,48,26))
    return d
def faixa(p,w):
    "contorno de uma linha quebrada grossa, com a quina viva (a dobra do raio no espelho)"
    p=[np.array(q,float) for q in p]; u=[(b-a)/np.hypot(*(b-a)) for a,b in zip(p,p[1:])]; n=[np.array([-v[1],v[0]]) for v in u]; e=[]
    for i,q in enumerate(p):
        m=n[0] if i==0 else n[-1] if i==len(p)-1 else (n[i-1]+n[i])/(1+n[i-1]@n[i]); e.append(m*w/2)
    return [tuple(q+k) for q,k in zip(p,e)]+[tuple(q-k) for q,k in zip(p[::-1],e[::-1])]
def fis_d039(d):
    E,A=(58,32,12),(252,242,168); X0,X1,CY,RX,RY=233.2,1146.5,131,19.9,102.6; H,W=d.shape[:2]; yy,xx=np.mgrid[:H,:W]
    # 1. sai o facho largo; a cabeça do abajur gira para apontar para o vidro a 50 graus
    d[:,1164:]=0; apaga(d,(40,110,240,345),(180,200),50,(60,36,14),3)
    fx=mascara(d,[(70,279),(240,90),(240,250),(116,334)])*(1-mascara(d,bola(93,308,20)))
    d[...,3]*=1-fx*((d[...,3]<235)|(mascara(d,[(78,280),(240,90),(240,250),(122,330)])>.5))
    cab=np.zeros((160,160,4)); cab[:96]=np.pad(d[252:348,0:140],((0,0),(20,0),(0,0))); d[252:348,0:140]=0; cab=transforma(cab,8.6)
    # 2. vidro limpo: cada linha é completada na horizontal por cima do raio velho
    fora=lambda c,f:((xx-c)/(RX+f))**2+((yy-CY)/(RY+f))**2>1
    dentro=(xx>X0)&(xx<X1)&(yy>31)&(yy<231)&fora(X0,0)&fora(X1,0)
    raio=dentro&((d[...,:3].mean(-1)<160)|(d[...,2]<d[...,0]-5)); raio=nd.binary_dilation(raio,iterations=4)
    for y in range(32,231):
        o,f=np.where(dentro[y]&~raio[y])[0],np.where(dentro[y]&raio[y])[0]
        for c in range(3): d[y,f,c]=np.interp(f,o,nd.median_filter(d[y,o,c],9))
    for a,b in ((23,32),(230,238)): d[a:b,234:1146]=d[a:b,600:601]
    for c in (X0,X1): forma(d,bola(c,CY,RX,RY),(196,235,246),5,E)
    # 3. o raio: entra a 50 graus, anda a 30,7 (n = 1,5) e bate três vezes com o mesmo ângulo, até sair de novo a 50
    i=np.radians(50); r=np.arcsin(np.sin(i)/1.5); t=np.tan(r); W1,W2=22,13; f=W1/2/np.cos(r); T,B=28.3+f,233.6-f; L=(89,303)
    y0=L[1]-(X0-L[0])*np.tan(i); x1=X0+(y0-T)/t; x2=x1+(B-T)/t; x3=x2+(B-T)/t; y1=T+(X1-x3)*t
    v=np.array([np.cos(i),np.sin(i)]); S=np.array([X1,y1]); P=[L,(X0,y0),(x1,T),(x2,B),(x3,T),(X1,y1),tuple(S+v*118)]
    g=np.array([-v[1],v[0]]); K=[tuple(S+v*114+g*23),tuple(S+v*114-g*23),tuple(S+v*160)]
    sobre(d,mascara(d,[faixa(P,W1),K]),E); risca(d,K+[K[0]],9,E); sobre(d,mascara(d,[faixa(P,W2),K]),A)
    for c in (X0,X1): risca(d,[(c+RX*np.sin(a),CY-RY*np.cos(a)) for a in np.linspace(0,np.pi,60)],5,E)
    return apara(cola(d,cab,60,332))

if __name__=='__main__':
    F={k.replace('_','-'):f for k,f in globals().copy().items() if k[:4] in ('mat_','fis_')}
    for i in sys.argv[1:] or F: salva(i,F[i](abre(i)))
