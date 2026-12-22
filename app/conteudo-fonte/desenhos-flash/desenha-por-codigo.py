# 8 desenhos de flashcard feitos por código (SVG), no estilo dos outros: contorno marrom fino, cores chapadas, pouca sombra, sem texto
import math,random,json,os
E='#2B2722';CR='#FCF6E6';CO='#FF7058';COe='#E4553F';AZ='#62BAEB';AZe='#4597C9';AZc='#BFE3F4';AM='#FFD24F';AMe='#E9B22F';MA='#B97F48';MAe='#94602F';MAc='#D9AE78';CZ='#A9A59F';CZe='#85807A';CZc='#D3D0CA';ES='#5B554E';VE='#5BAA50';VEe='#3F8A3B';VEc='#A9CB6B';AR='#EBD9B4';ARe='#D6BF92';VM='#D93A36';VMe='#B32B2A'
W=6
def at(**k): return ' '.join(f'{a.replace("_","-")}="{v}"' for a,v in k.items() if v is not None)
def fino(s,w): return w if s!=E else (w-3 if w>=16 else {6:4.6,5:4,4:3.4}.get(w,w))
def tr(f=None,s=E,w=W):
    w=fino(s,w); return dict(fill=f or 'none',stroke=s,stroke_width=w,stroke_linejoin='round',stroke_linecap='round') if s else dict(fill=f or 'none')
def P(d,f=None,s=E,w=W,**k): return f'<path d="{d}" {at(**tr(f,s,w),**k)}/>'
def C(x,y,r,f=None,s=E,w=W,**k): return f'<circle cx="{x}" cy="{y}" r="{r}" {at(**tr(f,s,w),**k)}/>'
def El(x,y,a,b,f=None,s=E,w=W,**k): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" {at(**tr(f,s,w),**k)}/>'
def R(x,y,a,b,f=None,r=0,s=E,w=W,**k): return f'<rect x="{x}" y="{y}" width="{a}" height="{b}" rx="{r}" {at(**tr(f,s,w),**k)}/>'
def L(*p,s=E,w=W,**k): return P('M'+' L'.join(f'{x} {y}' for x,y in p),None,s,w,**k)
def Pg(p,f,s=E,w=W,**k): return P('M'+' L'.join(f'{x} {y}' for x,y in p)+'Z',f,s,w,**k)
_n=[0]
def clip(forma,dentro):
    _n[0]+=1; i=f'c{_n[0]}'; return f'<clipPath id="{i}">{forma}</clipPath><g clip-path="url(#{i})">{dentro}</g>'
def bola(x,y,r,c,ce,br='#FFFFFF'):
    f=C(x,y,r,c,None); som=P(f'M{x+r*.35} {y-r} A{r} {r} 0 0 1 {x+r*.1} {y+r} A{r*1.25} {r*1.25} 0 0 0 {x+r*.35} {y-r}Z',ce,None)
    return f+clip(C(x,y,r,c,None),C(x-r*.22,y-r*.2,r*1.06,c,None)+P(f'M{x-2*r} {y-2*r}h{4*r}v{4*r}h{-4*r}Z M{x-r*.2-r*1.02} {y-r*.18} a{r*1.02} {r*1.02} 0 1 0 {r*2.04} 0 a{r*1.02} {r*1.02} 0 1 0 {-r*2.04} 0Z',ce,None,fill_rule='evenodd'))+El(x-r*.38,y-r*.42,r*.2,r*.13,br,None,opacity=.6,transform=f'rotate(-38 {x-r*.38} {y-r*.42})')+C(x,y,r)
def ponta(x,y,ang,t=26,c=E): return f'<g transform="translate({x} {y}) rotate({ang})">{Pg([(0,0),(-t,-t*.6),(-t,t*.6)],c,c,4)}</g>'
D={}
# 1 número de oxidação: cada átomo numa altura da régua de carga, acima ou abaixo do meio
def selo(x,y,c,mais): return C(x,y,54,c)+L((x-27,y),(x+27,y),s=E,w=26)+(L((x,y-27),(x,y+27),s=E,w=26) if mais else '')+L((x-27,y),(x+27,y),s=CR,w=14)+(L((x,y-27),(x,y+27),s=CR,w=14) if mais else '')
reg=R(60,30,150,900,CR,24); reg+=clip(R(60,30,150,900,CR,24,None),R(60,30,150,450,'#FFC2B4',0,None)+R(60,480,150,450,'#BFE3F4',0,None))+R(60,30,150,900,None,24)
for k in range(-4,5):
    if k: reg+=L((60,480+k*98),(118 if k%2 else 140,480+k*98))
reg+=clip(R(60,30,150,900,CR,24,None),R(182,30,28,900,'#000000',0,None,opacity=.10)+R(74,50,12,850,'#FFFFFF',6,None,opacity=.55))+R(60,30,150,900,None,24)+R(44,462,182,36,AM,12)+R(56,468,150,8,'#FFF0B8',4,None)
lig=lambda y,x:R(200,y-8,x-190,16,AM,0,w=4)
D['qui-d013']=(960,960,lig(186,560)+lig(480,420)+lig(774,560)+reg+bola(690,186,140,'#B5B1AB','#918C85')+bola(500,480,92,CR,'#E0D3B4')+bola(690,774,150,'#E5443C','#C02F2B')+selo(822,98,CO,True)+selo(834,866,AZe,False))
def folhaq(x,y,a,b,p=46):
    g=R(x+12,y+14,a,b,ARe,16)+R(x,y,a,b,CR,16,None)
    gr=''.join(L((x+k,y),(x+k,y+b),s='#CFE3EE',w=3) for k in range(p//2,a,p))+''.join(L((x,y+k),(x+a,y+k),s='#CFE3EE',w=3) for k in range(p//2,b,p))
    return g+clip(R(x,y,a,b,CR,16,None),gr)+R(x,y,a,b,None,16)
# 2 equação geral: a reta com os dois cortes nos eixos; embaixo, três peças encaixadas numa linha só
eix=L((80,420),(910,420),w=7)+L((400,40),(400,630),w=7)+ponta(930,420,0,28)+ponta(400,20,-90,28)
A_,B_=(400,215),(745,420); m_=(B_[1]-A_[1])/(B_[0]-A_[0]); yy=lambda x:A_[1]+m_*(x-A_[0])
reta=L((110,yy(110)),(905,yy(905)),w=34)+L((110,yy(110)),(905,yy(905)),s=AZ,w=22)+C(*A_,26,CO)+C(*B_,26,CO)
def peca(x,y,c,ce,esq,dir_):
    t=210; m=y+t/2; d=f'M{x} {y} L{x+t} {y} L{x+t} {m-26} '+(f'C{x+t+10} {m-26} {x+t+8} {m-44} {x+t+34} {m-44} A44 44 0 0 1 {x+t+34} {m+44} C{x+t+8} {m+44} {x+t+10} {m+26} {x+t} {m+26} ' if dir_ else '')+f'L{x+t} {y+t} L{x} {y+t} '+(f'L{x} {m+26} C{x+10} {m+26} {x+8} {m+44} {x+34} {m+44} A44 44 0 0 0 {x+34} {m-44} C{x+8} {m-44} {x+10} {m-26} {x} {m-26} ' if esq else '')+'Z'
    return P(d,c,None)+clip(P(d,c,None),R(x-10,y+t-30,t+100,40,ce,0,None)+R(x+16,y+16,t-60,12,'#FFFFFF',6,None,opacity=.45))+P(d)
D['mat-d033']=(1000,975,folhaq(30,-20,940,690)+eix+reta+L((150,yy(150)-5),(880,yy(880)-5),s='#A9DBF6',w=5)+peca(605,745,AM,AMe,True,False)+peca(395,745,AZ,AZe,True,True)+peca(185,745,CO,COe,False,True))
# 3 condição de existência: a curva só existe de um lado; do outro, cavalete e cadeado; prancheta com dois vistos
ox,oy,ux,uy=430,470,92,160
pts=[(ox+x*ux,oy-math.log(x)*uy) for x in [0.26*(5.6/0.26)**(t/160) for t in range(161)]]
curva='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)
sombra=lambda x,y,a,b:El(x,y,a,b,'#000000',None,opacity=.10)
def visto(x,y,t,c): return L((x,y+t*.55),(x+t*.38,y+t*.92),(x+t,y),s=E,w=30)+L((x,y+t*.55),(x+t*.38,y+t*.92),(x+t,y),s=c,w=18)
tab='M20 330 L345 330 L345 420 L20 420Z'
lis=clip(P(tab,CR,None),''.join(Pg([(x,320),(x+48,320),(x-2,430),(x-50,430)],VM,None) for x in range(10,420,98)))
tab2='M20 520 L345 520 L345 600 L20 600Z'
lis2=clip(P(tab2,CR,None),''.join(Pg([(x,510),(x+48,510),(x-2,610),(x-50,610)],VM,None) for x in range(10,420,98)))
cad=P('M141 640 L141 590 Q141 548 183 548 Q225 548 225 590 L225 640',None,E,30)+P('M141 640 L141 590 Q141 548 183 548 Q225 548 225 590 L225 640',None,CZc,18)+R(109,634,148,122,AM,16)+C(183,684,15,E,None)+R(176,686,14,38,E,6,None)
D['mat-d046']=(1040,1000,folhaq(200,-20,800,900)+L((60,oy),(950,oy))*0+L((395,oy),(955,oy))+ponta(968,oy,0,26)+L((ox,20),(ox,900))+ponta(ox,8,-90,26)+P(curva,None,E,34)+P(curva,None,AZ,22)
 +sombra(183,822,190,16)+R(62,410,26,400,CZ,8)+R(278,410,26,400,CZ,8)+R(30,800,90,26,ES,10)+R(246,800,90,26,ES,10)+P(tab,CR)+lis+P(tab)+P(tab2,CR)+lis2+P(tab2)+cad
 +R(600,560,310,380,MA,22)+R(628,606,254,306,CR,8)+''.join(L((800,y),(862,y),s=ARe,w=9) for y in (662,752,842))+R(690,536,130,58,CZ,16)+C(755,548,12,CR)+visto(664,622,80,CO)+visto(664,712,80,CO)+visto(664,802,80,CO))
# 4 escala: o mesmo bairro grande e pequeno no mapa
def casa(x,y,t,tel='#F08A3C'): return R(x+t*.68,y-t*.46,t*.16,t*.34,CO,2)+R(x,y,t,t*.74,CR,0)+Pg([(x-t*.14,y+4),(x+t*.5,y-t*.5),(x+t*1.14,y+4)],tel)+R(x+t*.14,y+t*.28,t*.24,t*.46,MA,3)+R(x+t*.56,y+t*.24,t*.28,t*.24,AZ,2)+L((x+t*.7,y+t*.24),(x+t*.7,y+t*.48),w=4)+P(f'M{x+3} {y+5} L{x+t-3} {y+5} L{x+t-3} {y+t*.13} L{x+3} {y+t*.13}Z','#E3D6B5',None)+L((x+t*.06,y-t*.12),(x+t*.3,y-t*.34),s='#FFB876',w=5)+C(x+t*.33,y+t*.52,t*.025,AM,None)
def arv(x,y,r): return R(x-r*.16,y,r*.32,r*1.5,MAe,3)+C(x,y-r*.2,r,VE)+P(f'M{x+r*.2} {y-r*1.18} A{r} {r} 0 0 1 {x+r*.1} {y+r*.78} A{r*1.2} {r*1.2} 0 0 0 {x+r*.2} {y-r*1.18}Z',VEe,None)+C(x,y-r*.2,r)
chao='M60 300 Q40 180 190 150 Q400 90 640 130 Q900 120 930 260 Q960 400 800 440 Q500 490 220 450 Q80 420 60 300Z'
rio='M430 60 Q560 190 470 280 Q390 370 520 520'
bairro=P(chao,VEc,None)+clip(P(chao,VEc,None),P(rio,None,E,86)+P(rio,None,AZ,74)+P('M424 90 Q540 196 462 268',None,'#A9DBF6',7)+P('M446 330 Q420 380 452 420',None,'#A9DBF6',7)+P('M150 380 Q300 420 400 400',None,'#97BB57',10)+P('M560 420 Q700 440 850 400',None,'#97BB57',10))+''.join(P(f'M{x} {y} l-7 -16 M{x} {y} l0 -20 M{x} {y} l7 -16',None,VEe,5) for x,y in [(110,300),(260,395),(560,390),(870,350),(230,205),(640,165)])+P(chao)+casa(120,250,120)+casa(560,195,112)+casa(668,318,118)+arv(320,300,46)+arv(765,215,44)+arv(300,190,36)
vinco=[(40,640),(270,600),(500,640),(730,600),(960,640)]
map_=''.join(Pg([a,b,(b[0],b[1]+300),(a[0],a[1]+300)],AR if n%2 else '#F6E9CB') for n,(a,b) in enumerate(zip(vinco,vinco[1:])))
ruas=P('M60 720 L270 690 L500 740 L730 690 L945 730',None,ARe,10)+P('M150 640 L190 910',None,ARe,10)+P('M860 640 L820 900',None,ARe,10)+P('M55 850 L270 830 L500 880 L730 830 L945 870',None,ARe,10)
ruas=clip(''.join(Pg([a,b,(b[0],b[1]+300),(a[0],a[1]+300)],AR) for a,b in zip(vinco,vinco[1:])),ruas)
mini=f'<g transform="translate(372 690) scale(.26)">{bairro}</g>'
tra=lambda *p:L(*p,w=6,stroke_dasharray='20 17')
FEIXE=Pg([(120,380),(880,380),(643,745),(357,745)],'#FFE9A6',w=5)
D['geo-d003']=(1000,1024,map_+ruas+''.join(L((x,y),(x,y+300)) for x,y in vinco[1:-1])+FEIXE+C(500,768,150,'#EAF6FB',None,opacity=.85)+mini+P('M398 718 Q420 668 470 652',None,'#FFFFFF',12,opacity=.9)+C(500,768,150,None,E,34)+C(500,768,150,None,CZc,20)+P('M396 660 A150 150 0 0 1 560 632',None,'#F3F1EC',7)
 +f'<g transform="rotate(38 500 768)">{R(664,750,56,36,CZ,6)}{R(712,742,190,52,CO,24)}{R(730,750,150,10,"#FFB3A3",5,None)}</g>'+bairro)
# 5 sionismo: congresso do fim do século XIX, tribuna e mapa da costa do Mediterrâneo oriental
mar=R(250,30,500,400,AZ,0,None); costa='M560 20 Q548 90 540 140 Q520 176 526 200 Q508 276 478 316 Q430 346 350 350 Q290 352 240 342 L240 440 L770 440 L770 20Z'
mapa=R(232,12,536,436,MA,14)+R(250,30,500,400,AZ,4,None)+clip(R(250,30,500,400,AZ,4,None),P(costa,AR)+''.join(P(f'M{x} {y} q14 -12 28 0 q14 12 28 0',None,'#A9DBF6',5) for x,y in [(290,90),(400,150),(300,220),(420,70),(380,290)])+''.join(P(f'M{x} {y} l14 -20 l14 20',None,'#C4AC78',5) for x,y in [(670,110),(700,240),(650,370),(560,360)])+P('M612 176 Q600 236 604 262',None,AZ,8)+El(612,166,10,18,AZ,E,4)+P('M604 262 Q616 280 610 330 Q598 350 594 322 Q592 288 604 262Z',AZ,E,4))+R(250,30,500,400,None,4)
pino=P('M566 252 Q532 208 532 184 A34 34 0 1 1 600 184 Q600 208 566 252Z',CO)+C(566,184,12,CR,E,5)
pes=L((330,448),(270,640),w=16)+L((670,448),(730,640),w=16)
trib=R(398,752,204,30,MAe,8)+Pg([(400,500),(600,500),(570,760),(430,760)],MAc)+Pg([(560,500),(600,500),(570,760),(540,760)],MA,None)+Pg([(400,500),(600,500),(570,760),(430,760)],None)+Pg([(424,548),(576,548),(556,722),(444,722)],None,'#A9713F',5)+Pg([(372,470),(628,470),(612,512),(388,512)],MA)+L((392,482),(608,482),s='#D9AE78',w=6)+Pg([(430,470),(446,428),(556,428),(570,470)],CR)+L((462,444),(540,444),w=4,s=CZe)+L((458,457),(544,457),w=4,s=CZe)
def deCostas(x,y,cab,cas,tipo):
    g=P(f'M{x-118} 1010 Q{x-122} {y+118} {x-46} {y+92} L{x+46} {y+92} Q{x+122} {y+118} {x+118} 1010Z',cas)+L((x,y+150),(x,1006),w=4)
    g+=R(x-26,y+48,52,56,'#EDB78F',10)+P(f'M{x-62} {y+100} Q{x} {y+66} {x+62} {y+100} L{x+46} {y+120} Q{x} {y+96} {x-46} {y+120}Z',CR if tipo!='coque' else cas)
    g+=C(x-58,y+14,14,'#EDB78F')+C(x+58,y+14,14,'#EDB78F')+El(x,y+6,58,62,'#EDB78F')+clip(El(x,y+6,58,62,cab,None),P(f'M{x-70} {y-70} L{x+70} {y-70} L{x+70} {y+16} Q{x+44} {y+20} {x+38} {y+42} Q{x+20} {y+34} {x} {y+44} Q{x-20} {y+34} {x-38} {y+42} Q{x-44} {y+20} {x-70} {y+16}Z',cab,E,5))+El(x,y+6,58,62)
    if tipo=='cartola': g+=P(f'M{x-56} {y-34} L{x-62} {y-146} Q{x} {y-164} {x+62} {y-146} L{x+56} {y-34}Z',ES)+P(f'M{x-57} {y-52} Q{x} {y-34} {x+57} {y-52} L{x+56} {y-28} Q{x} {y-10} {x-56} {y-28}Z',CO)+P(f'M{x-92} {y-34} Q{x} {y+10} {x+92} {y-34} Q{x} {y-8} {x-92} {y-34}Z',ES)
    if tipo=='coco': g+=P(f'M{x-66} {y-24} Q{x-66} {y-104} {x} {y-104} Q{x+66} {y-104} {x+66} {y-24}Z',MAe)+P(f'M{x-94} {y-26} Q{x} {y+16} {x+94} {y-26} Q{x} {y-4} {x-94} {y-26}Z',MAe)
    if tipo=='coque': g+=C(x,y-62,32,cab)+P(f'M{x-14} {y-74} Q{x} {y-60} {x+16} {y-72}',None,E,4)
    return g
def mao(x,y,pele,manga,a=0,esp=1):
    # mão aberta erguida, vista pela palma: quatro dedos, polegar, punho creme e manga
    f=''.join(f'<g transform="rotate({r} {dx} {dy+70})">{R(dx-14,dy,28,h,pele,14)}</g>' for dx,dy,h,r in [(-42,34,84,-9),(-14,12,100,-3),(15,14,100,3),(43,36,84,9)])
    pol=f'<g transform="rotate(48 58 128)">{R(44,74,28,82,pele,14)}</g>'
    g=f+pol+P('M-56 96 Q-56 88 -48 88 L48 88 Q57 88 57 98 L52 160 Q48 196 26 200 L-26 200 Q-50 196 -54 160Z',pele)+R(-54,92,106,40,pele,10,None)+L((-28,104),(-26,126),w=4)+L((0,100),(0,124),w=4)+L((28,104),(26,126),w=4)
    g+=Pg([(-46,212),(46,212),(62,1000-y),(-62,1000-y)],manga)+clip(Pg([(-46,212),(46,212),(62,1000-y),(-62,1000-y)],manga,None),Pg([(18,212),(60,212),(70,1000-y),(26,1000-y)],'#000000',None,opacity=.13))+Pg([(-46,212),(46,212),(62,1000-y),(-62,1000-y)],None)+P('M-44 262 Q-20 276 -8 268',None,E,4)+C(-30,209,5,E,None)+R(-52,192,104,34,CR,8)
    return f'<g transform="translate({x} {y}) rotate({a} 0 {1000-y}) scale({esp} 1)">{g}</g>'
maos=mao(120,560,'#EDB78F','#3E5C86',-6)+mao(300,650,'#C98F62','#B4513F',4,-1)+mao(700,640,'#F3C9A5','#4F7F5A',-4)+mao(880,545,'#A9703F','#6B6258',6,-1)
base_=clip(R(-40,-40,1100,1050,'#fff',0,None),maos)
D['geo-d045']=(1000,1010,pes+mapa+pino+trib+base_+L((20,1010),(980,1010))*0)
# 6 presente simples: chove lá fora; dentro, sofá, pipoca, guarda-chuva fechado e tênis parados
jan=R(180,20,640,430,'#C9DDE6',6)
random.seed(7); gotas=''
for i,(x,y) in enumerate([(230,250),(300,310),(262,390),(360,230),(395,360),(440,290),(560,250),(600,340),(545,400),(660,280),(700,380),(745,240),(770,330),(340,420),(480,400),(640,415)]): gotas+=P(f'M{x} {y} q-15 26 0 34 q15 -8 0 -34Z',AZ,E,4)
nuv=lambda x,y,k,c:f'<g transform="translate({x} {y}) scale({k})">'+P('M40 120 Q-20 118 -14 70 Q-6 30 40 38 Q56 -18 118 -8 Q176 -24 196 30 Q256 22 256 74 Q254 120 206 120Z',c)+'</g>'
janela=clip(jan,jan+gotas+nuv(215,60,1.15,CZ)+nuv(505,48,1.1,CZe))+R(180,20,640,430,None,6,w=6)+R(166,6,668,458,None,14,E,30)+R(166,6,668,458,None,14,MAc,18)+P('M206 200 L300 60 M232 230 L356 60',None,'#FFFFFF',10,opacity=.45)+R(486,32,28,422,MAc,0)+R(130,462,740,36,MAc,10)+L((150,472),(850,472),s='#F0D3A8',w=5)
sofa=R(120,560,760,260,CO,46)+L((500,566),(500,740))+R(60,650,130,250,'#FF8B75',44)+R(810,650,130,250,'#FF8B75',44)+R(180,736,640,124,'#FF8B75',30)+L((500,740),(500,856))+R(120,896,34,50,MAe,6)+R(846,896,34,50,MAe,6)+P('M190 856 L810 856 L810 892 L190 892Z',COe)
pip=''.join(C(x,y,24,c,E,5) for x,y,c in [(398,618,CR),(438,596,'#FFF0BE'),(478,606,CR),(516,622,'#FFF0BE'),(418,640,'#FFF0BE'),(458,632,CR),(500,642,CR)])
bal='M384 640 L532 640 L512 772 L404 772Z'; pip+=P(bal,CR,None)+clip(P(bal,CR,None),''.join(Pg([(x,636),(x+22,636),(x+17,780),(x+3,780)],VM,None) for x in range(390,540,44)))+P(bal)
manta=P('M632 560 Q632 540 652 540 L772 540 Q792 540 792 560 L796 712 Q712 730 628 712Z',AZ)+L((634,600),(790,600),s=CR,w=10)+L((632,664),(793,664),s=CR,w=10)+''.join(L((x,718 if 660<x<770 else 714),(x,742),s=E,w=6) for x in (640,676,712,748,784))
guar=f'<g transform="translate(958 930) rotate(14)">{L((0,-330),(0,-372),w=10)}{P("M0 -332 L34 -110 L0 -92 L-34 -110Z",AZe)}{L((0,-330),(0,-96),w=5)}{R(-24,-196,48,18,AM,6)}{P("M0 -94 L0 -34 Q0 0 -28 0 Q-54 0 -54 -26",None,E,20)}{P("M0 -94 L0 -34 Q0 0 -28 0 Q-54 0 -54 -26",None,MA,10)}</g>'
tenis=lambda x,y:P(f'M{x} {y+62} L{x} {y+6} Q{x+20} {y-6} {x+44} {y+8} Q{x+70} {y+40} {x+128} {y+44} Q{x+146} {y+50} {x+144} {y+72} L{x} {y+72}Z',AM)+P(f'M{x-4} {y+66} L{x+148} {y+66} Q{x+150} {y+88} {x+134} {y+88} L{x+4} {y+88} Q{x-6} {y+86} {x-4} {y+66}Z',CR)+L((x+50,y+20),(x+66,y+8),w=5)+L((x+64,y+32),(x+80,y+20),w=5)
tapete=El(500,952,470,54,'#8FC6E0')+El(500,952,410,38,None,CR,7)
almo='<g transform="rotate(-10 262 660)">'+R(206,604,120,120,AM,20)+P('M222 640 L310 640 M222 664 L310 664 M222 688 L310 688',None,AMe,8)+R(206,604,120,120,None,20)+'</g>'
vaso=P('M250 462 Q226 400 196 388 Q240 384 262 430 Q258 376 286 342 Q300 392 280 434 Q312 396 340 400 Q312 420 290 462Z',VE)+Pg([(230,450),(312,450),(302,504),(240,504)],'#D9743F')+R(222,438,98,22,'#E98A55',6)
cost=L((214,800),(480,800),s='#FFB3A3',w=6)+L((520,800),(786,800),s='#FFB3A3',w=6)+P('M150 700 Q136 780 150 850',None,'#FFB3A3',7)+P('M900 700 Q914 780 900 850',None,COe,7)+L((150,590),(470,590),s='#FF9A86',w=8)
D['ing-d063']=(1040,1010,janela+vaso+tapete+sofa+cost+almo+manta+pip+tenis(280,892)+tenis(350,906)+guar)
# 7 simple past: o quadradinho de ontem no calendário; a caixa de pizza só com migalhas
cal=R(186,78,660,430,ARe,22)+R(170,60,660,430,CR,22)+P('M170 160 L170 82 Q170 60 192 60 L808 60 Q830 60 830 82 L830 160Z',CO)+L((200,80),(800,80),s='#FF9A86',w=8)
for x in (330,670): cal+=R(x-14,20,28,82,CZc,14)
for l in range(3):
    for c in range(6):
        f={ (1,3):CO,(1,2):AZ }.get((l,c),'#F1E6CC'); cal+=R(204+c*101,188+l*98,86,80,f,10,E if f!='#F1E6CC' else '#CDBE9C',W if f!='#F1E6CC' else 4)
seta='M552 300 Q500 226 452 288'
cal=cal.replace('</never>','')+P('M560 262 Q500 150 444 244',None,E,30)+P('M560 262 Q500 150 444 244',None,AM,16)+f'<g transform="translate(436 268) rotate(112)">{Pg([(0,0),(-44,-30),(-44,30)],AM)}</g>'
tampa=Pg([(150,560),(690,560),(740,740),(100,740)],MAc)+Pg([(184,582),(658,582),(696,718),(144,718)],'#E9C79A',s=None)
fundo=Pg([(100,740),(740,740),(800,930),(40,930)],'#E9C79A')+Pg([(40,930),(800,930),(800,966),(40,966)],MA)+El(420,836,210,62,'#D9AE78',None)
arco='M-82 16 Q0 -42 82 16'
borda=lambda x,y,a:f'<g transform="translate({x} {y}) rotate({a})">'+P(arco,None,E,38)+P(arco,None,'#D88B3E',26)+P('M-70 4 Q0 -44 70 4',None,'#F0B467',7)+C(86,-4,13,'#E9C79A',None)+P('M75 -9 Q80 4 94 6',None,E,5)+'</g>'
mig=''.join(El(x,y,a,a*.7,c,E,3.5) for x,y,a,c in [(250,800,9,'#D88B3E'),(300,900,11,'#F0B467'),(400,790,8,'#F0B467'),(520,880,10,'#D88B3E'),(600,800,9,'#F0B467'),(660,890,8,'#D88B3E'),(170,880,9,'#F0B467'),(440,900,7,'#D88B3E')])
copo=Pg([(846,700),(990,700),(970,960),(866,960)],'#E3F3FA')+Pg([(861,900),(975,900),(970,960),(866,960)],AZ,s=None)+Pg([(846,700),(990,700),(970,960),(866,960)],None)+El(918,700,72,17,'#E6F5FB')+L((938,560),(906,930),w=22)+L((938,560),(906,930),s=CO,w=11)+L((938,560),(992,520),w=22)+L((938,560),(992,520),s=CO,w=11)
D['ing-d067']=(1030,1000,cal+tampa+fundo+Pg([(150,560),(690,560),(702,592),(140,592)],'#C99B62',None,opacity=.5)+El(330,860,70,20,'#C99658',None)+El(560,816,48,14,'#C99658',None)+borda(300,846,-14)+borda(520,836,16)+mig+P('M604 906 q24 -22 50 -6 q10 20 -14 26 q-30 6 -36 -20Z',CO)+C(622,908,5,'#FFB3A3',None)+copo+L((866,740),(878,880),s='#FFFFFF',w=9))
# 8 democracia racial: cartaz bonito descolando de um muro rachado
muro='M60 90 L180 90 L180 40 L420 40 L420 12 L760 12 L760 60 L900 60 L900 150 L960 150 L960 700 L900 700 L900 830 L960 830 L960 960 L40 960 L40 780 L90 780 L90 560 L30 560 L30 300 L60 300Z'
tij=''
for l in range(14):
    y=10+l*70; tij+=L((0,y),(1000,y),s='#8F8A83',w=5)
    for x in range(-60 if l%2 else 0,1000,140): tij+=L((x,y),(x,y+70),s='#8F8A83',w=5)
random.seed(11)
tij=''.join(R((-60 if l%2 else 0)+c*140,10+l*70,140,70,random.choice(['#B9B5AF','#9C9791','#B1ACA5']),0,None) for l in range(14) for c in range(8) if random.random()<.38)+tij
def gente(x,pele,cab,roupa,kind):
    g=P(f'M{x-44} 640 Q{x-46} 560 {x} 556 Q{x+46} 560 {x+44} 640 L{x+36} 760 L{x-36} 760Z',roupa)+R(x-32,752,26,68,'#3E5C86',4)+R(x+6,752,26,68,'#3E5C86',4)+P(f'M{x-38} 832 Q{x-38} 812 {x-20} 812 L{x-5} 812 L{x-5} 832Z',ES)+P(f'M{x+38} 832 Q{x+38} 812 {x+20} 812 L{x+5} 812 L{x+5} 832Z',ES)
    if kind=='crespo': g+=''.join(C(x+math.cos(a)*50,488+math.sin(a)*46,24,cab) for a in [math.pi*(.95+k*.155) for k in range(8)])
    if kind=='longo': g+=P(f'M{x-56} 560 Q{x-74} 440 {x} 432 Q{x+74} 440 {x+56} 560Z',cab)
    g+=clip(P(f'M{x-44} 640 Q{x-46} 560 {x} 556 Q{x+46} 560 {x+44} 640 L{x+36} 760 L{x-36} 760Z',roupa,None),R(x+18,556,40,210,'#000000',0,None,opacity=.10)+(R(x-60,640,120,16,CR,0,None)+R(x-60,680,120,16,CR,0,None) if kind in('crespo','curto') else ''))+P(f'M{x-44} 640 Q{x-46} 560 {x} 556 Q{x+46} 560 {x+44} 640 L{x+36} 760 L{x-36} 760Z',None)+(C(x-14,640,5,E,None)+C(x-14,680,5,E,None) if kind=='boné' else '')
    g+=R(x-13,540,26,28,pele,4,None)+C(x,505,50,pele)
    if kind=='crespo': g+=P(f'M{x-50} 500 Q{x-46} 452 {x} 450 Q{x+46} 452 {x+50} 500 Q{x} 462 {x-50} 500Z',cab,None)
    if kind in('longo','curto'): g+=P(f'M{x-52} 506 Q{x-56} 448 {x} 446 Q{x+56} 448 {x+52} 506 Q{x+22} 470 {x-52} 506Z',cab)
    if kind=='boné': g+=P(f'M{x-52} 492 Q{x-50} 440 {x} 440 Q{x+50} 440 {x+52} 492Z',cab)+P(f'M{x+20} 492 L{x+88} 496 Q{x+70} 474 {x+48} 476Z',cab)
    return g+C(x-17,508,5,E,None)+C(x+17,508,5,E,None)+C(x-27,522,7,'#E8705A',None,opacity=.45)+C(x+27,522,7,'#E8705A',None,opacity=.45)+P(f'M{x-17} 526 Q{x} 544 {x+17} 526',None,E,5)
def braco(x1,x2,p1,p2): 
    xm=(x1+x2)/2; return P(f'M{x1+38} 590 Q{xm-26} 650 {xm} 640',None,E,28)+P(f'M{x2-38} 590 Q{xm+26} 650 {xm} 640',None,E,28)+P(f'M{x1+38} 590 Q{xm-26} 650 {xm} 640',None,p1,17)+P(f'M{x2-38} 590 Q{xm+26} 650 {xm} 640',None,p2,17)
xs=[266,414,562,710]; pl=['#6B4128','#F3C9A5','#A9703F','#DDA274']
sol=C(490,322,62,AM)+''.join(L((490+math.cos(a)*84,322+math.sin(a)*84),(490+math.cos(a)*116,322+math.sin(a)*116),s=E,w=20)+L((490+math.cos(a)*84,322+math.sin(a)*84),(490+math.cos(a)*116,322+math.sin(a)*116),s=AM,w=10) for a in [k*math.pi/5 for k in range(10)])
folha='M170 190 L640 190 L820 372 L820 870 L170 870Z'
pessoas=gente(xs[0],pl[0],E,AM,'crespo')+gente(xs[1],pl[1],'#A8552B',CO,'longo')+gente(xs[2],pl[2],'#33251C','#7FBF6B','curto')+gente(xs[3],pl[3],VM,'#F0A04B','boné')
cartaz=P(folha,'#CDEBF7',None)+clip(P(folha,'#CDEBF7',None),P('M160 800 Q500 730 840 800 L840 900 L160 900Z',VEc))+''.join(f'<g transform="translate({x} {y}) scale({k})">'+P('M40 80 Q0 80 4 50 Q10 26 40 32 Q54 0 92 10 Q124 4 134 34 Q166 34 162 60 Q158 80 130 80Z',CR)+'</g>' for x,y,k in ((196,236,.95),(618,392,.8)))+''.join(L((x,y),(x,y+22),s=VEe,w=6)+''.join(C(x+9*math.cos(a),y+9*math.sin(a),7,c,None) for a in [k*math.pi*2/5 for k in range(5)])+C(x,y,5,AM,None) for x,y,c in ((190,812,CO),(338,846,CR),(486,838,CO),(636,848,CR),(792,822,CO)))+sol+''.join(braco(xs[k],xs[k+1],pl[k],pl[k+1]) for k in range(3))+''.join(P(d,None,E,28)+P(d,None,c,17) for d,c in ((f'M{xs[0]-38} 590 Q{xs[0]-64} 640 {xs[0]-60} 690',pl[0]),(f'M{xs[3]+38} 590 Q{xs[3]+64} 640 {xs[3]+60} 690',pl[3])))+pessoas+P(folha)
dobra=P('M640 190 Q664 300 640 366 Q730 350 820 372Z',CR)+P('M648 330 Q650 356 640 366 Q730 350 820 372 Q720 330 648 330Z','#E2D6BC',None)+P('M640 190 Q664 300 640 366 Q730 350 820 372Z')
def rach(p,w=20): return L(*p,w=w)+L(*p,s='#4A443D',w=w*.45)
fenda=Pg([(700,196),(760,150),(790,214),(846,232),(826,290),(870,340),(812,352),(764,300),(742,250)],'#4A443D')+rach([(790,170),(812,96),(780,48)],16)+rach([(858,300),(918,262),(952,290)],14)+rach([(850,346),(890,430),(866,520),(912,610)],16)+rach([(150,250),(96,330),(126,420),(74,500)],14)+rach([(150,880),(110,900),(120,950)],12)+rach([(866,520),(836,560)],12)
fita=lambda x,y,a:f'<g transform="rotate({a} {x} {y})">{R(x-46,y-18,92,36,"#F3E3AE",3,E,4,opacity=.95)}</g>'
D['fs-d048']=(1000,970,P(muro,CZ,None)+clip(P(muro,CZ,None),tij)+P(muro)+fenda+cartaz+dobra+fita(180,196,-42)+fita(178,862,40)+fita(812,862,-40))
os.makedirs('svg',exist_ok=True)
for i,(w,h,g) in D.items(): open(f'svg/{i}.svg','w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 {w+40} {h+40}" width="{w+40}" height="{h+40}">{g}</svg>')
print(len(D))
