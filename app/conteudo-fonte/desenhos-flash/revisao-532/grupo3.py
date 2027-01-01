# grupo3.py: consertos do grupo 3 da revisão dos 532 desenhos (Português e História; por-d024 não era erro e não está aqui). Uma função por desenho; as ferramentas são as de ferr.py.
#   SAI=/pasta/dos/novos python3 grupo3.py            (todos)      python3 grupo3.py por-d007 his-d048   (só estes)
import sys
from ferr import *

def vizinho(d,m):
    "tampa o que está em m (verdadeiro/falso) com a cor do ponto mais perto que ficou de fora: serve onde o fundo é liso"
    y,x=nd.distance_transform_edt(m,return_distances=False,return_indices=True); d[m]=d[y[m],x[m]]; return d
def tinge(d,m,de,para):
    "troca a cor lisa de por para onde m é verdadeiro e guarda o traço escuro (e a borda suave entre os dois)"
    de=np.array(de,float); t=np.array(TRACO,float); k=np.clip(((d[m,:3]-t)*(de-t)).sum(-1)/((de-t)**2).sum(),0,1.15)[:,None]; d[m,:3]=(d[m,:3]-k*de+k*np.array(para,float)).clip(0,255); return d
def balde(d,tintas,tol=45):
    "balde de tinta: cada (ponto, cor) pinta a área lisa em que o ponto cai, até o meio do contorno; as áreas são achadas antes de pintar"
    o=d.copy(); feito=np.zeros(d.shape[:2],bool)
    for (x,y),c in tintas:
        de=o[y,x,:3].copy(); r,_=nd.label((np.sqrt(((o[...,:3]-de)**2).sum(-1))<tol)&(o[...,3]>200))
        if not r[y,x]: raise ValueError((x,y))
        m=(r==r[y,x])|(nd.binary_dilation(r==r[y,x],iterations=2)&(o[...,3]>0)&~feito); feito|=m; tinge(d,m,de,c)
    return d
def escurece(d,m,f): d[...,:3]*=(1-m*(1-f))[...,None]; return d
def cano(d,pts,w,miolo,c,traco=TRACO):
    "fio ou haste com contorno: risco escuro de largura w e o miolo claro por cima"
    risca(d,pts,w,traco); return risca(d,pts,miolo,c)

def por_d016(d):
    # o som vem do rio: os arcos abrem para o lado de onde ele sai e crescem até a orelha
    arco=(240,125,101)
    esq=[[(192,102),(207,117),(217,140),(219,157),(214,173)],[(221,78),(238,95),(250,119),(256,145),(253,168)],[(253,58),(270,78),(284,106),(290,135),(288,155)]]
    dir=[[(433,76),(414,93),(401,114),(395,142),(396,170)],[(463,97),(445,112),(434,132),(429,158),(432,183)],[(492,119),(477,132),(467,152),(465,172),(468,190)]]
    faixa=np.maximum.reduce([mlinha(d,curva(a),24) for a in esq+dir])*(perto(d,arco,60,95)>.5); vizinho(d,nd.binary_dilation(faixa>0,iterations=3))
    # a margem do rio que estava por baixo dos arcos
    topo=curva([(382,134.5),(391,130.7),(398,127),(404,123.8),(412,118),(419,111),(424,103),(426,96)]); base=curva([(382,144),(390,140.6),(396,137.8),(401,135),(409,130),(416,124),(421.5,117),(425.5,108.5),(426.9,99)])
    agua,sombra=cor(d,450,140),cor(d,424,126); praia=curva([(382,144),(396,137.8),(409,130),(421.5,117),(425.5,108.5),(427,96)])
    tampa(d,praia+[(428,84),(452,84),(452,134),(424,150),(384,164)],c=agua); tampa(d,praia+curva([(427.5,90),(434,98),(437,108),(433.5,121),(426,132),(417,140),(405,146.5),(394,152),(380,157.3)]),c=sombra)
    tampa(d,[(386,118),(412,100),(422,98),(423,104),(418,111),(404,123),(386,132)],(380,110)); tampa(d,topo+base[::-1],c=(150,117,79))
    curta=curva([(414.5,77),(418.5,80.7),(422.3,84.5),(424.9,89),(426,94)]); reta=[(458,195.8),(475,177.4)]
    for l,lado,ref in ((curta,[(414,92)],(410,88)),(curta,[(436,92),(432,76)],(440,88)),(reta,[(470,172),(454,190)],(452,172)),(reta,[(480,184),(466,202)],(486,186))): tampa(d,l+lado,ref)
    risca(d,topo,2.3); risca(d,base,2.3); risca(d,curta,2.1); risca(d,reta,2.1)
    for a,y in zip(esq,(-10,-4,0)): risca(d,curva([(486-p,q+y) for p,q in a]),8.6,arco)
    for a in dir: risca(d,curva([(872-p,q) for p,q in a]),8.6,arco)
    return d

def por_d007(d):
    T=1.9; pedra=np.array(cor(d,250,220)); pano=pedra*.77; saia=pedra*.63
    # blusa de manga comprida: tronco e braços mais escuros que a pele; ficam de fora o pescoço e a mão
    gola=curva([(246,111),(253,119),(260,124.5),(268,126.3),(276,124.5),(283,119),(290,111)])
    blusa=[(246,111),(234,114),(219,118),(212,170),(217,191),(237,190),(232,206),(304,206),(299,190),(320,191),(323,170),(317,118),(302,114),(290,111)]+gola[::-1]
    mao=curva([(229.5,149),(231.5,147.2),(238,147),(244,149.5),(249,154),(253.5,159),(247,161),(241,162.5),(236,164),(229.5,161.5),(227.5,157.5),(226,154.5),(226.5,151.5)],True)
    escurece(d,mascara(d,blusa)*(1-mascara(d,mao)),.77)
    vizinho(d,(mlinha(d,[(252,110),(253.5,117),(259,126)],5)>.1)&(mascara(d,[(247,114),(262,114),(262,122),(256,121)])>.5)); risca(d,gola,T) # a rachadura passava pela gola
    # sapatos: o pé inteiro escuro, com a boca do sapato marcada
    for p in ([(205,383),(252,383),(254,412),(205,412)],[(284,383),(308,383),(330,395),(330,412),(284,412)]): escurece(d,mascara(d,p),.63)
    risca(d,curva([(229.5,383),(239,385.5),(248.7,383)]),T); risca(d,curva([(286.5,383),(296,385.5),(306.5,383)]),T)
    # saia comprida por cima das pernas, com cós, pregas e rachaduras iguais às da pedra
    esq=curva([(232.5,204),(226,222),(218,255),(211,300),(206,343)]); dir=curva([(302.5,204),(309,222),(317,255),(324,300),(329,343)]); barra=curva([(206,343),(226,349.5),(247,347.5),(268,352),(290,347.5),(310,349.5),(329,343)])
    f=esq+barra+dir[::-1]; sobre(d,mascara(d,f),saia); escurece(d,mascara(d,f)*mascara(d,curva([(300,204),(306,225),(310,262),(312,305),(312,352),(340,352),(340,204)])),.86)
    escurece(d,mascara(d,f)*mascara(d,cx(228,208,308,214)),.86); risca(d,f+[f[0]],2.2)
    for p in ([(247,216),(242,250),(236,296),(232,338)],[(266,222),(267,262),(266,305)],[(287,216),(292,250),(297,292),(300,339)]): risca(d,curva(p),1.6)
    for p in ([(221,246),(228,251),(229,260),(234,268)],[(229,260),(224,267)],[(319,268),(311,275),(309,285),(303,291)],[(309,285),(313,293)],[(256,350),(258,338),(253,330),(255,321)],[(276,349),(279,340),(276,334)]): risca(d,p,1.5)
    forma(d,curva([(233.5,199.5),(250,202),(268,203),(285,202),(301.5,199.5)])+curva([(303.5,207.5),(285,210.5),(268,211.5),(250,210.5),(231.5,207.5)]),pano,T)
    return d

def por_d004(d):
    pele,cabelo,blusa,calca,sapato,porta,painel,batente,metal=(246,200,160),(98,66,42),(236,110,92),(74,104,138),(84,62,48),(190,134,84),(168,112,68),(206,154,104),(232,182,70); creme=(250,246,213)
    for m in ([(548,250),(554,241.5),(559,240.5),(564,246),(560.5,253),(553,258)],[(581.5,252.5),(586,247),(591,247.5),(596,255.5),(597.5,259),(591,264.5),(585.5,258)]): tinge(d,mascara(d,m)>.5,creme,pele) # mãos na cabeça
    balde(d,[((573,244),cabelo),((569,272),pele),((566,294),pele),((566,300),blusa),((566,355),calca),((546,383),sapato),((572,386),sapato),
                ((354,206),metal),((361,206),metal),((316,155),porta),((291,147),painel),((338,143),painel),((290,224),painel),((339,226),painel),((372,147),painel),((148,161),batente),((134,208),painel)])
    return contorna(d,[(8,8),(345,8),(345,22),(20,22),(20,390),(8,390)],2.3)

def por_d020(d):
    # sai a mão solta e as faíscas; o fio que já existia segue até o plugue, parado diante da tomada
    ponta=pedaco(d,[(519.6,305),(527,305),(539,308),(539,327),(530,332),(522.6,332)],0)
    tira(d,[(481,326),(481,300),(513,300),(513,280),(537.7,280),(537.7,303),(536.2,304),(536.2,330),(528,334),(520,348),(490,348),(481,334)])
    fio=curva([(475.1,353),(475.6,344),(478.2,336),(483,330),(490,325.2),(497,321.8),(503,319.8)]); risca(d,fio[8:],5.4,(56,48,44)); risca(d,fio,2.9,(179,179,179))
    forma(d,curva([(500,317.2),(503.5,314.5),(509,311.2),(515,309.4),(522,308.6)])+curva([(524.3,329),(517,328.8),(511,327.6),(505,325),(501.3,322.3)]),(167,178,177),2)
    return cola(d,ponta,520,306,centro=False)

def por_d026(d):
    # só a fumaça da boca do canhão: as de cima faziam um rastro até o avião
    return tira(d,[cx(437,100,472,128),cx(442,62,478,92),cx(478,50,505,74)])

def por_d035(d):
    # quem prende é o policial: as algemas passam para a mão dele; o ladrão fica com a mão aberta que era do policial (espelhadas)
    aro=lambda x,y,R,r:np.clip(mascara(d,bola(x,y,R))-mascara(d,bola(x,y,r)),0,1)
    punho=[(422.5,304.8),(439.5,304.8),(441.4,314),(440.2,321),(436,325.5),(428,325.5),(421,323),(419.5,319.5),(420.5,316),(418.4,313.5),(419,309.5)]
    corr=[[(418.5,314),(422.5,314.5),(421.5,320),(420.3,323.5),(421.6,327),(420.6,331.5),(420,335.5),(415.8,335.5),(415.3,331),(414.7,328),(416,323.5),(417,318)],[(440,316),(442,317.5),(444.6,324),(445.3,327.5),(443.7,333.5),(439.6,333.5),(438.4,328),(438.6,323),(440,320)]]
    trava=[[(412.2,334.4),(423.8,334.4),(424.5,341),(418,346),(411.6,341)],[(435.4,332.2),(447.8,332.2),(448,340),(442,344),(434.8,340)]]
    m=np.maximum.reduce([mascara(d,punho),mascara(d,corr),np.clip(mascara(d,trava)-mascara(d,[bola(418.1,349.8,6),bola(441.9,347.6,5.8)]),0,1),aro(418.1,349.9,11.2,6),aro(442.1,347.7,11.7,5.8)])
    algema=d.copy(); algema[...,3]*=m; algema=algema[303:363,404:456]; mao=pedaco(d,[(9,307.6),(33,307.6),(36,324),(28,335),(9,335)],0)
    tira(d,[(8,308.6),(36,308.6),(36,335),(8,335)]); tira(d,[(415.8,308),(419,303),(422,306),(440,306),(446,306),(459,345),(446,366),(413.8,366),(413.8,335)]); tampa(d,[(404,318),(414.6,318),(413.2,366),(404,364)],c=cor(d,400,350)); risca(d,[(414.9,312),(413.7,340),(413.3,366)],1.9,(50,24,34))
    d=aumenta_tela(d,e=10); cola(d,mao[:,::-1],10+431.6,304.6+mao.shape[0]/2,atras=True)
    cola(d,algema[:,::-1],10+21+26-(431-404),306+30-.5)
    for p in ([(22.6,306.3),(30,307.8),(39.6,307.2)],[(434,304.2),(441,305.8),(448.6,304.3)]): risca(d,curva(p),2,(50,24,34))
    return d

def por_d066(d):
    # o antebraço que segura a chave vai até a borda da cena, como o de baixo
    a=d[...,3].copy(); cima=curva([(10,224),(40,216.5),(76,211),(108,206.8),(128,204.2)]); baixo=curva([(0,287),(30,277),(60,266.5),(90,256.5),(113,248.8),(128,243.3)])
    tampa(d,cima+baixo[::-1],c=cor(d,140,220)); risca(d,cima,2.2); risca(d,baixo,2.2); d[...,3]=np.minimum(d[...,3],a); return d

def por_d046(d):
    # pés da bancada fechados embaixo
    for x0,x1 in ((56,96),(706,748)):
        for y in range(397,412): d[y,x0:x1]=d[392,x0:x1]
    risca(d,[(60.9,411),(92.7,411)],2.3); risca(d,[(711.5,411),(743.7,411)],2.3)
    # tripé: o balão não fica mais no ar
    for p in ([(172,238),(163,317)],[(244,238),(253,317)]): cano(d,p,7.4,3.2,(120,124,130))
    return cano(d,[(162,237),(254,237)],7.4,3.2,(120,124,130))

def por_d009(d):
    # jandaia, e não periquito-australiano: sem a mancha da bochecha e as pintas da garganta, e com o bico escuro
    amarelo,verde=cor(d,380,52),cor(d,372,74); tampa(d,bola(375.5,58.3,3.6),c=amarelo); tampa(d,[(366.2,61),(377,61),(376,64.5),(372.5,67),(366.2,67.5)],c=amarelo); tampa(d,[(366.2,67.3),(372.5,66.8),(376,64.3),(378,64),(378,71),(366.2,71)],c=verde)
    return tinge(d,(mascara(d,bola(363.8,55,3.6,5.2))>.3)&(d[...,:3].mean(-1)>90),(240,182,125),(92,84,82))

def por_d022(d):
    # botão de chamada preso à grade da cama pelo fio
    return risca(d,curva([(547,205.5),(547.3,211),(545.5,216.5),(541,220.5),(536.5,222.5)]),2.2)

def por_d025(d):
    # carro na faixa da direita de quem vai: desce para baixo da linha tracejada
    f=[(249.5,166),(250,152),(256,146),(264,139.5),(272,131),(279,126.3),(303,126.3),(309,129.5),(316,139),(331,143.5),(337,149),(336.3,157),(325,168.2),(316.8,168.5),(313,173),(308,174.8),(303,173.5),(299.5,168.4),(276,168.4),(272,173.5),(267,174.8),(261.5,173),(258,168.4),(252.5,168)]
    carro=d.copy(); carro[...,3]*=mascara(d,f); carro=carro[124:178,246:340]
    for x in range(243,340): d[142 if x<249 else 122:177,x]=d[142 if x<249 else 122:177,345]
    cola(d,carro,222,155,centro=False); return risca(d,[(x-24,y+31) for x,y in f+f[:1]],1.3,(28,22,20))

def por_d028(d):
    # ligação em bolinhas maiores e separadas: no tema escuro o fio claro de cada uma não emenda na outra
    l=curva([(286,122.5),(305,117),(328,115),(350,117),(370,122.3),(385,128.5),(410,140),(440,155),(470,167),(500,173),(520,174),(545,171),(570,163),(590,154)],n=40); m=mlinha(d,l,9)>.05
    vizinho(d,m&(np.arange(d.shape[1])<369)); fora=m&(np.arange(d.shape[1])>373); d[fora,3]=0
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(np.array(l),axis=0).T))]; n=14; d[117:129,364:375]=d[110,364:375]
    for k in np.linspace(4,s[-1]-6,n): i=int(np.argmin(abs(s-k))); sobre(d,mascara(d,bola(*l[i],3.7)),(216,96,158))
    return d

def his_d048(d):
    # calça marrom da barra da camisa ao sapato
    pele=(224,184,138); perna=[[(86,226),(95,229),(95,258),(90,297),(97,299),(99,302),(78,341),(70,341),(66,343),(57,336),(68,300),(80,280),(83,250)],[(156.5,297),(167,294),(167,309),(156.5,312)],[(156.5,321),(167,326),(167,341),(156,345)]]
    tinge(d,(mascara(d,perna)>.3)&(perto(d,pele,80,120)>0),pele,(124,94,68)); vizinho(d,(mascara(d,[(91,230),(96,230),(94,262),(90,297),(85,297)])>.3)&(d[...,:3].mean(-1)>102))
    return risca(d,curva([(88.2,227.5),(86.3,240),(85,250),(83.7,261),(82.3,270),(80.9,278),(77.3,285.5),(71.3,298),(67.6,310),(64.3,324),(60.6,335)]),1.7)

def his_d041(d):
    sap=pedaco(abre('his-d069'),[(44,393),(84,393),(86,410),(44,410)],0),pedaco(abre('his-d069'),[(102,385),(147,385),(147,401),(102,401)],0)
    barra=curva([(171.6,389.5),(199,396.5),(227,399),(255,397),(282,388.5)]); tira(d,barra+[(292,388),(292,420),(160,420),(160,389.5)]); risca(d,barra,1.8,(52,42,36))
    for p,x,y in ((sap[1],190,394.5),(sap[0],237,401)): cola(d,transforma(p,esc=.85,espelha=True),x,y,atras=True)
    for x0,xm,x1,y in ((12.8,20.3,28.2,386),(136,143.3,152.2,386),(72.2,81.3,90.8,407.5)): # mesa: pés fechados, os de trás mais altos que o da frente
        tira(d,[(x0-3,y),(xm,y+3.4),(x1+3,y),(x1+3,420),(x0-3,420)]); risca(d,[(x0+.6,y-.6),(xm,y+2.6),(x1-.6,y-.6)],1.6,(66,54,44))
    return d

def his_d022(d):
    # germes: saem os pontinhos que sumiam e entram bolinhas verdes maiores, com contorno
    m=mascara(d,[(262,263),(352,263),(352,306),(262,310)])[...,None]; d[:]=d*(1-m)+np.roll(d[:,::-1],365-d.shape[1],axis=1)*m # a poça é simétrica: o lado esquerdo, limpo, cobre o direito
    vizinho(d,(mascara(d,[bola(259.5,255,3.5),bola(268,261,3.5),bola(278,263,3.8)])>.3))
    fora=mascara(d,[(300,306),(330,289),(349,266),(420,262),(470,268),(503,268),(507,284),(506,292),(494,292),(472,306),(440,330),(390,330),(330,312)])>.5; r,_=nd.label(d[...,3]>10); grande=np.bincount(r.ravel())>400; grande[0]=False; d[fora&~grande[r],3]=0
    for x,y,t in [(266,258,4.6),(284,270,5),(303,266,4.2),(307,285,5),(331,281,4.6),(352,296,5),(372,286,4.4),(391,301,5),(411,312,4.4),(430,299,5),(449,308,4.4),(465,291,5),(486,283,4.6)]: forma(d,bola(x,y,t),(122,184,62),1.7)
    # pirâmide asteca: escadaria numa face só; na outra os degraus de pedra seguem inteiros
    T=(43,33,26); pedra=(198,189,172); claro=(221,213,196); w=1.9
    nivel=[((633.5,70.5),(697.5,75.5),(701.5,95.6),(633.5,92.2)),((634.5,92.2),(715.5,96.5),(719.5,117.9),(634.5,117)),((636.5,117),(735,118),(739.5,141.1),(636.5,142)),((637,142),(755,141),(758.5,162),(637.5,168.6)),((638.7,172),(775.5,163.5),(779,184.5),(639,198.2)),((705,195.8),(794.5,186.5),(799,207.5),(705.6,219.8)),((719,223.5),(815,209),(818.5,230),(720.6,247.1))]
    tira(d,[(721,247.4),(818.5,230.3),(830,230),(830,258),(716,258)]); p=1.6
    for i,(a,b,c,e) in enumerate(nivel): o=p if i<5 else -2.6; tampa(d,[(a[0]+o,a[1]-.1*o),b,c,(e[0]+o,e[1]-.13*o)],c=pedra)
    for (a,b,c,e),fundo in zip(nivel[4:],[((637.5,168.6),(758.5,162)),((691,193.6),(779,184.5)),((704,220),(799,207.5))]): tampa(d,[fundo[0],fundo[1],b,(a[0]-3,a[1]+.3)] if a[0]>650 else [(fundo[0][0]+p,fundo[0][1]),fundo[1],b,(a[0]+p,a[1])],c=claro); risca(d,[*fundo,b],w,T)
    nivel[5]=((702,196.1),*nivel[5][1:3],(702,220.2)); nivel[6]=((716,223.9),*nivel[6][1:3],(717,247.8))
    for a,b,c,e in nivel: risca(d,[a,b,c,e],w,T)
    tampa(d,[(636.5,50.6),(678.2,56.6),(678.2,73),(636.5,69.6)],c=pedra); return risca(d,[(634,70.4),(680,74.2)],w,T)

def his_d008(d):
    # o boi ara terra nua: faixa de terra com sulcos embaixo e atrás dele; o trigo em pé fica em volta
    ouro,terra,sulco=(234,184,71),(188,148,106),(150,110,76)
    f=curva([(352,303),(357,286),(372,268),(400,258),(440,254),(480,256),(520,253),(560,249),(590,246),(601,252),(609,265),(604,284),(586,294),(566,305),(545,309),(520,318),(492,325),(462,330),(430,336),(400,337),(372,331),(357,320)],True)
    m=mascara(d,f); rb=d[...,0]-d[...,2]; k=np.where(rb<95,0,np.where(rb>117,1,np.clip(rb/163.,0,1)))[...,None]; x=np.arange(d.shape[1]); y=np.arange(d.shape[0])[:,None]; k[(d[...,0]>185)&(rb>38)&(x<541)&~((x>514)&(y<261))]=1; chao=np.zeros_like(d); chao[...,:3]=terra; chao[...,3]=255
    for p in ([(366,277),(420,270),(480,266),(540,262),(604,257)],[(360,290),(420,284),(490,278),(550,274),(606,268)],[(362,304),(430,300),(500,294),(560,288),(604,278)],[(372,317),(430,314),(500,308),(560,300)],[(392,328),(440,326),(500,318)]): risca(chao,curva(p),1.5,sulco)
    n=np.where(k>=1,chao[...,:3],(d[...,:3]-k*np.array(ouro,float)+k*chao[...,:3]).clip(0,255)); m=m[...,None]; d[...,:3]=d[...,:3]*(1-m)+n*m
    opaco=mascara(d,[f,[(366,246),(480,246),(520,236),(535,200),(566,200),(574,240),(580,262),(480,290),(366,290)]]); d[...,3]=np.maximum(d[...,3],255*(opaco>.5)); return d # o contorno do boi e do arado estava furado, e o claro aparecia nos furos

def his_d068(d):
    # o de trás corta com uma foice só: a outra mão segura as espigas
    punho=pedaco(d,[(139.8,290),(141,285.5),(146,281),(153,278),(162,280),(160.2,290),(159.6,296),(156,301.9),(148,302.4),(141,301.7),(139.2,297)],0); py,px=np.where(mascara(d,[(139.8,290),(141,285.5),(146,281),(153,278),(162,280),(160.2,290),(159.6,296),(156,301.9),(148,302.4),(141,301.7),(139.2,297)])*d[...,3]>4)
    ouro=cor(d,122,318); verde=cor(d,142,308); espiga=pedaco(d,[(6.5,290),(12,289),(18,291),(25.5,298),(29.5,308),(28,313),(23.5,314.5),(17,311),(10,301)],0)
    # lâmina fora: volta a linha do chão, o verde e a ponta do trigo
    tira(d,[(112.5,309),(113.3,306),(117.3,300),(124,294.6),(129,291),(134,288.8),(139.8,287.8),(139.8,298.6),(132,301.5),(125.5,307)]); tampa(d,[(124,308.6),(128,313),(126,326),(118,327),(113.4,324),(113.4,310.5)],c=ouro); risca(d,[(112.8,310.3),(118,309),(124.2,308.2),(128,312.6)],1.7)
    # as espigas que a mão segura: duas do próprio desenho, com os talos entrando na mão
    palha=(238,190,92)
    for p in ([(128,298),(141,292.5)],[(132,304),(142,297.5)]): cano(d,p,4.6,1.9,palha)
    for ang,x,y in ((46,120.5,299.5),(72,123.5,309)): cola(d,transforma(espiga,ang=ang,esc=.95),x,y)
    tinge(punho,(mascara(punho,[(-1,8),(5.5,8),(5,17),(-1,18)])>.3)&(punho[...,3]>0)&(punho[...,:3].mean(-1)<112),(104,76,50),palha); tinge(d,(mascara(d,[(158.5,290.5),(164.5,290.5),(164.5,299),(157,299)])>.3)&(d[...,:3].mean(-1)<115),(104,76,50),palha)
    return cola(d,punho,px.min(),py.min(),centro=False)

def por_d023(d):
    # a terceira carteira ganha o encosto da segunda, um pouco menor; a seta sobe 8 px para não encostar nele
    p=[(250,10),(615,10),(615,80),(330,93),(322,96),(250,97)]; seta=d.copy(); seta[...,3]*=mascara(d,p); tira(d,p); cola(d,seta[8:98],0,0,centro=False)
    p=pedaco(d,[(150,125),(214,125),(214,166),(206,171),(206,178),(196,181),(196,175),(170,186),(170,195),(162,196),(150,190)],0); return cola(d,transforma(p,esc=.86),290,122,atras=True)

def his_d034(d):
    # a ponta de baixo do mapa é terra: a água da represa vira um rio que corre até a costa
    verde,azul=cor(d,470,230),cor(d,550,280); velha=curva([(569,217),(566,217.5),(552,219.5),(540,226),(528,230),(511,233),(502,240),(499.5,248),(499.5,258),(494,267),(482,273),(470,277),(463,285),(457,296),(450,303),(441,308.5)])
    nova=curva([(579.3,212),(577,221),(578,232),(588,243),(604,250),(622,257),(632,266),(630,277),(618,286),(604,293),(594,302),(588,311),(586,319.5)])
    risca(d,nova,1.7,(20,24,16)); balde(d,[((540,290),verde)]); return risca(d,velha,7.5,verde)

TODOS={k.replace('_','-'):v for k,v in list(globals().items()) if k[:4] in('por_','his_')}
if __name__=='__main__':
    for i in sys.argv[1:] or TODOS: salva(i,TODOS[i](abre(i)))
