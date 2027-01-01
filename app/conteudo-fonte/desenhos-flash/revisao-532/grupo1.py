# grupo1.py: consertos do grupo 1 da revisão dos 532 desenhos (01/01/2027), uma função por desenho, com as ferramentas de ferr.py.
# Rodar: SAI=<pasta dos novos> python3 grupo1.py [ids]   (sem ids, faz todos)
import re,sys
from ferr import *
def camada(d,m):
    "só o que está na máscara, na tela inteira"
    o=d.copy(); o[...,3]*=m; return o
def gira(l,ang,c):
    "gira a tela inteira (graus, anti-horário) em torno do ponto c"
    q=l.copy(); q[...,:3]*=q[...,3:]/255.; o=np.stack([np.array(Image.fromarray(q[...,k].astype('float32'),'F').rotate(ang,Image.BICUBIC,center=c)) for k in range(4)],-1).clip(0,255)
    o[...,:3]=(o[...,:3]/np.maximum(o[...,3:]/255.,1e-3)).clip(0,255); return o
def poe(d,l): return cola(d,l,0,0,centro=False)
def arco(a,b,c):
    "curva simples de a até c, puxada por b"
    a,b,c=[np.array(p,float) for p in (a,b,c)]; return [tuple(a*(1-t)**2+2*b*t*(1-t)+c*t*t) for t in np.linspace(0,1,15)]
def grade(d): return np.mgrid[0:d.shape[0],0:d.shape[1]][::-1]+.5

def bio_d026(d):
    # os três anticorpos presos pelos braços: o de cima, que já estava certo, girado 120 graus para cada lado
    c=(520.9,222); LUA=(507.9,208.1,92.8); x,y=grade(d); r=np.hypot(x-c[0],y-c[1]); th=np.degrees(np.arctan2(y-c[1],x-c[0]))
    Y=np.maximum.reduce([mlinha(d,p,14.2) for p in ([(516.3,55),(516.3,107),(495.3,140.6)],[(530.9,54.6),(530.9,107),(553.3,139.8)],[(501,105.6),(483.6,133.4)],[(546.8,104.6),(565.3,131.8)])]); ac=camada(d,Y)
    # apaga os dois de baixo e refaz a borda da hemácia onde eles entravam nela
    for a,b,caixa in ((136,166,cx(340,240,462,375)),(14,48,cx(578,240,703,375))):
        d[...,3]*=1-mascara(d,caixa)*np.clip(r-95.2+.5,0,1)
        m=((th>a)&(th<b)&(r>72))*np.clip(95.7-r,0,1); sobre(d,m,(219,61,57)); lua=np.clip(np.hypot(x-LUA[0],y-LUA[1])-LUA[2]+.5,0,1); sobre(d,m*lua,(193,45,43)); sobre(d,m*np.clip(r-92.4+.5,0,1),(57,27,14))
    for a in (120,-120): poe(d,gira(ac,a,c))
    return d

def bio_d059(d):
    # fecha o poro: cada linha das duas células anda até as bordas de dentro se encostarem, como já encostam em cima e embaixo
    q=d.copy(); q[...,:3]*=q[...,3:]/255.; ys=np.arange(150,362); a,b=[],[]
    for y in ys:
        l=np.where(d[y,:,3]>128,d[y,:,:3].mean(-1),255.)
        if y in range(166,347): e=np.interp(95,l[620:594:-1][np.argmin(l[620:594:-1]):][:7],np.arange(620,594,-1)[np.argmin(l[620:594:-1]):][:7]); f=np.interp(95,l[619:645][np.argmin(l[619:645]):][:7],np.arange(619,645)[np.argmin(l[619:645]):][:7])
        else: e,f=616.5,622.5
        a.append(616.8-e); b.append(f-622.2)
    a,b=[nd.gaussian_filter1d(np.clip(v,0,18),7) for v in (a,b)]; X=np.arange(d.shape[1],dtype=float)
    for i,y in enumerate(ys):
        for c in range(4): q[y,500:,c]=np.where(X<619.5,np.interp(X-a[i],X,q[y,:,c]),np.interp(X+b[i],X,q[y,:,c]))[500:]
    for x0,x1 in ((530,552),(686,712)): q[150:362,x0:x1]=nd.gaussian_filter1d(q[:,x0:x1],1.6,axis=0)[150:362]   # a borda de fora ficou a prumo: alisa o dentinho de cada linha
    q[...,:3]=(q[...,:3]/np.maximum(q[...,3:]/255.,1e-3)).clip(0,255); d[150:362,500:]=q[150:362,500:]; return d

def bio_d060(d):
    # a auxina fica só na metade da sombra (a de fora da curva): apaga os pontinhos da outra metade com o verde de volta deles
    dentro=mascara(d,[(83,215),(83.5,180),(84,165),(86.5,150),(89.5,140),(97,125),(111,110),(131,99.5),(148,93),(160,120),(120,140),(104,160),(101,215)])>.5
    am=(d[...,0]>95)&(d[...,3]>200)&(d[...,1]>110)&mascara(d,cx(66,86,141,214)).astype(bool); rot,n=nd.label(am); verde=(d[...,1]-d[...,0]>38)&(d[...,0]<52)
    for i,(cy,cxx) in enumerate(nd.center_of_mass(am,rot,range(1,n+1)),1):
        if not dentro[int(round(cy)),int(round(cxx))]: continue
        x,y=grade(d); r=np.hypot(x-.5-cxx,y-.5-cy); viz=d[(r<8)&verde][:,:3]; sobre(d,np.clip(4.4-r,0,1)*(d[...,1]>58),np.median(viz,0))
    return d

def bio_d053(d):
    # as larvas saem do caramujo: cabeça para fora (gira o pedaço com a água lisa em volta) e sem o olho de peixe
    L=((((93,227),(102,227),(114,243),(140,245),(149,255),(147,268),(133,270),(118,262),(106,253),(85,252),(84,244),(98,241)),(138.3,257.8)),
       (((164,272),(173,280),(171,293),(154,311),(147,331),(138,331),(136,320),(126,322),(123,315),(142,304),(150,283)),(161,281.4)),
       (((104,295),(114,302),(113,314),(93,329),(81,350),(72,350),(72,340),(60,339),(59,332),(80,323),(88,305)),(101.6,304.4)))
    for p,(ox,oy) in L:
        sobre(d,mascara(d,bola(ox,oy,2.9)),cor(d,int(ox)-5,int(oy)+3,1)); g=pedaco(d,list(p),0); ys,xs=np.where(mascara(d,list(p))>.02); tampa(d,list(p),c=(154,214,244)); cola(d,g[::-1,::-1],(xs.min()+xs.max()+1)/2,(ys.min()+ys.max()+1)/2)
    return d

def bio_d043(d):
    # cérebro com a glândula no lugar certo, tirado do bio-d040
    tira(d,cx(0,0,228,345)); tira(d,cx(227,0,320,230)); p=pedaco(abre('bio-d040'),[(0,0),(260,0),(260,150),(215,170),(204,231),(192,234.5),(176,240),(0,260)]); return cola(d,transforma(p,esc=1.24),8,54,centro=False)

def bio_d044(d):
    # facho verde era resto do fundo: vira amarelo do sol, guardando os contornos que passam por cima
    m=mascara(d,[(66,276),(128,311),(112,316),(101,331),(78,368),(40,309)])*(d[...,3]>0); verde=np.clip((d[...,1]-d[...,0]-3)/12,0,1)*m
    g=np.clip(d[...,1]/180.,0,1)[...,None]; n=np.array((48,34,12.))*(1-g)+np.array((255,221,118.))*g; d[...,:3]=d[...,:3]*(1-verde[...,None])+n*verde[...,None]; return d

def qui_d025(d): return troca(d,[(109,325),(112.6,332),(111,336),(109,337),(107,336),(105.4,332)],(240,235,150),(158,214,238),70,130)

def qui_d030(d):
    # a bolinha que atravessava a borracha desce para a câmara, e a borracha ganha o contorno inteiro
    b=pedaco(d,bola(181.9,244.8,12)); pt=(36,22,12); dentro=curva([(190,166.5),(183.5,172),(184.5,180.5),(190,189),(199.5,199.5),(208,207.5),(220,205),(214,186),(200,172)],True)
    sobre(d,mascara(d,[[(179.5,176.5),(185,176),(194,186),(190,192)],bola(189,197.4,15)]),(243,243,223)); sobre(d,mascara(d,dentro)*mascara(d,[[(180,176.5),(186,176.5),(196,188),(185,195)],bola(189,197.4,15)]),(243,234,214))
    risca(d,curva([(180.3,171.5),(180.7,176),(182.9,182),(187.3,188.8),(193.5,196),(200.2,202.9),(204.5,206.8)]),2.3,pt); risca(d,curva([(187,164.6),(191,165.3),(195,166.8),(200,169.1)]),2.2,pt); return cola(d,b,154,223)

def qui_d065(d): return tampa(d,cx(117.5,362,139.5,369.5),(128,358))

def qui_d033(d):
    tira(d,[(240,60),(415,60),(415,236),(353,236),(345,238),(338,247),(316,249),(313,240),(298,240),(292,262),(284,268),(270,268),(266,256),(252,254)]); tr=(58,30,28)
    for e,r in (([(278,165),(274,181),(262,199),(257.5,215),(263.5,230),(274,244),(277.5,256)],[(277.5,266),(284,256),(286.5,243),(280,226),(273.5,212),(278.5,199),(285,185),(284.5,174)]),
                ([(332,84),(318,106),(303,128),(298,146),(303,163),(315,179),(320.5,193),(316,209),(313,226)],[(320,244),(326,222),(336.5,205),(341,190),(337,174),(326.5,160),(320.5,147),(325,131),(336,114),(339,98)]),
                ([(390,122),(377,139),(364.5,154),(359.5,169),(362,183),(371,194),(375.5,203),(371.5,215),(370,230)],[(375.5,245),(381,225),(390,211),(392,198),(386,186),(378.5,176),(379.5,165),(388,151),(393,136)])):
        forma(d,curva(e+r,True),(252,250,244),2.5,tr)
    g=pedaco(d,[(361.5,279),(375,266),(388,266),(397,272),(397,285),(388,288),(372,287)]); tampa(d,[(271,284),(299.5,284),(299.5,308),(271,309)],c=cor(d,290,313)); return cola(d,transforma(g,esc=.92,espelha=True),284,297)

def qui_d046(d):
    # as bolas acesas viram cópia verde das bolas cinza do próprio desenho (sem a costura de bola de tênis), com anel amarelo liso no lugar do halo vermelho; os raios são os do desenho, com a borda limpa
    b=pedaco(d,bola(350.6,644.5,53.2)); l=b[...,:3].mean(-1); b[...,:3]=np.stack([np.interp(l,[35,137,164,187],v) for v in ((48,164,204,232),(32,204,253,254),(6,8,12,120))],-1)
    L=((95,98,'e'),(215,98,''),(335,98,''),(455,98,'d'),(110,644,'e'),(230,644,''))
    tira(d,cx(0,0,551,190)); tira(d,cx(0,555,296.5,742)); x,y=grade(d); r=np.minimum.reduce([np.hypot(x-.5-a,y-.5-c) for a,c,_ in L]); sobre(d,np.clip(61-r,0,1)*((x<296.5)|(y<400)),(255,217,92))
    for a,c,G in L:
        cola(d,b,a,c)
        for g in [0,39,141,180,219,321]+[90]*(G=='e')+[270]*(G=='d'): s,k=np.sin(np.radians(g)),np.cos(np.radians(g)); p=[(a-67.5*s,c-67.5*k),(a-80.5*s,c-80.5*k)]; risca(d,p,6.4,(146,72,22)); risca(d,p,3.2,(250,182,100))
    return d

def vareta(d,a,b,l,cor,w=2.4):
    risca(d,[a,b],l,TRACO); return risca(d,[a,b],l-2*w,cor)

def qui_d066(d):
    # cadeia de oito bolas de carbono em zigue-zague no lugar do fio com cabeça; carbono do qui-d054, oxigênio e hidrogênio do próprio desenho
    o=pedaco(d,bola(279.3,91,29.4)); h=pedaco(d,bola(315.3,109.1,24.4)); tira(d,cx(0,0,405,404)); c=transforma(pedaco(abre('qui-d054'),bola(101.5,101.2,79.5)),esc=.285)
    P=[(32,370)]
    for i in range(9): L=63 if i<8 else 50; t=np.radians(14.1 if i%2==0 else 84.6); P.append((P[-1][0]+L*np.cos(t),P[-1][1]-L*np.sin(t)))
    for i in range(9): vareta(d,P[i],P[i+1],12,(111,109,102) if i<8 else (245,242,204),2.8)
    for p in P[:8]: cola(d,c,*p); risca(d,bola(*p,21.4)+[(p[0]+21.4,p[1])],2.9,(40,24,18))
    for q,p,r,k in ((o,P[8],29.2,(217,77,58)),(h,P[9],24.2,(245,242,204))): e=.84; cola(d,transforma(q,esc=e),*p); sobre(d,mascara(d,bola(*p,r*e-1)),k); risca(d,bola(*p,r*e-1.3)+[(p[0]+r*e-1.3,p[1])],2.9,(40,24,18))
    return d

def qui_d015(d):
    # H3PO3 de verdade: um H preso direto no fósforo, um oxigênio em dupla e dois O-H que se rompem; oxigênio do qui-d054, o resto do próprio desenho
    agua=(145,213,240); pf=pedaco(d,bola(217.7,209.6,50)); h=pedaco(d,bola(112.3,209.5,21.9)); ox=pedaco(abre('qui-d054'),bola(437.8,256.7,70)); lar,ver,cre,tr=(248,160,108),(205,56,50),(245,234,200),(36,22,14)
    tampa(d,[(84,182),(160,182),(185,150),(262,120),(300,96),(362,98),(364,186),(300,210),(364,258),(364,322),(300,312),(255,270),(185,270),(160,238),(84,238)],c=agua); C=np.array((180,207.)); R=38; r=26
    vareta(d,C,(94,207),11,cre,2.1); cola(d,h,94,207)
    O=C+84*np.array((np.cos(np.radians(110)),-np.sin(np.radians(110)))); n=np.array((np.sin(np.radians(110)),np.cos(np.radians(110))))*6.8
    for k in (-1,1): vareta(d,C+k*n,O+k*n,9,lar,2.1)
    bolas=[O]
    for k in (-1,1):
        u=np.array((np.cos(np.radians(36)),k*np.sin(np.radians(36)))); v=np.array((-u[1],u[0]))*k; A=C+u*86; B=A+u*94; q=lambda L:[tuple(A+u*s0+v*t0) for s0,t0 in L]
        vareta(d,C,A,11,lar,2.1); forma(d,q([(0,-5),(46,-5),(41,.5),(48.5,5),(0,5)]),ver,2.1,tr); forma(d,q([(97,-5),(52,-5),(58,0),(54.5,5),(97,5)]),cre,2.1,tr); cola(d,h,*B); bolas.append(A)
        for L in ([(38,-13),(52,-19),(68,-17)],[(44,-22),(58,-28),(72,-26)],[(38,13),(52,19),(68,17)],[(44,22),(58,28),(72,26)]): risca(d,arco(*q(L)),1.9,tr)
    cola(d,transforma(pf,esc=R/50.),*C); sobre(d,mascara(d,bola(*C,R-.5)),lar); risca(d,bola(*C,R)+[(C[0]+R,C[1])],2.2,tr)
    for p in bolas: cola(d,transforma(ox,esc=r/70.),*p); risca(d,bola(*p,r)+[(p[0]+r,p[1])],2.2,tr)
    return d

def bio_d047(d):
    # a tigela vira um lago de verdade: a cena é o corte de terreno do geo-d064 (sem o saco de adubo) com o cano deste desenho despejando a água suja
    cano=pedaco(d,[(36,10.5),(60,17),(92,25.5),(100,23.5),(117,28),(127,32.5),(133.5,42),(135.5,54),(133.5,68),(130,77),(138,87),(144,98),(150,112),(154,125),(157,140),(158,145),(163,144),(169,146.5),(171.5,152),(168,157),(160,161),(150,163.5),(140,163.5),(125,160.5),(110,158.5),(103,156),(102,151),(106,148),(111,147),(111.5,146),(111.3,133),(109.3,120),(106.3,107),(101.5,95),(95,93),(84,90),(77,85),(60,79.5),(35,73),(22,68.5),(13.5,58),(11,45),(13.5,30),(22,17)])
    c=cano[...,:3]; am=(c[...,1]-c[...,2]>62)&(np.arange(len(c))[:,None]>128); c[am]=(137,122,76)   # alga da tigela na beirada do respingo
    d=abre('geo-d064'); gr,ma,ag,tr=(90,140,101),(122,93,68),(100,153,136),(28,38,24)
    tira(d,[(178,0),(260,0),(260,35),(246,33.6),(213,31),(178,31)]); tampa(d,[(180,32.5),(213,31.5),(250,35),(262,60),(262,112),(228,124),(205,118),(177.5,112),(177.5,70)],c=gr); tampa(d,[(155,86),(174.3,86),(174.8,60),(175.8,45),(181,45),(178.5,114),(176.5,114),(176.5,106.5),(173,106.5),(171,101.5),(163,101.5),(155,99)],c=gr)
    l1=curva([(204.5,144),(212.5,140),(220.5,134.3),(226.5,129.5),(232.5,124),(238.5,120),(244.5,117.5),(257,111.5),(270,104.5),(283,97),(295,90.2),(308.5,85),(314.5,83),(320.5,81)]); l2=curva([(226.5,154.5),(232.5,152),(238.5,149),(244.5,144.5),(250.5,140),(262,131),(275,123.5),(288,115),(300.5,106),(308.5,99),(314.5,95),(320.5,92)])
    tampa(d,l1[14:-28]+[(290,84),(240,90),(218,118)],c=gr); tampa(d,l2[14:-14]+[(318,120),(320,142),(302,151.5),(295,159),(268,159),(252,153)],c=ag); tampa(d,l1[14:-14]+l2[14:-14][::-1],c=ma); risca(d,[(172,32.3),(190,31.6),(213,31.6),(230,33),(252,35.4)],2.2,tr); risca(d,l1[14:-14],2.1,tr); risca(d,l2[14:-14],2.1,tr)
    e=.86; ox,oy=177,8; cola(d,transforma(cano,esc=e),11*e+ox-2,10*e+oy-2,centro=False)
    for p in ([(95,156),(98,161),(108,164),(125,166)],[(134,169.5),(141,170),(149,168.7)],[(171,161),(178,155),(181.5,149)],[(161,139),(167,140),(173,142.5)]): risca(d,curva([(x*e+ox,y*e+oy) for x,y in p]),2,tr)
    return d

def geo_d009(d):
    # o tremor sai das bordas das placas e vai para debaixo da casa, longe delas
    r,n=nd.label(d[...,3]>60); S=nd.find_objects(r); k=np.argmax(nd.sum(r>0,r,range(1,n+1))); solta=[]
    for i,s in enumerate(S):
        if i!=k: solta.append(((s[1].start+s[1].stop)/2,(s[0].start+s[0].stop)/2,pedaco(d,nd.binary_dilation(r==i+1,iterations=2)))); tira(d,cx(s[1].start-3,s[0].start-3,s[1].stop+3,s[0].stop+3))
    acha=lambda x,y:min(solta,key=lambda t:np.hypot(t[0]-x,t[1]-y))[2]; ci,be,tr=(212,211,209),(225,190,127),(45,22,8)
    for c,p in ((ci,[(206,148),(224.5,140.5),(228,145)]),(ci,[(155,169.5),(175.5,171.5),(181,182.5),(193.5,173.5)]),(ci,[(150,210),(171,203),(178,212),(188,210.8)]),(be,[(311.3,157.2),(319,147.5),(331,152),(346,141.5)]),(be,[(311.5,163.5),(320,179)]),(be,[(243,200.5),(244,208.5),(257,204),(268,224)]),
        (be,[(890,139),(909.5,144),(909,150)]),(be,[(881,155.5),(892,155),(905,147)]),(be,[(856,171),(867,188.5)]),(be,[(843,193.5),(867,188.5),(878.5,182)]),(be,[(831,217.5),(856,208),(862,223),(871,222)]),(ci,[(1012,179.5),(987.5,182)]),(ci,[(987.5,189),(992,197),(1003,199)])): risca(d,p,8,c)
    for p in ([(566,201),(575,213),(558,223),(572,236),(561,249.5),(573,266),(560,281),(570,297)],[(558,223),(541,221),(531,231)],[(573,266),(588,271),(595,283)],[(522,190),(505,197),(494,188),(474,196),(458,191)],[(505,197),(499,210)],[(620,184),(638,193),(650,184),(671,193),(688,188)],[(650,184),(655,173)],[(572,236),(590,230),(604,238)]): risca(d,p,3.6,tr)
    for a,b,x,y,esp in ((245,52,488,66,False),(993,67,706,68,False),(150,334,445,80,False),(914,361,750,82,False)): cola(d,transforma(acha(a,b),espelha=esp),x,y)
    for a,b,x,y in ((316,66,412,88),(980,115,536,88),(282,50,668,82),(290,102,785,92)): cola(d,acha(a,b),x,y)
    return d

def geo_d005(d):
    # a região que incha tem de ser a mesma nos dois mapas: troca as duas cores do primeiro
    o=d.copy(); m=mascara(d,cx(10,45,360,405)); az,be,ve,vd=[np.array(cor(d,*p)) for p in ((60,100),(300,80),(80,350),(300,350))]; D=np.stack([np.sqrt(((o[...,:3]-c)**2).sum(-1)) for c in (az,be,ve,vd)]); perto_=D.argmin(0)
    for k,de,pa,t0,t1 in ((1,be,ve,40,110),(2,ve,be,60,140)): w=(np.clip((t1-D[k])/(t1-t0),0,1)*(perto_==k)*m)[...,None]; d[...,:3]=d[...,:3]*(1-w)+(pa+(o[...,:3]-de).mean(-1,keepdims=True))*w
    return d

def geo_d004(d):
    # só o mapa plano espelhado: leste e oeste não se invertem na projeção
    x0,x1=534,818; d[:,x0:x1]=d[:,x0:x1][:,::-1].copy(); return d

def geo_d026(d):
    tr=(24,30,22); cr=(239,227,187)
    # fecha o fundo da barraca da direita
    fundo=curva([(757,146),(760.5,172),(765,205),(770,242),(774.5,275)]); tampa(d,[(740,150),(756,147)]+fundo+[(740,277)],c=cr); tampa(d,[(745,279.5),(774.5,276.5),(772,303),(745,305.5)],c=(207,191,154)); tira(d,[(757,140)]+fundo+[(772.5,304),(770,312),(783,320),(783,140)])
    risca(d,[(735,279),(774.5,275.3)],2.2,tr); risca(d,[(745,305.3),(772,302.8)],2.4,tr); risca(d,fundo+[(772,302.8)],2.4,tr)
    # fronteira tracejada em marrom, que aparece nos dois temas
    tira(d,[(408,245.5),(420,245.5),(470,275),(612,392),(614,408),(596,408),(425,268),(405,252)])
    for x,y in ((439,263),(462.5,282.5),(486,302),(509.5,321.5),(533,341),(556.5,360.3),(580,379.7),(603.5,399)): risca(d,[(x-5.5,y-4.6),(x+5.5,y+4.6)],5,MEIO)
    return risca(d,[(414.5,245),(420.5,249.6)],5,MEIO)

def geo_d012(d):
    # a bomba anda para a direita até o cabo cair em cima do cano, que é onde a haste entra no poço
    be=(215,193,146); dx,dy=54,-4; bx=lambda x:78-(x-140)*.131
    pol=[(203.4,10),(214,6),(227,10),(228,26),(284,44.5),(284,56),(285,70),(292,86),(299,94),(299,104),(240,117),(217,108),(217,98),(226,98),(236,52),(222,40),(214,63),(207.5,63),(207.5,97.5),(211.5,99),(211.5,117),(199,117),(199,97.5),(202.5,97.5),(202.5,63),(198,55),(198,28)]
    x,y=grade(d); m=np.maximum.reduce([mascara(d,q) for q in ([(199.4,45),(200,33),(203,22),(208,13),(213.3,7.7),(220,8.2),(224.4,10.4),(225.6,27.6),(222.4,38.5),(216,52.5),(211,61.2),(203,60.7),(200.4,57)],[(224,27),(282.3,46.3),(279.6,56.6),(221.5,38.6)],[(270,53),(277.2,54.5),(276.2,60),(270,59)],[(264.8,56.4),(283,61),(282.6,66.6),(264.4,62.2)],
        [(264,95),(263.8,84),(265.6,79),(270,77.3),(280,79.6),(286,84),(290.3,88.3),(290.3,95),(273,98)],[(219,99.3),(266,91.5),(290,93.5),(297.9,95),(297.9,103),(239,115),(219,107.6)],[(201.4,98.6),(208,98.6),(210.6,115.4),(199.8,115.4)])]+[mlinha(d,q,w) for q,w in (([(242,45),(229.5,100)],6.6),([(245.7,45),(243.4,102)],6.6),([(249.5,46),(260.5,96.5)],5.8),([(266.6,62),(267.6,80)],2.4),([(281,65),(282,84)],2.4),([(205,59),(205,100)],2.4))])
    p=camada(d,m); cima=mascara(d,pol)*(y<bx(x)); d[...,3]*=1-cima
    tampa(d,[(196,bx(196)),(290,58.6),(300,62.8),(300,104),(264.5,112.5),(252.5,112.5),(240,118),(196,118)],c=be)
    risca(d,[(190,bx(190)),(290.3,58.5),(308,66)],2.3,(36,40,26)); haste=d[116:117,250:268].copy(); d[106:116,250:268]=haste; q=np.zeros_like(d); q[:dy,dx:]=p[-dy:,:-dx]; return poe(d,q)

def geo_d045(d):
    # bolinha no ponto da costa no lugar do alfinete de mapa da internet
    costa=curva([(165.6,98),(165.5,101.5),(164.7,104.8),(163,107),(160.5,109.4),(157.5,112.5),(155,116),(152.6,118.7),(150,121),(148.5,123.2)]); tampa(d,[(141,90),(163,90)]+costa+[(146,121),(141,112)],c=cor(d,135,100)); tampa(d,costa[:-10]+[(156,122),(167,108)],c=cor(d,175,112))
    risca(d,costa,1.6,(34,28,22)); return forma(d,bola(155.8,113.6,6.4),(229,84,72),2,(38,24,16))

def geo_d029(d):
    # os três fios chegam até cada objeto
    for a,b in (((113,218),(113,240.5)),((309,206),(309,224.5)),((504.8,218),(504.8,256))): risca(d,[a,b],2.4,(33,46,42))
    return d

def geo_d010(d):
    # a linha da água não atravessa a areia seca: emenda a areia de cima com a de baixo
    m=mascara(d,[(312.5,255),(664.5,255),(669,262),(308,262)])[254:263,:,None]; t=np.linspace(0,1,9)[:,None,None]; a,b=[np.median(d[y,330:650,:3],0) for y in (254,264)]; d[254:263,:,:3]=d[254:263,:,:3]*(1-m)+(a*(1-t)+b*t)*m; return d

def geo_d024(d):
    # névoa do fundo que sobrou entre os pinheiros e atrás do alce: some, e a borda do contorno fica limpa
    for p,t in ((((120,300),(446,300),(446,334),(120,334)),105),(((240,166),(272,166),(272,198),(240,198)),105),(((330,170),(352,170),(352,200),(330,200)),105),(((448,290),(502,290),(502,346),(448,346)),190)):
        m=mascara(d,list(p))>.5; d[...,3]=np.where(m,np.clip((d[...,3]-t)/(250.-t),0,1)*255,d[...,3])
    return d

if __name__=='__main__':
    T={k.replace('_','-'):f for k,f in list(globals().items()) if re.match(r'(bio|qui|geo)_d\d',k)}
    for i in sys.argv[1:] or T: salva(i,T[i](abre(i))); print(i)
