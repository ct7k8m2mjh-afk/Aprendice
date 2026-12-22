# As 8 cenas dos flashcards desenhadas por código (22/12/2026). Saída: svg/<id>.svg
import random
from kit_desenho import *
D={}
nuvem=lambda x,y,k,c:g(f'translate({x} {y}) scale({k})',p('M20 90 Q-24 86 -14 50 Q-4 24 28 34 Q44 -8 92 6 Q134 -10 150 32 Q190 32 186 66 Q180 90 146 90Z',c))
# 1 número de oxidação: os pares da ligação são contados para o átomo que puxa mais
def lig(a,b,w=46):
    t=math.hypot(b[0]-a[0],b[1]-a[1]); u=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
    return g(f'translate({a[0]} {a[1]}) rotate({u:.1f})',r(0,-w/2,t,w,CZc)+r(0,w*.12,t,w*.36,'#2B1608',0,None,opacity=.15)+r(0,-w/2,t,w))
def el2(cx,cy,ang):
    a=math.radians(ang); return ''.join(bola(cx+q*30*-math.sin(a),cy+q*30*math.cos(a),26,AM) for q in (-1,1))
O_=(560,600); A,B=(O_[0]-404,O_[1]-313),(O_[0]+404,O_[1]-313)
D['qui-d013']=(1120,850,lig(A,O_)+lig(B,O_)+bola(*O_,220,'#E8493F')+bola(*A,130,CR)+bola(*B,130,CR)+el2(O_[0]-205,O_[1]-159,37.8)+el2(O_[0]+205,O_[1]-159,-37.8)
 +seta('M310 176 Q436 172 482 314',AM,22,(488,338,72,36))+seta('M810 176 Q684 172 638 314',AM,22,(632,338,108,36))
 +bola(62,190,58,CO,False,'+',.55)+bola(1058,190,58,CO,False,'+',.55)+bola(744,756,72,AZe,False,'-',.55))
# 2 equação geral: tudo de um lado do igual, nada do outro
def cubo(x,y,t,cor): return forma(f'M{x} {y} L{x+t} {y} L{x+t} {y+t} L{x} {y+t}Z',cor,som(f'M{x} {y+t*.8} L{x+t} {y+t*.8} L{x+t} {y+t} L{x} {y+t}Z'))+forma(f'M{x} {y} L{x+26} {y-26} L{x+t+26} {y-26} L{x+t} {y}Z',cor,som(f'M{x} {y-30} h{t+40} v40 h-{t+40}Z',.0)+p(f'M{x} {y} L{x+26} {y-26} L{x+t+26} {y-26} L{x+t} {y}Z','#FFFFFF',None,opacity=.28))+forma(f'M{x+t} {y} L{x+t+26} {y-26} L{x+t+26} {y+t-26} L{x+t} {y+t}Z',cor,som(f'M{x+t} {y-30} h40 v{t+40} h-40Z',.2))
def mais(x,y,t=17,w=11): return ''.join(p(d,None,E,w+2*LW) for d in (f'M{x-t} {y} h{2*t}',f'M{x} {y-t} v{2*t}'))+''.join(p(d,None,CR,w) for d in (f'M{x-t} {y} h{2*t}',f'M{x} {y-t} v{2*t}'))
lousa=r(30,40,600,470,MA,14)+r(56,66,548,418,'#3F7462',4)+clip(r(56,66,548,418,'#000',4,None),''.join(p(f'M{x} 60 V490',None,'#FFFFFF',2,opacity=.10) for x in range(90,620,46))+''.join(p(f'M50 {y} H610',None,'#FFFFFF',2,opacity=.10) for y in range(100,490,46))+p('M50 480 L300 60 L380 60 L130 480Z','#FFFFFF',None,opacity=.05))
lousa+=p('M100 380 H556 M250 450 V104',None,CR,7)+p('M540 364 L562 380 L540 396 M234 124 L250 100 L266 124',None,CR,7)+p('M116 142 L540 446',None,AM,11)
lousa+=r(380,498,120,16,MAc,5)+r(400,488,44,12,CR,6)
def prof_c(): return tronco('#7C5BB0',420)
def prof_f(): return braco((-66,132),(-140,206),(-200,262),'#7C5BB0',P3,'longa',44,ang=158,vira=-1)+braco((92,132),(172,226),(146,300),'#7C5BB0',P3,'longa',44,ang=128,vira=-1,fus=(-26,10))
mesa=r(10,812,980,58,MA,16)+r(30,822,900,10,MAc,5,None)
D['mat-d033']=(1000,880,lousa+pessoa(745,290,1.32,dict(pele=P3,cab='#2A211D',e='coque',vira=1,boca='aberta'),prof_c)
 +cubo(40,702,110,CO)+cubo(196,702,110,AZ)+cubo(352,702,110,AM)+mais(182,780)+mais(338,780)
 +''.join(p(f'M536 {y} h78',None,E,22+2*LW)+p(f'M536 {y} h78',None,CR,22) for y in (738,788))
 +el(800,776,140,38,CR)+clip(el(800,776,140,38,'#000',None),el(800,790,140,34,'#2B1608',None,opacity=.12))+el(800,772,140,36,CR)+el(800,772,96,22,'#EFE4C8')
 +g('translate(745 290) scale(1.32)',esc(1.32,prof_f))+mesa)
# 3 condição de existência: na porta só entra quem é positivo
grade=''.join(p(f'M{x} 100 V900',None,'#BFDDEB',3) for x in range(660,980,44))+''.join(p(f'M620 {y} H980',None,'#BFDDEB',3) for y in range(180,900,44))
arco='M640 880 L640 330 A165 165 0 0 1 970 330 L970 880Z'
porta=p('M604 880 L604 330 A201 201 0 0 1 1006 330 L1006 880Z',MA)+p('M622 880 L622 330 A183 183 0 0 1 988 330 L988 880',None,MAc,10)+p(arco,CR)+clip(p(arco,'#000',None),grade+p('M640 560 H980',None,E,6)+p('M690 880 V180',None,E,6)+p('M712 900 C722 660 760 520 990 400',None,E,30)+p('M712 900 C722 660 760 520 990 400',None,AZe,20))+p(arco)
def guarda_c():
    return forma('M-62 340 L-58 640 L2 640 L12 400 L22 640 L84 640 L88 340Z',NVe,som('M50 340 L90 340 L90 640 L64 640Z'))+forma('M-74 636 Q-70 616 -40 616 L4 616 L4 660 L-80 660 Q-82 646 -74 636Z','#3A332D')+forma('M20 616 L66 616 Q96 618 104 640 Q108 654 104 660 L20 660Z','#3A332D')+tronco(NV,390,extra=p('M-130 300 L150 300',None,E,16+2*LW,cap='butt')+p('M-130 300 L150 300',None,'#3A332D',16,cap='butt'))+p('M12 104 L12 390',None,E,LW)+p('M-20 86 L12 140 L44 86',CR)+p('M4 112 L20 112 L26 176 L12 192 L-2 176Z',VM)+r(-2,288,28,24,AM,4)
quepe=lambda v:g(f'scale({v} 1)',p('M-50 -40 C-60 -96 -30 -112 6 -112 C44 -112 66 -92 54 -36 Q4 -58 -50 -40Z',NV)+p('M-52 -36 Q0 -58 55 -32 L54 -14 Q0 -40 -50 -18Z',NVe)+p('M-52 -20 Q-76 -14 -80 0 Q-40 -14 -4 -30 Z','#2E2925')+el(-14,-72,11,13,AM))
def guarda_f():
    pr=g('translate(128 236) rotate(6)',r(-58,-78,116,156,MA,8)+r(-46,-60,92,128,CR,4)+r(-22,-90,44,24,CZ,6)+''.join(p(f'M-34 {y} l10 12 l18 -24',None,E,10+LW*1.6)+p(f'M-34 {y} l10 12 l18 -24',None,VE,10)+p(f'M8 {y} h28',None,ARe,7) for y in (-28,12,52)))
    bot=''.join(el(x,y,7,7,AM,E,LW*.7) for x in (-18,42) for y in (160,206,252))
    return g('translate(0 14)',quepe(1))+palma(-186,52,-8,P2,1.05,-1)+braco((-66,134),(-152,212),(-180,122),NV,P2,'longa',46,maos=False,punho=CR)+braco((92,134),(204,238),(180,318),NV,P2,'longa',46,maos=False,fus=(-26,10))+bot+pr+dedos(176,304,8,P2,4,1.05)
def pino(x): return el(x,872,44,14,AMe)+r(x-9,560,18,312,AM,6)+r(x+1,564,6,300,'#2B1608',0,None,opacity=.14)+el(x,552,20,20,AM)
corda=p('M52 610 Q206 740 360 610',None,E,24+2*LW)+p('M52 610 Q206 740 360 610',None,VM,24)
D['mat-d046']=(1010,930,el(505,880,495,46,'#8FC6E0')+el(505,878,440,32,None,CR,6)+porta+bola(850,786,88,VE,True,'+')+bola(128,770,92,CO,True,'-')+bola(282,784,80,CZ,True,'0')+corda+pino(44)+pino(368)
 +pessoa(486,186,1.06,dict(pele=P2,cab='#2E2420',e='raspado',vira=1,boca='séria',blush=False),guarda_c,guarda_f))
# 4 escala: o lugar de verdade, grande, e o mesmo lugar pequenino no mapa
def casa(x,y,t): return forma(f'M{x} {y} h{t} v{t*.8} h{-t}Z',CR,som(f'M{x+t*.78} {y} h{t} v{t} h{-t}Z'))+r(x+t*.7,y-t*.6,t*.14,t*.4,CO)+forma(f'M{x-t*.14} {y+t*.04} L{x+t*.5} {y-t*.6} L{x+t*1.14} {y+t*.04}Z',COe,p(f'M{x-t*.14} {y+t*.04} L{x+t*.5} {y-t*.6} L{x+t*.3} {y+t*.04}Z','#FFFFFF',None,opacity=.18))+r(x+t*.14,y+t*.34,t*.24,t*.46,MA)+r(x+t*.54,y+t*.26,t*.28,t*.26,AZc)+p(f'M{x+t*.68} {y+t*.26} v{t*.26}')
def arv(x,y,t): return r(x-t*.1,y-t*.5,t*.2,t*.6,MAe)+forma(f'M{x} {y-t*2.1} C{x+t*.5} {y-t*2.15} {x+t*.7} {y-t*1.7} {x+t*.6} {y-t*1.45} C{x+t*.95} {y-t*1.1} {x+t*.7} {y-t*.4} {x+t*.2} {y-t*.45} C{x} {y-t*.3} {x-t*.3} {y-t*.4} {x-t*.35} {y-t*.45} C{x-t*.85} {y-t*.5} {x-t*.9} {y-t*1.1} {x-t*.6} {y-t*1.4} C{x-t*.75} {y-t*1.8} {x-t*.4} {y-t*2.15} {x} {y-t*2.1}Z',VE,som(f'M{x+t*.2} {y-t*2.2} h{t} v{t*2} h{-t*1.4} Q{x+t*.6} {y-t} {x+t*.2} {y-t*2.2}Z',.15))
BL='M66 330 C36 180 130 66 300 74 C430 80 480 22 630 28 C790 34 880 96 900 220 C922 350 904 490 800 552 C690 616 570 560 450 580 C320 602 200 604 130 524 C86 474 76 400 66 330Z'
RIO='M668 366 C600 400 620 430 650 452 C680 480 600 520 548 560 C510 592 500 630 496 680 L660 680 C654 620 700 590 728 560 C772 510 760 470 712 440 C672 418 672 398 700 372Z'
def lugar():
    c=r(0,0,1000,640,AZc,0,None)+el(790,150,48,48,AM)+nuvem(250,120,.95,CR)+p('M-20 330 Q180 190 420 310 Q640 180 980 300 L980 660 L-20 660Z','#8DBB5B')+p('M-20 420 Q260 320 540 400 Q760 340 980 420 L980 660 L-20 660Z',VEc)
    return clip(p(BL,'#000',None),c+g('translate(64 0)',p(RIO,AZ)+p('M676 446 q34 24 8 54',None,'#D6F0FC',7))+casa(150,340,150)+arv(118,520,50)+arv(360,430,58)+arv(836,480,72))+p(BL)
def crianca_c(): return tronco(AM,360)
mw,mh=600,330
def mapa():
    vx=[0,mw/4,mw/2,mw*3/4,mw]; dy=[0,-22,0,-22,0]
    face=''.join(p(f'M{vx[i]} {dy[i]} L{vx[i+1]} {dy[i+1]} L{vx[i+1]} {dy[i+1]+mh} L{vx[i]} {dy[i]+mh}Z','#F8EED2' if i%2==0 else AR,None) for i in range(4))
    co='M'+' L'.join(f'{a} {b}' for a,b in zip(vx,dy))+' L'+' L'.join(f'{a} {b+mh}' for a,b in zip(vx[::-1],dy[::-1]))+'Z'
    ru=clip(p(co,'#000',None),p('M-10 84 L160 58 L330 92 L610 40 M90 -40 L124 150 L92 420 M-10 262 L200 246 L380 280 L610 238',None,ARe,11)+p('M470 -40 C430 40 520 90 462 160 C420 214 470 270 430 380',None,E,26+2*LW)+p('M470 -40 C430 40 520 90 462 160 C420 214 470 270 430 380',None,AZ,26))
    return face+ru+''.join(p(f'M{vx[i]} {dy[i]} V{dy[i]+mh}',None,E,LW*.7) for i in (1,2,3))+p(co)+esc(1.35,lambda:casa(196,158,46)+arv(182,222,17)+arv(276,196,20)+arv(536,196,24))
crian=dict(pele=P4,cab='#2A211D',e='crespo',vira=-1,boca='aberta')
D['geo-d003']=(960,1010,lugar()+pessoa(466,474,1.14,crian,crianca_c)
 +g('translate(466 474) scale(1.14)',esc(1.14,lambda:braco((-62,132),(-104,276),(-252,276),AM,P4,'curta',46,maos=False,fus=(18,14))+braco((88,132),(132,276),(282,276),AM,P4,'curta',46,maos=False,fus=(-18,14))+p('M-38 95 L-38 236 M66 95 L66 236',None,E,20+2*LW,cap='butt')+p('M-38 95 L-38 236 M66 95 L66 236',None,'#6E4A8C',20,cap='butt')))
 +g('translate(182 660)',mapa())+dedos(186,784,0,P4,4,1.15)+dedos(780,784,0,P4,4,1.15))
# 5 sionismo: congresso, orador diante do mapa e o público de costas votando
random.seed(5)
mapa5=r(60,40,430,350,MA,8)+r(80,60,390,310,AZ,2)+clip(r(80,60,390,310,'#000',2,None),p('M330 50 C318 120 312 170 300 220 C286 268 262 300 230 322 C180 344 120 336 70 340 L70 380 L480 380 L480 50Z',AR)+p('M356 154 Q350 190 356 226',None,E,14)+p('M356 154 Q350 190 356 226',None,AZ,7)+el(357,144,9,12,AZ,E,4)+el(356,244,11,24,AZ,E,4)+p('M120 110 q14 -12 28 0 q14 12 28 0 M180 190 q14 -12 28 0 q14 12 28 0 M110 260 q14 -12 28 0 q14 12 28 0',None,'#D6F0FC',6)+p('M400 130 l14 -20 l14 20 M420 220 l14 -20 l14 20 M390 320 l14 -20 l14 20',None,'#B99F68',6))+r(80,60,390,310,None,2)+g('translate(322 210)',p('M0 0 C-34 -44 -34 -84 0 -86 C34 -84 34 -44 0 0Z',CO)+el(0,-54,12,12,CR))
cav=p('M130 390 L70 960 M420 390 L480 960',None,E,16+2*LW)+p('M130 390 L70 960 M420 390 L480 960',None,MAe,16)
lapela=lambda:p('M-11 86 L14 214 L39 86 Q14 106 -11 86Z',CR)+p('M-11 86 L-44 134 L-20 150 L14 222 L48 150 L72 134 L39 86',None)+p('M-11 86 L14 128 L39 86',None,E,LW*.8)
def orad_c(): return tronco('#5C6FA8',330)+braco((92,134),(92,226),(56,330),'#5C6FA8',P2,'longa',44,maos=False,fus=(-26,10))
def orad_f(): return braco((-66,134),(-150,184),(-214,132),'#5C6FA8',P2,'longa',44,punho=CR,ang=-152,vira=-1,fus=(22,6))+lapela()
pulpito=forma('M588 470 L856 470 L836 980 L608 980Z',MA,som('M780 460 h100 v540 h-120Z'))+p('M640 530 L804 530 L794 760 L650 760Z',None,MAe,6)+forma('M560 432 L884 432 L862 478 L582 478Z',MAc)+p('M650 432 L664 396 L800 396 L812 432Z',CR)+p('M690 408 h80 M686 420 h90',None,ARe,5)
def costas(x,y,k,cab,roupa,tipo,ergue=None,pele=P1):
    def f():
        c=''
        if ergue: e=ergue; c+=g(f'translate({e*112} -84) rotate({e*7})',r(-34,-124,68,92,CR,6)+p('M-18 -98 H18 M-18 -80 H18 M-18 -62 H6',None,ARe,6)+punho(0,-20,0,pele,1.15))+p(f'M{e*76} 140 Q{e*132} 100 {e*112} -63',None,E,46+2*LW,cap='butt')+p(f'M{e*76} 140 Q{e*132} 100 {e*112} -58',None,roupa,46,cap='butt')+p(f'M{e*113-23} -51 L{e*113+23} -51',None,CR,14,cap='butt')
        c+=r(-20,30,40,60,pele,8)+forma('M-30 74 C-80 82 -112 98 -122 150 L-132 330 L132 330 L122 150 C112 98 80 82 30 74 Q0 92 -30 74Z',roupa,som('M60 60 h90 v300 h-90 Q92 180 60 60Z'))+p('M0 100 V330',None,E,LW*.8)
        c+=el(-46,6,10,15,pele)+el(46,6,10,15,pele)
        if tipo=='coco': c+=p('M-46 -6 C-50 40 -30 54 0 54 C30 54 50 40 46 -6Z',cab)+p('M-52 -14 C-56 -84 56 -84 52 -14Z','#5A4A3C')+p('M-76 -10 Q0 14 76 -10 Q80 -24 60 -24 Q0 -6 -60 -24 Q-80 -24 -76 -10Z','#5A4A3C')+p('M-52 -30 Q0 -12 52 -30',None,E,12)
        elif tipo=='longo': c+=p('M-50 -8 C-56 -84 56 -84 50 -8 C52 50 60 90 56 128 Q0 146 -56 128 C-60 90 -52 50 -50 -8Z',cab)+p('M-22 -50 Q-34 30 -30 120 M18 -52 Q30 30 26 122',None,'#FFFFFF',4,opacity=.16)
        elif tipo=='crespo':
            q=[(-52,34),(-68,2),(-62,-36),(-40,-64),(0,-76),(40,-64),(62,-36),(68,2),(52,34),(22,54),(-22,54)]; c+=''.join(el(x,y,26,26,cab,E,2*LW) for x,y in q)+el(0,-8,58,58,cab,None)+''.join(el(x,y,26,26,cab,None) for x,y in q)
        elif tipo=='coque': c+=p('M-48 -10 C-52 -76 52 -76 48 -10 C50 40 30 58 0 58 C-30 58 -50 40 -48 -10Z',cab)+el(0,-62,32,27,cab)+p('M-34 -20 Q0 -44 34 -20 M-24 10 Q0 -8 24 10',None,'#FFFFFF',4,opacity=.2)
        else: c+=p('M-40 0 C-42 36 -24 56 0 56 C24 56 42 36 40 0Z',pele)+p('M-47 4 C-58 -84 58 -84 47 4 C46 22 40 30 34 38 L24 30 L14 42 L2 32 L-10 42 L-22 30 L-34 38 C-40 30 -46 22 -47 4Z',cab)+p('M-8 -56 Q-34 -34 -32 4 M6 -58 Q34 -34 30 2 M0 -40 Q-6 -14 0 14',None,'#2B1608',4,opacity=.35)
        return c
    return g(f'translate({x} {y}) scale({k})',esc(k,f))
D['geo-d045']=(1004,1010,cav+mapa5+pessoa(722,214,1.12,dict(pele=P2,cab='#4A2E20',e='chanel',vira=1,boca='aberta'),orad_c,orad_f)+pulpito
 +clip(r(0,0,1004,980,'#000',0,None),costas(150,786,1.12,'#5A3A26','#7A3B3B','curto')+costas(326,752,1.12,'#3A2A22','#3F6E57','coque',None,P2)+costas(502,790,1.14,'#2E2420',CO,'crespo',None,P4)+costas(678,758,1.12,'#8A5A32','#5F5170','curto')+costas(854,790,1.12,'#2A211D','#C98A2E','longo',None,P3))+r(0,962,1004,44,MA,10)+r(20,970,930,9,MAc,4,None))
# 6 presente simples: chove lá fora, e os dois ficam
random.seed(9)
def gota(x,y,t=1): return g(f'translate({x} {y}) scale({t})',p('M0 -16 C10 0 11 14 0 15 C-11 14 -10 0 0 -16Z',AZ))
jan=r(196,24,608,404,MAc,10)+r(222,50,556,352,'#B9CBD6',4)+clip(r(222,50,556,352,'#000',4,None),p('M200 340 Q360 280 520 336 Q660 290 800 340 L800 420 L200 420Z','#8FAE85')+nuvem(240,64,1.25,CZ)+nuvem(536,58,1.3,CZe)+''.join(p(f'M{x} {y} l-12 34',None,'#E8F5FB',6) for x,y in [(244+c*50+(l%2)*25+random.randint(-7,7),182+l*42+random.randint(-7,7)) for l in range(5) for c in range(11)])+p('M250 400 L420 50 L470 50 L300 400Z','#FFFFFF',None,opacity=.18))+r(222,50,556,352,None,4)+r(488,50,24,352,MAc)+r(176,414,648,30,MA,8)
cort=lambda v:g(f'translate({500-v*318} 0) scale({v} 1)',p('M-70 14 L74 14 C70 160 44 300 -8 444 L-70 444Z','#F2B84B')+p('M-30 20 C-28 160 -36 300 -44 440 M10 20 C6 150 -4 290 -26 440 M44 20 C40 130 24 240 4 360',None,AMe,5))
sofa=r(110,430,780,360,CO,60)+p('M500 440 V640')+r(130,446,340,14,'#FFB0A0',7,None)+r(40,560,150,330,'#FF8570',56)+r(810,560,150,330,'#FF8570',56)+r(90,880,46,50,MAe,8)+r(864,880,46,50,MAe,8)
assento=r(150,740,700,150,'#FF8570',26)+p('M150 846 H850')
def ela_c(): return tronco(AZe,330)+braco((-66,136),(-108,232),(-92,320),AZe,P1,'longa',44,maos=False)
def ele_c(): return tronco(VE,330)+braco((92,136),(106,222),(80,320),VE,P3,'longa',44,maos=False,fus=(-26,10))
manta='M170 690 C240 640 330 650 400 672 C460 640 540 640 600 672 C680 650 770 640 830 690 C856 760 850 850 838 902 C780 922 720 900 660 918 C600 930 560 906 500 920 C440 930 400 904 340 918 C270 928 220 908 162 902 C150 850 146 760 170 690Z'
xad=''.join(p(f'M{x} 620 q-16 150 0 320',None,'#FFFFFF',14,opacity=.45) for x in range(200,860,82))+''.join(p(f'M130 {y} q360 -40 740 0',None,AMe,12,opacity=.75) for y in range(730,930,58))
def milho(x,y,a):
    q=[(x+15*math.cos(math.radians(a+v)),y+13*math.sin(math.radians(a+v)),R) for v,R in ((0,14),(95,12),(180,14),(265,11))]
    return ''.join(el(u,v,R,R,CR,E,2*LW) for u,v,R in q)+''.join(el(u,v,R,R,CR,None) for u,v,R in q)+el(x,y,12,12,CR,None)+p(f'M{x-5} {y+3} q5 6 11 -1',None,AMe,LW*.9)
balde=forma('M446 560 L554 560 L540 700 L460 700Z',CR,''.join(p(f'M{x} 556 L{500+(x-500)*.74} 704',None,VM,15,cap='butt') for x in (462,500,538)))+''.join(milho(x,y,a) for x,y,a in [(462,552,10),(500,546,80),(540,552,150),(478,526,200),(520,524,40),(500,502,300)])
def guarda_chuva(): return p('M0 -170 V-150',None,E,12)+forma('M0 -156 C22 -100 34 -40 30 40 L0 56 L-30 40 C-34 -40 -22 -100 0 -156Z',AZe,som('M6 -160 h40 v240 h-40Z'))+p('M0 -150 C-6 -60 -8 0 0 52',None,E,LW*.8)+p('M-32 6 Q0 20 32 6',None,E,14)+p('M-32 6 Q0 20 32 6',None,AM,6)+p('M0 58 V130 Q0 156 24 152 Q40 148 38 130',None,E,18)+p('M0 58 V130 Q0 156 24 152 Q40 148 38 130',None,MA,9)
bota=lambda x,y,v:g(f'translate({x} {y}) scale({v} 1)',forma('M-26 -84 L22 -84 L24 -30 Q58 -26 62 0 L-28 0Z',AM,som('M4 -90 h24 v60 h-24Z'))+r(-32,-4,98,12,AMe,5)+p('M-26 -66 h48',None,AMe,8))
tap=el(500,934,480,42,'#8FC6E0')+el(500,932,430,28,None,CR,6)
D['ing-d063']=(1000,990,jan+cort(1)+cort(-1)+sofa+tap+assento
 +pessoa(300,470,1.12,dict(pele=P1,cab='#7A3E2B',e='chanel',vira=-1,boca='sorri'),ela_c)+pessoa(700,462,1.12,dict(pele=P3,cab='#2A211D',e='cacheado',vira=1,boca='aberta'),ele_c)
 +forma(manta,AM,xad)
 +g('translate(300 470) scale(1.12)',esc(1.12,lambda:braco((92,138),(70,230),(118,216),AZe,P1,'longa',44,fus=(-20,10),ang=-16)))
 +g('translate(700 462) scale(1.12)',esc(1.12,lambda:braco((-66,138),(-52,236),(-96,216),VE,P3,'longa',44,fus=(22,10),ang=-160,vira=-1)))
 +g('translate(-85 118) scale(1.17)',esc(1.17,lambda:balde))
 +g('translate(930 792) rotate(10) scale(1 -1)',guarda_chuva())+bota(96,962,1)+bota(182,972,1))
# 7 simple past: ontem a pizza acabou
cel=lambda c,l:(64+c*81,150+l*80)
cal=r(50,54,430,360,ARe,18)+r(38,40,430,360,CR,18)+p('M38 118 V58 Q38 40 56 40 H450 Q468 40 468 58 V118Z',CO)+r(60,54,386,9,'#FFA795',4,None)+''.join(r(x,18,20,48,CZc,10) for x in (124,362))+''.join(r(*cel(c,l),58,56,'#EFE4C8',10,None) for c in range(5) for l in range(3) if (c,l) not in((2,1),(3,1)) and not(l==0 and c in(2,3)) and not(l==2 and c>3))+r(*cel(3,1),58,56,AZc,10)+r(*cel(2,1),58,56,CO,10)
cal+=p('M242 256 l12 14 l23 -30',None,CR,10)+seta('M338 222 Q318 136 262 180',AM,20,(252,194,126,34))
cadeira=r(500,360,390,420,MA,40)+r(536,396,318,400,MAc,24)
def ment_c(): return tronco(AZ,300,larg=14,extra=p('M-120 230 Q12 262 150 230 V310 H-120Z','#2B1608',None,opacity=.0))
def ment_f(): return braco((-78,136),(-134,236),(-36,250),AZ,P2,'curta',48,ang=5,vira=1)+braco((104,136),(158,234),(74,222),AZ,P2,'curta',48,fus=(-28,10),ang=184,vira=-1)
tampo=forma('M60 690 L940 690 L996 880 L4 880Z',MAc,p('M0 850 H1000 V900 H0Z','#2B1608',None,opacity=.08))+r(4,880,992,44,MA,8)
caixa=forma('M96 520 L500 520 L540 700 L56 700Z','#E2B57A',p('M126 546 L470 546 L498 676 L98 676Z','#D29F60',None)+p('M238 572 Q298 548 358 572 L298 660Z','#BD8546',None)+p('M238 572 Q298 548 358 572',None,'#A8713A',12)+''.join(el(x,y,9,8,'#D29F60',None) for x,y in ((280,594),(318,596),(299,622))))+forma('M56 700 L540 700 L580 838 L16 838Z','#EFC78F',p('M84 716 L512 716 L542 820 L54 820Z','#E2B57A',None)+el(300,770,150,34,'#C98A4B',None,opacity=.45))+r(16,838,564,24,'#C98F52',4)
def borda(x,y,a,k=1): return g(f'translate({x} {y}) rotate({a}) scale({k})',p('M-74 14 Q0 -48 74 10 L70 36 q-10 -13 -21 0 q-10 -17 -23 -3 q-11 -16 -25 -1 q-12 -15 -25 1 q-11 -15 -24 2 q-10 -11 -21 3Z',AM)+el(-26,8,9,7,CO,None)+el(30,6,8,6,CO,None)+p('M-74 12 Q0 -50 74 8',None,E,22+2*LW)+p('M-74 12 Q0 -50 74 8',None,'#D98E3F',22)+p('M-60 -2 Q0 -42 56 -4',None,'#F0B66A',6))
migas=''.join(el(x,y,a,a*.7,'#C98A4B',E,LW*.7) for x,y,a in [(120,742,8),(250,808,7),(330,736,8),(440,806,9),(500,752,6),(176,800,6)])
copo=forma('M812 640 L920 640 L904 826 L828 826Z','#E3F3FA',p('M800 790 H940 V840 H800Z',AZ,None),fill_opacity=1)+el(866,640,54,13,'#F4FBFE')+p('M850 806 L884 560 L920 536',None,E,14+2*LW)+p('M850 806 L884 560 L920 536',None,CO,14)+p('M830 670 L842 800',None,'#FFFFFF',9)
D['ing-d067']=(1000,930,cal+cadeira+pessoa(676,300,1.42,dict(pele=P2,cab='#4A2E20',e='curto',vira=1,boca='sorri',olho='fechados'),ment_c,ment_f)+tampo+caixa+borda(210,770,-8)+borda(392,780,14)+migas+copo)
# 8 democracia racial: o cartaz bonito cola por cima da parede rachada
random.seed(11)
MURO='M30 120 L110 120 L110 54 L330 54 L330 24 L640 24 L640 60 L860 60 L860 130 L970 130 L970 330 L1010 330 L1010 640 L980 640 L980 980 L70 980 L70 800 L20 800 L20 420 L30 420Z'
def muro():
    c=r(0,0,1060,1000,'#A9A59F',0,None); 
    for l in range(16):
        for k in range(-1,8):
            x=k*150+(75 if l%2 else 0); c+=r(x,l*66,150,66,random.choice(['#A9A59F','#B8B4AE','#9C9791','#A9A59F']),0,'#6F6A63',5)
    return clip(p(MURO,'#000',None),c)+p(MURO)
racha=lambda d,w:p(d,None,'#3A332D',w)
fend=clip(p(MURO,'#000',None),p('M560 60 L600 120 L588 168 L650 214 L640 280 L712 330 L704 420 L748 470 L728 392 L770 340 L700 290 L716 226 L648 184 L660 128 L604 52Z','#3A332D')+racha('M716 226 L790 190 L800 130 M704 420 L690 500 M838 320 L884 262 L872 208',10)+p('M764 330 L806 336 L838 310 L880 316 L842 332 L812 360 L764 352Z','#3A332D')+racha('M60 640 L36 700 L80 760 L58 850 M58 850 L110 900 M130 120 L90 190 L120 250',10))
def amigo(x,y,k,cab,cor,v,ex=''): return pessoa(x,y,k,dict(cab,vira=v),lambda:tronco(cor,420,extra=ex,mangas=True))
Ax,Ay,Bx,By,Cx,Cy=480,90,690,330,690,90
t=((Cx-Ax)*(Bx-Ax)+(Cy-Ay)*(By-Ay))/((Bx-Ax)**2+(By-Ay)**2); Rx,Ry=2*(Ax+t*(Bx-Ax))-Cx,2*(Ay+t*(By-Ay))-Cy
folha=f'M60 90 L{Ax} {Ay} L{Bx} {By} L690 800 L60 800Z'
gente=amigo(150,440,.92,dict(pele=P4,cab='#2A211D',e='crespo',boca='aberta'),AM,-1)+amigo(300,452,.92,dict(pele=P1,cab='#A8482B',e='chanel',boca='sorri'),VE,-1)+amigo(450,430,.92,dict(pele=P2,cab='#2E2420',e='cacheado',boca='aberta'),CO,1)+amigo(602,452,.92,dict(pele=P3,cab='#2A211D',e='raspado',boca='sorri'),AZe,1,''.join(p(f'M-130 {y} H140',None,CR,12) for y in (170,214,258,302,346)))
fita=lambda x,y,a:g(f'translate({x} {y}) rotate({a})',r(-52,-19,104,38,'#F3E3A8',0,E,LW,opacity=.95))
cartaz=p(folha.replace('L690 800 L60 800','L702 812 L72 812').replace('M60 90','M72 102'),'#2B1608',None,opacity=.22)+p(folha,'#CFEAF7')+clip(p(folha,'#000',None),''.join(p(f'M250 210 L{250+700*math.cos(a)} {210+700*math.sin(a)} L{250+700*math.cos(a+.13)} {210+700*math.sin(a+.13)}Z','#FFF3C4',None,opacity=.8) for a in [i*math.pi/12 for i in range(24)])+el(250,210,66,66,AM)+gente)+p(folha)
aba=forma(f'M{Ax} {Ay} L{Bx} {By} L{Rx:.0f} {Ry:.0f}Z','#F8F0DC',som(f'M{Ax} {Ay} L{Bx} {By} L{(Ax+Bx+Rx)/3:.0f} {(Ay+By+Ry)/3:.0f}Z',.14))
def ela8_c(): return forma('M-66 330 L-52 640 L2 640 L14 400 L28 640 L84 640 L92 330Z','#4E78A8',som('M58 330 L94 330 L94 640 L66 640Z'))+forma('M-64 634 Q-60 618 -36 618 L6 618 L6 656 L-72 656 Q-74 644 -64 634Z',CR)+forma('M24 618 L68 618 Q92 620 98 638 Q102 650 98 656 L24 656Z',CR)+tronco('#6E4A8C',350)
def ela8_f(): return braco((-62,138),(-102,228),(-86,312),'#6E4A8C',P3,'curta',48,ang=82,vira=1,fus=(24,16))+braco((92,136),(196,58),(128,-46),'#6E4A8C',P3,'curta',48,maos='aponta',fus=(-28,8),ang=-146,vira=-1,kmao=1.1)
D['fs-d048']=(1050,1012,muro()+fend+cartaz+aba+fita(74,104,-42)+fita(76,790,42)+fita(676,788,-42)+r(6,968,1040,40,CZc,8)+pessoa(836,478,.77,dict(pele=P3,cab='#2A211D',e='longo',vira=1,boca='surpresa',blush=False),ela8_c,ela8_f))
if __name__=='__main__':
    for n,(w,h,c) in D.items(): caixa_svg(n,w,h,c)
    print(len(D))
