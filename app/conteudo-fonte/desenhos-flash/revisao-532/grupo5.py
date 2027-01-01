# grupo5.py: segunda passada, sobre o resultado dos outros grupos: o que os leitores de fora acharam nos desenhos já consertados (01/01/2027).
# Uma função por desenho, chamada pelo monta.py depois do conserto principal. Medidas em pixels do webp.
import re
from grupo0 import *
def tapa(d,pol,c): return sobre(d,mascara(d,pol)*(d[...,3]>200),c)
def branco(d,pol,pele): return troca(d,pol,(250,246,228),pele,55,120,sombra=False)
def cheio(d,pol,de,para,lim=120):
    "brilho meio transparente em volta de lâmpada ou átomo vira disco de borda firme: no tema escuro o esfumado acabava num anel"
    a=d[...,3]; raio=nd.binary_dilation((d[...,1]>205)&(d[...,2]<190)&(a>235),iterations=1)&(de[1]<190); m=(mascara(d,pol)>.5)&(a<252)&(perto(d,de,70,130)>.1)&~raio; g=nd.gaussian_filter(a*m+255*((a>=252)&~m),.8); o=np.clip((g-lim)/26+.5,0,1)*255; d[...,:3]=np.where(m[...,None],np.array(para,float),d[...,:3]); d[...,3]=np.where(m,o,a); return d

def devolve(d,i,pol):
    "traz de volta o desenho de antes dentro do polígono"
    m=mascara(d,pol)[...,None]; return np.where(m>.5,abre(i)[:d.shape[0],:d.shape[1]],d)
def disco(d,x,y,r,c): return cola(d,forma(np.zeros_like(d),bola(x,y,r),c,0),0,0,centro=False,atras=True)
def his_d044(d):
    # o eleitor tinha três mãos: sai a que só aparecia na beirada do papel; fica uma no papel e outra na rédea
    q=[(210,99),(230.6,99),(217.2,134),(210,133)]; c=cor(d,212,106); tira(d,[(231.8,98.4),(236,98.4),(236,130),(218,136),(217.6,134.6)]); sobre(d,mascara(d,q),c); return risca(d,[(230.9,97.4),(217.3,134.4)],1.4,(44,38,30))
def his_d068(d):
    # dedos e pontas dos pés que o gerador deixou sem pintar
    p=(226,172,130)
    for q in (cx(105,283,124,294),cx(226,328,243,338),cx(285,322,294,332)): branco(d,q,p)
    return d
def por_d009(d):
    # a jandaia tem o peito alaranjado, e não verde
    p=curva([(364.5,67),(371,69.5),(377,69),(378.5,76),(380,84),(385,92),(393,101),(397,107),(388,104),(378,98),(370,90),(365.5,79)],fecha=True); m=(mascara(d,p)*perto(d,(112,186,80),62,95))[...,None]; n=np.array((240,138,52.))+(d[...,:3]-np.array((112,186,80.))).mean(-1,keepdims=True)*.6; d[...,:3]=d[...,:3]*(1-m)+n*m; return d
def por_d020(d):
    # a tomada anda 16 px: o plugue está fora dela, e isso tem de se ver
    d=aumenta_tela(d,dr=14); q=[(538.2,280),(575,280),(575,352),(538.2,352)]; t=pedaco(d,q,0); y0=np.where((d[...,3]*mascara(d,q)).max(1)>4)[0].min(); tira(d,cx(538.2,276,594,356)); cola(d,t,552,y0,centro=False); return risca(d,[(554.6,283),(554.6,339.5)],1.9,(66,48,56))
def qui_d030(d):
    # a mão que empurrava estava deformada e sem braço: o cabo volta a ser inteiro (cópia do da outra seringa) e quem empurra é uma seta (a do fis-d026)
    aba=[(240,88),(252,98),(264,108),(276,120),(288,133),(298,147),(307,162),(314,178),(316,190)]; q=aba[:6]+[(330,147),(400,100),(400,0),(240,0)]; cabo=pedaco(d,q,0); y,x=np.where(d[...,3]*mascara(d,q)>4)
    tira(d,[(a+374.5,b+1) for a,b in aba]+[(781,190),(781,0),(614,0)]); d=aumenta_tela(d,c=26,dr=16); cola(d,cabo,x.min()+358.5,y.min()+15.5+26,centro=False,atras=True)
    risca(d,curva([(594,112),(606,118.5),(620,127),(634,137.5),(649,150),(662,163.5),(674,179),(682.5,194),(688,208),(687,213)]),3.3,(62,30,26))
    e=abre('fis-d026'); s=transforma(pedaco(e,nd.gaussian_filter(1-perto(e,cor(e,206,300),26,60),.5)*mascara(e,[(229,277),(257,322),(240.5,325),(240.5,400),(217.5,400),(217.5,325),(201,322)]),3),135,1.); return cola(d,s,759,42)
def fis_d061(d):
    # fio com a mesma grossura do começo ao fim (engrossava na curva e parecia mangueira)
    tira(d,[(383,238),(560,238),(560,345),(383,345)]); d=devolve(d,'fis-d061',cx(366,230,383,345)); tira(d,[(545.2,229),(558,229),(558,262),(545.2,262)])
    tira(d,[(382.6,268),(560,268),(560,236.5),(570,236.5),(570,345),(382.6,345)]); tira(d,[(520,236.5),(560,236.5),(560,270),(520,270)]); p=curva([(366,294),(381,290.5),(402,289),(425,296),(450,308),(476,313),(503,305),(524,286),(535,262),(538,234)]); risca(d,p,15,(74,42,12)); return risca(d,p,9.5,(88,100,102))
def his_d015(d):
    # as duas pontas de terra fecham com a linha da margem
    limpa(d,fundo_de('his-d015'),f(d,0,.735,1,1),f(d,0,.735,1,1)); return fecha(d,[cx(0,246,40,304),cx(770,238,800,309)],w=2.,estica=4)
def fs_d037(d):
    # a borda de trás da tigela e o macarrão ficaram picotados onde saíram os pauzinhos
    t=(58,30,12); risca(d,curva([(352,192.3),(362,193.6),(370,196),(377,199),(380.6,202.5)]),1.9,t); tapa(d,[(349.8,197.5),(353,197.5),(353,209),(349.8,209)],(247,230,130))
    for p in ([(346,206),(349,202),(353,200),(358,201),(362,205)],[(349,207),(352,204),(356,204),(359,207)],[(341,200.5),(347,198),(354,197.5),(361,200),(365,204.5)]): risca(d,curva(p),1.1,(150,110,40))
    return d
def ing_d072(d):
    tapa(d,[(160,393),(167,393),(166,400),(160,400)],cor(d,158,388)); return d
def fis_d026(d):
    # degrau da emenda na parede direita do vidro
    d[392:,426:460]=d[392:,425:459].copy(); d[292:393,436:460]=d[286:287,436:460]; return d
def geo_d024(d):
    # flocos picotados: bolinhas e flocos numa cor só, azul, que aparece nos dois temas
    a=d[...,3]; r,n=nd.label(nd.binary_dilation(a>50,iterations=1),np.ones((3,3))); z=(92,140,176)
    for k,s in enumerate(nd.find_objects(r)):
        h,w=s[0].stop-s[0].start,s[1].stop-s[1].start
        if max(h,w)>40: continue
        y,x=(s[0].start+s[0].stop)/2,(s[1].start+s[1].stop)/2; d[s][r[s]==k+1]=0
        if max(h,w)<14: forma(d,bola(x,y,3.3),z,0)
        else:
            q=min(h,w)/2-1.5
            for g in (0,60,120):
                v=np.array([np.cos(np.radians(g+30)),np.sin(np.radians(g+30))]); risca(d,[(x-v[0]*q,y-v[1]*q),(x+v[0]*q,y+v[1]*q)],2,z)
                for e in (-1,1):
                    b=np.array([x,y])+v*q*.6*e; [risca(d,[tuple(b),(b[0]+q*.36*np.cos(np.radians(g+30+(0 if e>0 else 180)+o)),b[1]+q*.36*np.sin(np.radians(g+30+(0 if e>0 else 180)+o)))],1.7,z) for o in (-48,48)]
    return d
def ing_d067(d):
    for q in (cx(128.5,104,131.5,117),cx(129.5,119,134,127)): tapa(d,q,cor(d,136,112))
    return d
def geo_d014(d):
    # a fumaça da esquerda perdia o contorno em cima
    c=curva([(28,211),(26.5,203),(29,196),(36,193.5),(43,199),(50,203),(57,202),(62.5,196),(70,191),(79,189.5),(86,193),(91,199),(97,203.5),(106,202.5),(114,199),(121,199.5),(126,203)]); m=mascara(d,c+[(122,212),(104,222),(60,222),(30,213)])*perto(d,cor(d,60,186),26,44); sobre(d,m,cor(d,74,206)); return risca(d,c,1.9,(46,40,30))
def bio_d059(d):
    # dobra solta dentro das células fechadas
    c=(206,222,78); tapa(d,[(560,142),(571.5,142),(571.5,222),(568,268),(561,268)],c); return tapa(d,[(668.5,240),(677,240),(677,366),(668.5,366)],c)
def ing_d038(d):
    # a grama do fundo acabava em corte reto entre os dois: vira um montinho
    m=mascara(d,[(150,276),(300,276)]+curva([(300,296),(284,293.5),(262,290.6),(225,289),(188,290.6),(166,293.5),(150,296)])); m=m*(np.arange(d.shape[1])>157)*(np.arange(d.shape[1])<283.5)*((d[...,1]-d[...,2]>14)&(d[...,1]>d[...,0]+3)|(d[...,3]<120)); d[...,3]*=1-m
    d=devolve(d,'ing-d038',[(256,276),(261,284.6),(266,287.3),(273,286.4),(282,282.3),(285.2,280.5),(285.2,309),(320,309),(320,272),(286,272),(282,278),(270,275),(262,276)])
    return sobre(d,mascara(d,[(268,291.6),(286.4,294.4),(286.4,308),(268,308)])*(d[...,3]<250),(168,203,122))
def fis_d037(d):
    # o restinho de líquido com uma linha no meio parecia uma boca
    return tapa(d,curva([(449,364.5),(462,361),(480,360),(498,361),(510,364.5),(505,370),(492,376),(480,377.5),(466,376),(454,370)],fecha=True),(216,58,48))
def por_d007(d):
    "o vento aparece também no claro"
    return tracinhos(d,(1-mascara(d,[cx(218,140,262,176),cx(222,348,312,385)])),claro=(246,238,216),grosso=4.5,cor=(158,146,172))
def fis_d060(d): return tracinhos(d,nd.binary_dilation((d[...,1]>205)&(d[...,0]>220)&(d[...,2]<232)&(d[...,0]-d[...,2]>14),iterations=1)*((d[...,1]>190)&(d[...,0]-d[...,2]>8))*(1-mascara(d,cx(128,366,174,394)))*(1-mascara(d,[(172,212),(238,212),(238,330),(232,420),(150,420),(160,318),(172,290)])),claro=(250,240,160),grosso=7.5,cor=(242,178,34),t=(105,140))
def fis_d003(d): return cheio(d,f(d,.28,0,1,1),(246,206,70),(248,208,62))
def fis_d057(d):
    # o brilho esfumado acabava num anel no escuro: sai, e entra um disco liso atrás dos raios, maior na lâmpada forte; os raios voltam ao lugar com a borda firme
    H,W=d.shape[:2]; yy=np.arange(H)[:,None]; fora=np.arange(W)[None,:]>530; ray=(d[...,1]>205)&(d[...,2]<172)&(d[...,3]>140); guarda=np.zeros((H,W),bool); L=[]
    for c,lim in (((222,212,166),yy<215),((252,248,160),yy>=215)):
        n,k=nd.label((perto(d,c,30,56)>.5)&lim&fora); g=nd.binary_fill_holes(nd.binary_closing(n==np.argmax(np.bincount(n.ravel())[1:])+1,iterations=3)); y,x=np.where(g); r=(y.max()-y.min())/2; L.append((x.max()-r,(y.min()+y.max())/2,r)); guarda|=nd.binary_dilation(g,iterations=3)|(np.abs(yy-L[-1][1])<16)&fora&(np.arange(W)[None,:]<L[-1][0])
    guarda|=(np.arange(W)[None,:]<534); n,k=nd.label(ray&~guarda,np.ones((3,3))); R=[]
    for j in range(1,k+1):
        y,x=np.where(n==j)
        if len(y)<25: continue
        c=np.array([x.mean(),y.mean()]); v=np.linalg.svd(np.stack([x,y],1)-c,full_matrices=False)[2][0]; t=(np.stack([x,y],1)-c)@v; R.append((c+v*(t.min()+2),c+v*(t.max()-2)))
    d[...,3]=np.where(guarda,d[...,3],0)
    for a,b in R: risca(d,[tuple(a),tuple(b)],4.6,(250,222,70))
    for (x,y,r),f_ in zip(L,(1.17,1.36)): disco(d,x,y,r*f_,(248,172,66))
    return d
def bio_d055(d): return risca(d,curva([(308.6,249),(312.5,248),(317,249),(321.5,252),(325,257),(326.4,262.5),(326,268),(324.5,271)]),2.1,(28,26,14))
def mat_d054(d): return risca(d,[(518.9,118),(518.9,159)],2.8,(46,32,36))
def por_d004(d): return risca(d,[(328,15),(338.2,15),(338.2,26)],1.9,(20,16,14))
def qui_d015(d):
    # a sombra da borda da água tinha um degrau onde ficava o hidrogênio antigo
    b=curva([(346,325.5),(354,321.5),(364,316),(374,309.5),(382,302.5),(388.5,294)]); cl,es=cor(d,352,300),cor(d,372,322); tapa(d,b+[(380,289),(368,299),(356,309),(347.8,316)],cl); return tapa(d,b+[(391,300),(376,318),(360,329),(347,333)],es)
def fis_d053(d):
    # os raios vão até o vidro: o vão claro entre os dois virava pontilhado no escuro
    n,k=nd.label(perto(d,(250,245,160),30,50)>.5); v=nd.binary_dilation(n==n[190,600],iterations=1); e=nd.distance_transform_edt(~v); l=np.zeros_like(d); l[...,:3]=(250,186,28); l[...,3]=np.clip(11.5-e,0,1)*255*(np.arange(d.shape[0])[:,None]<262); cola(d,l,0,0,centro=False,atras=True)
    m=mascara(d,cx(412,150,427,262))*perto(d,(252,226,110),60,90); d[...,3]*=1-m; return d
def ing_d028(d): return limpa(d,fundo_de('ing-d028'),f(d,.1,0,.9,.1),f(d,.1,0,.9,.1))
def geo_d020(d):
    # o céu tinha a cor do chão e faltava o horizonte à direita: o sol parecia estar no barro
    c=cor(d,150,100); H,W=d.shape[:2]; h=curva([(0,185),(120,184),(236,184.5),(330,187),(420,186),(W,189)]); ceu=mascara(d,h+[(W,0),(0,0)])*perto(d,c,14,30); di=nd.distance_transform_edt(np.pad(d[...,3]>128,1))[1:-1,1:-1]; ceu=np.maximum(ceu,mascara(d,[(0,178),(W,178),(W,0),(0,0)])*(di<5)*(d[...,3]>0)); m=ceu[...,None]; d[...,:3]=d[...,:3]*(1-m)+np.array((250,232,190.))*m
    return sobre(d,mlinha(d,[v for v in h if v[0]>238],1.7)*~nd.binary_dilation((d[...,1]>d[...,0]-6)|(d[...,:3].mean(-1)<120),iterations=1),(70,50,30))
def geo_d017(d):
    # no alto da nuvem de ar frio a limpeza da borda puxou o contorno dela: o trecho volta ao original e só o fio vira azul do céu
    q=[(338,14),(402,18),(402,48),(338,44)]; d=devolve(d,'geo-d017',q); o=abre('geo-d017'); b,_=franja(o,fundo_de('geo-d017'),sobra=60); c=cor(d,300,30); m=(b&(mascara(d,q)>.5))[...,None]; d[...,:3]=np.where(m,np.array(c,float),d[...,:3]); return d
def por_d031(d):
    # a linha do chão passava por cima da fumaça
    for x in range(265,388):
        y=325.5-(x-262)*17.3/122; a,b=int(y-6),int(y+6); t=np.linspace(0,1,b-a+1)[:,None]; d[a:b+1,x,:3]=d[a-1,x,:3]*(1-t)+d[b+1,x,:3]*t
    return d
V={k.replace('_','-'):v for k,v in list(globals().items()) if re.fullmatch(r'(bio|qui|fis|mat|por|his|ing|geo|fs)_d\d+',k)}
