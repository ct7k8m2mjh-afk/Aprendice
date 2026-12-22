from kit import *
o=[]
LIG='#EADFBE'                                   # vareta da ligacao
VID=P.vidro; PAR='#C3DEE8'; INT=1.25            # vidro, parede (mais densa), linha de dentro
SV='#C6DEE8'
N,H=P.azul,P.creme; RN,RH=16.3,13

# ------------------------------------------------ moleculas (bola e vareta)
def bola(x,y,r,cor):
    s=forma(elipse(x,y,r),cor,sombra=(-r*.2,-r*.27),esp=1.75)
    return s+f'<path fill="{clareia(cor,.62)}" d="{_e(x-r*.36,y-r*.42,r*.27,r*.17,-38)}"/>'
def _e(x,y,a,b,g):
    import kit; return kit._d(elipse(x,y,a,b,g))
def vareta(a,b,w=6.5,tripla=False,ini='reta'):
    t=tubo([a,b],[w],ini=ini); L=t.lados; q=[]
    if tripla: q=[traco([(a[0]+(b[0]-a[0])*u+k*(-(b[1]-a[1]))/math.dist(a,b),a[1]+(b[1]-a[1])*u+k*(b[0]-a[0])/math.dist(a,b)) for u in (0,1)],1.1,P.tinta,(1,1),mao=0) for k in (-w/6,w/6)]
    return forma(t,LIG,sombra=0 if tripla else [lua(t,2)],esp=1.4,dentro=q)
def dupla(x,y,g,cor,r,d,tripla=False):
    a=math.radians(g); u=(math.cos(a)*d/2,math.sin(a)*d/2); A,B=(x-u[0],y-u[1]),(x+u[0],y+u[1])
    return vareta(A,B,14 if tripla else 6.5,tripla)+bola(*A,r,cor)+bola(*B,r,cor)
def amonia(x,y,g=0):
    a=math.radians(g); R=lambda p:(x+p[0]*math.cos(a)-p[1]*math.sin(a),y+p[0]*math.sin(a)+p[1]*math.cos(a))
    n=R((0,-15)); hs=[R(p) for p in ((-30.5,7),(30.5,5),(3,22.5))]
    s=''.join(vareta(n,h) for h in hs[:2])+bola(*hs[0],RH,H)+bola(*hs[1],RH,H)+bola(*n,RN,N)
    return s+vareta((n[0]+(hs[2][0]-n[0])*.3,n[1]+(hs[2][1]-n[1])*.3),hs[2],ini='redonda')+bola(*hs[2],RH,H)

# ------------------------------------------------ rolha de cortica
def rolha(xc,y0,y1,w0,w1,g,sem,ry):
    """Cone de cortica com poros e lascas. Devolve (fora do vidro, contorno curva)."""
    r=np.random.RandomState(sem); G=lambda x,y:(lambda a:(xc+(x-xc)*math.cos(a)-(y-y0)*math.sin(a),y0+(x-xc)*math.sin(a)+(y-y0)*math.cos(a)))(math.radians(g))
    c=curva(f'M{xc-w0/2} {y0}L{xc+w0/2} {y0}L{xc+w1/2} {y1}Q{xc} {y1+ry} {xc-w1/2} {y1}Z').move(gira=g,em=(xc,y0))
    d=[]; nl=max(3,int((y1-y0)/10)); k=0
    for a in range(nl):
        for b in range(4):
            y=y0+ry+(a+r.uniform(.15,.85))*(y1-y0-ry)/nl; L=w0+(w1-w0)*(y-y0)/(y1-y0); x=xc+((b+(a%2)*.5+r.uniform(.05,.75))/4.3-.5)*L*.98; k+=1
            if r.uniform()<.2: continue
            if k%5==2: d.append(traco([G(x-3,y),G(x+.5,y+r.uniform(-1.2,1.2)),G(x+r.uniform(3,5),y+.3)],1.15,P.veio,(.6,.25)))
            else: t=r.uniform(.75,1.5); d.append(ponto(*G(x,y),t*1.35,P.veio if k%3 else P.ouro,t*.65,r.uniform(-30,30)))
    top=elipse(xc,y0,w0/2,ry,g)
    return c,d,top
def poe_rolha(xc,y0,y1,w0,w1,g,sem,ry,ylab):
    c,d,top=rolha(xc,y0,y1,w0,w1,g,sem,ry); s=forma(c,P.madeira_clara,sombra=w0*.13,dentro=d,esp=1.9)
    s+=forma(top,clareia(P.madeira_clara,.3),0,esp=1.6,dentro=[ponto(xc-w0*.2,y0+.6,1.5,P.ouro,.7),ponto(xc+w0*.13,y0-1,1.2,P.ouro,.6),ponto(xc+w0*.25,y0+1.4,1.3,P.ouro,.6)])
    # a parte que esta dentro do gargalo aparece mais clara, atras do vidro
    s+=f'<g opacity=".34">{recorta(poli((xc-60,ylab),(xc+60,ylab),(xc+60,y1+20),(xc-60,y1+20)),forma(c,P.vidro_claro,0,esp=0))}</g>'
    return s,c
def aro(xc,y,w,h,tampa):
    """Boca de vidro: anel grosso, a cortica aparece por tras dele."""
    a=w/2; c=curva(f'M{xc-a} {y+h*.42}Q{xc-a} {y} {xc-a+h*.5} {y}Q{xc} {y+h*.34} {xc+a-h*.5} {y}Q{xc+a} {y} {xc+a} {y+h*.42}Q{xc+a} {y+h} {xc+a-h*.55} {y+h}Q{xc} {y+h*1.36} {xc-a+h*.55} {y+h}Q{xc-a} {y+h} {xc-a} {y+h*.42}Z')
    return forma(c,P.vidro_claro,sombra=2.6,cor_sombra=SV,esp=1.9,dentro=[forma(tampa,mistura(P.madeira_clara,P.vidro_claro,.62),0,esp=0),
        traco([(xc-a+2,y+h*.62),(xc-a*.4,y+h*.88),(xc,y+h*.95),(xc+a*.4,y+h*.88),(xc+a-2,y+h*.62)],1,mistura(P.tinta2,P.vidro,.35),(.3,.3)),
        brilho([(xc-a+h*.45,y+h*.36),(xc-a+h*1.1,y+h*.47)],h*.2),brilho([(xc+a*.45,y+h*.5),(xc+a*.6,y+h*.44)],h*.17)])
# ------------------------------------------------ luz no vidro
def lente(pts,w,cor=P.vidro_claro,op=1,curto=False):
    """Reflexo que nasce e morre em ponta curva; o curto e so um pingo redondo."""
    t=tubo(curva(pts),[w] if curto else [w*k for k in (.06,.5,.8,.95,1,1,.95,.8,.5,.06)],'redonda','redonda'); return f'<path fill="{cor}"'+(f' opacity="{op}"' if op<1 else '')+f' d="{_c(t)}"/>'
def _c(c):
    import kit; return kit._d(c)
# ------------------------------------------------ caminho da mangueira (os dois frascos se ajustam a ele)
XT,XS=320.5,344.5                                # tubo de entrada, tubinho de saida do ar
em=curva([(183,119.6),(202,114.6),(224,104.8),(247,92.6),(272,85.2),(298,91.7),(314.5,114),(320.5,146),(XT,186)])
CO=P.coral

# ------------------------------------------------ frasco coletor
col=curva('M306 226L306 239C306 250 299 255 290 259C279 264 275 271 275 283L275 378C275 391 281 396 294 398C318 402 344 402 368 398C381 396 387 391 387 378L387 283C387 271 383 264 372 259C363 255 356 250 356 239L356 226Z')
o.append(forma(col,PAR,0,esp=0))
o.append(forma(col.paralela(5.5),VID,cor_sombra=SV,sombra=[[(348,246,1),(361,262),(369,274),(372,292),(372.5,360),(370,380),(358,390),(330,395.5,1),(400,410,1),(400,250,1)]],esp=INT,tinta=P.tinta2,
    dentro=[lente([(288,276),(287.4,292),(287.4,310)],5.4),lente([(287.6,317),(287.7,320.5)],4,curto=True)]))
o.append(contorno(col,1.95))
def cano(x,y0,y1,w,ry):
    """Tubinho de vidro em pe, com a boca de baixo em elipse."""
    a=w/2; return forma(f'M{x-a} {y0}L{x-a} {y1}A{a} {ry} 0 0 0 {x+a} {y1}L{x+a} {y0}Z',P.vidro_claro,2.6,cor_sombra=SV,esp=1.45)
o+=[cano(XT,236,284,12,2.6),forma(elipse(XT,284,6,2.6),PAR,0,esp=1.1)]
o+=[cano(XS,236,259,8.6,2),forma(elipse(XS,259,4.3,2),PAR,0,esp=1.1)]
s,c=poe_rolha(331,206,246,53,42,1.5,21,5.6,238); o+=[s]
o.append(cano(XT,176,206.4,12,2.6))
o+=[cano(XS,186,207,8.6,2),forma(elipse(XS,186,4.3,1.9),mistura(PAR,P.tinta2,.28),0,esp=1.3)]
o.append(aro(331,224,68,16,c))
o.append(amonia(330,347,7))
o+=[risco([(XT-7.5,292),(XT-8.7,304)],P.tinta2,1.3),risco([(XT,295),(XT,307)],P.tinta2,1.3),risco([(XT+7.5,292),(XT+8.7,304)],P.tinta2,1.3)]

# ------------------------------------------------ erlenmeyer com braco lateral
fora=curva('M103 72L103 134C103 147 100 157 95 168L15 344C1 376 12 391 40 396C98 406 158 406 216 396C244 391 255 376 241 344L161 168'
    'C156 157 153 151 155 143C157 136 163 133 172 131L203 121.9L199.9 107.7L171 113.2C160 114.4 153 110 153 100L153 72Z')
dent=fora.paralela(6)
FU=mistura(P.tinta2,VID,.5)                      # fundo visto por dentro do vidro
o.append(forma(fora,PAR,sombra=0,esp=0))
o.append(forma(dent,VID,cor_sombra=SV,sombra=[[(162,186),(173,219),(187,259),(202,299),(216,338),(221,360),(216,377),(198,388),(170,393,1),(270,400,1),(280,300),(180,160,1)]],
    dentro=[lente([(101.5,184),(90,209),(76.5,239),(64,267)],10.5),lente([(60.6,275.5),(58.3,280.5)],5.4,curto=True),lente([(115.3,108),(115.6,130),(112.8,148)],4.6),lente([(40.5,322),(35.5,334.5),(33,347)],5.2)],esp=INT,tinta=P.tinta2))
o.append(contorno(fora,1.95))
s,c=poe_rolha(128,20,101,56,40,-2.5,4,6.5,84); o+=[s,aro(128,66,72,19,c)]
o+=[risco([(27,374),(36,370.5),(47,368.5)],FU,1.2),risco([(226,377),(212,370.5),(194,366.5)],FU,1.2)]
# moleculas: 1 N2 para 3 H2, e a amonia que ja se formou
o.append(dupla(85,301,-24,N,RN,43,True)); o.append(dupla(178,297,30,H,RH,39)); o.append(dupla(80,361,11,H,RH,39)); o.append(dupla(158,351,-15,H,RH,39))
o.append(amonia(128,226,-6))

# ------------------------------------------------ mangueira
man=tubo(em,[21.5,20,18.4,18,18,18,18,18,18,18],ponta='reta')
def vinco(t,k):
    A,B=man.lados; i=int(t*(len(B)-1)); q,e=B[i],man.eixo.p[i]; d=man.eixo.p[i+3]-e; d/=np.hypot(*d); n=(e-q)/np.hypot(*(e-q))
    return dobra([tuple(q),tuple(q+n*k*.55+d*.9),tuple(q+n*k+d*2.6)],1.15,mistura(P.vermelho,P.tinta,.35),.2)
o.append(forma(man,CO,dentro=[vinco(.56,6),vinco(.605,8),vinco(.65,6),brilho(em.paralela(-4.2).parte(.13,.62),2.6,clareia(P.coral,.55),.9)],esp=1.95))
# borda dobrada nas duas pontas: um anel mais largo que a mangueira, de cantos redondos
def anel(L,q,luz):
    F=lambda *n:' '.join('%.2f %.2f'%L(*k)[:2] for k in n)
    c=curva(f'M{F((6.6,-10.6))}C{F((6.4,-14),(.6,-14),(0,-11.4))}Q{F((q,0),(0,11.4))}C{F((.6,14),(6.4,14),(6.6,10.6))}Q{F((6.6+q,0),(6.6,-10.6))}Z')
    return forma(c,CO,cor_sombra=escurece(CO),sombra=[Curva(np.array([L(s,d) for s,d in ((-9,6),(16,6),(16,20),(-9,20))]),True,[0,1,2,3])],esp=1.75,dentro=luz)
pb,gb=em.em(0),em.ang(.01); bl=eixo(*pb,gb); pe=em.em(1); LB=eixo(*pe,-90)
# a mangueira veste o vidro: a beira do anel, em arco de elipse, passa na frente do braco e do tubinho
for L in (bl,LB): o.append(anel(L,-6.4,[brilho([L(2.4,-8.6),L(.6,-5),L(-.2,-1.5)],1.8,clareia(P.coral,.55),.9)]))

# ------------------------------------------------ seta: a amonia sai, acompanhando a mangueira
e=em.paralela(-31).parte(.17,.57); t=tubo(e,[5.5,8.6,10.4,11]); p=e.em(1); g=math.radians(e.ang(1)); u=(math.cos(g),math.sin(g)); q=lambda s,d:(p[0]+u[0]*s-u[1]*d,p[1]+u[1]*s+u[0]*d)
a,b=t.lados; c=Curva(np.vstack([a,[q(.8,-12.2)],[q(19.6,3)],[q(-2.4,12)],b[::-1]]),True,[0,len(a)-1,len(a),len(a)+1,len(a)+2,len(a)+3,len(a)+len(b)+2])
o.append(forma(c,CO,2.6,esp=1.8))
grava('qui-d065.svg',svg(395,420,*o,nome='qui-d065'))
