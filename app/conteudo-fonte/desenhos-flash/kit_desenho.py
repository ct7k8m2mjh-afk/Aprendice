# Peças para desenhar as cenas dos flashcards por código (SVG), no estilo aprovado:
# contorno escuro fino, cor chapada com uma sombra só, gente com proporção natural.
import math
E='#2B2722';CR='#FCF6E6';CO='#FF7058';COe='#E0523C';AZ='#62BAEB';AZe='#3E8FC4';AZc='#CBE8F6';AM='#FFD24F';AMe='#E9B22F';MA='#B97F48';MAe='#94602F';MAc='#D9AE78'
CZ='#A9A59F';CZe='#85807A';CZc='#D3D0CA';VE='#5BAA50';VEe='#3F8A3B';VEc='#A9CB6B';AR='#EBD9B4';ARe='#D6BF92';VM='#D93A36';NV='#40659C';NVe='#34537F'
P1='#F6C9A4';P2='#E0A575';P3='#A9693F';P4='#74462B'          # peles
SP={P1:'#E8AF86',P2:'#C98A5A',P3:'#8E5330',P4:'#5C3520'}      # sombra de cada pele
LW=5.0; _n=[0]
def at(k): return ' '.join(f'{a.replace("_","-")}="{b}"' for a,b in k.items() if b is not None)
def p(d,f=None,s=E,w=None,**k):
    return f'<path d="{d}" fill="{f or "none"}" '+(f'stroke="{s}" stroke-width="{LW if w is None else w:.2f}" stroke-linecap="{k.pop("cap","round")}" stroke-linejoin="round" ' if s else '')+at(k)+'/>'
def r(x,y,a,b,f=None,q=0,s=E,w=None,**k): return f'<rect x="{x}" y="{y}" width="{a}" height="{b}" rx="{q}" fill="{f or "none"}" '+(f'stroke="{s}" stroke-width="{LW if w is None else w:.2f}" stroke-linejoin="round" ' if s else '')+at(k)+'/>'
def el(x,y,a,b=None,f=None,s=E,w=None,**k): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{a if b is None else b}" fill="{f or "none"}" '+(f'stroke="{s}" stroke-width="{LW if w is None else w:.2f}" ' if s else '')+at(k)+'/>'
def g(t,*c): return f'<g transform="{t}">{"".join(c)}</g>'
def clip(forma,*c):
    _n[0]+=1; return f'<clipPath id="c{_n[0]}">{forma}</clipPath><g clip-path="url(#c{_n[0]})">{"".join(c)}</g>'
def esc(k,f):
    """desenha f() com o traço compensado para a escala k"""
    global LW; v=LW; LW=v/k; c=f(); LW=v; return c
def forma(d,f,sombra=None,**k):
    """forma com cor, sombra recortada dentro dela e contorno por cima"""
    return p(d,f,None)+(clip(p(d,'#000',None),sombra) if sombra else '')+p(d,None,**k)
def esc_(c,o=.13): return dict(f='#2B1608',s=None,opacity=o)
def som(d,o=.13): return p(d,'#2B1608',None,opacity=o)
def uniao(partes,cor,sombra=None):
    """braço, palma e dedos viram uma silhueta só: primeiro todo o contorno, depois toda a cor"""
    o=''.join(p(d,None,E,w+2*LW) for d,w in partes); c=''.join(p(d,None,cor,w) for d,w in partes)
    return o+c
def seta(d,cor,w,ponta):
    x,y,a,t=ponta; c,s=math.cos(math.radians(a)),math.sin(math.radians(a))
    q=[(t,0),(-t*.55,-t*.85),(-t*.55,t*.85)]; q=[(x+u*c-v*s,y+u*s+v*c) for u,v in q]; tri='M'+' L'.join(f'{u:.1f} {v:.1f}' for u,v in q)+'Z'
    return p(d,None,E,w+2*LW)+p(tri,cor,E,2*LW)+p(d,None,cor,w)+p(tri,cor,None)
# ---------- cabeça de três quartos, virada para a esquerda (vira=-1 espelha) ----------
ROSTO='M-43 -22 C-47 4 -45 30 -30 48 C-18 62 6 60 22 47 C38 34 45 12 44 -12 C42 -48 22 -64 0 -64 C-28 -64 -42 -48 -43 -22Z'
BOCAS={
 'sorri':lambda c:p('M-27 27 Q-12 41 6 28')+p('M8 24 q3 4 1 8'),
 'aberta':lambda c:clip(p('M-29 23 Q-10 27 8 22 Q6 46 -11 46 Q-26 45 -29 23Z','#000',None),p('M-29 23 Q-10 27 8 22 Q6 46 -11 46 Q-26 45 -29 23Z','#7E2A28',None),el(-9,46,13,9,'#F08A78',None),p('M-29 22 Q-10 27 8 21 L8 27 Q-10 32 -29 28Z','#FFF9EC',None))+p('M-29 23 Q-10 27 8 22 Q6 46 -11 46 Q-26 45 -29 23Z'),
 'séria':lambda c:p('M-22 33 Q-10 31 2 33'),
 'surpresa':lambda c:el(-11,34,7,9,'#7E2A28'),
 'fala':lambda c:p('M-24 28 Q-10 24 4 28 Q2 42 -10 42 Q-22 41 -24 28Z','#7E2A28')}
def olhos(t,cor=E):
    if t=='fechados': return p('M-33 0 Q-25 8 -17 0')+p('M0 0 Q9 8 18 0')
    if t=='baixo': return p('M-32 -3 Q-25 3 -18 -2')+p('M1 -2 Q9 3 17 -3')+el(-26,2,3.6,4,cor,None)+el(8,2,3.6,4,cor,None)
    return el(-25,-1,4.6,6.6,cor,None)+el(8,-1,4.6,6.6,cor,None)
def cabelo(e,c,b=None):
    b=b or '#FFFFFF'
    luz=lambda d:p(d,None,b,LW*1.1,opacity=.22)
    if e=='curto': return '',p('M-45 -14 C-56 -52 -34 -84 6 -82 C16 -92 24 -90 20 -82 C48 -78 60 -46 49 2 L42 -4 C44 -20 40 -28 33 -36 C28 -34 24 -30 22 -26 C18 -32 14 -36 10 -38 C4 -32 -6 -28 -16 -27 C-15 -31 -15 -35 -16 -38 C-26 -32 -38 -28 -45 -14Z',c)+luz('M-30 -58 Q-14 -72 8 -70')
    if e=='chanel': return p('M-34 -58 C-62 -30 -60 28 -54 54 C-46 66 -30 60 -26 50 L28 50 C36 64 58 62 62 48 C68 0 62 -82 4 -82 C-14 -82 -26 -72 -34 -58Z',c),p('M-45 -10 C-52 -52 -30 -82 6 -82 C46 -82 62 -46 60 4 C60 28 64 44 58 54 C46 60 38 46 40 22 C42 -8 32 -32 12 -48 C-2 -30 -26 -24 -45 -10Z',c)+luz('M-26 -58 Q-6 -74 18 -68')
    if e=='longo': return p('M-34 -58 C-64 -20 -62 40 -66 92 C-50 108 -20 104 -10 100 L40 104 C60 106 74 98 72 88 C64 40 70 -82 4 -82 C-14 -82 -26 -72 -34 -58Z',c),p('M-45 -6 C-52 -52 -30 -82 6 -82 C46 -82 62 -46 60 4 C62 40 66 70 72 90 C56 96 44 60 42 20 C42 -8 30 -34 10 -50 C-4 -34 -32 -30 -45 -6Z',c)+luz('M-26 -58 Q-6 -74 18 -68')
    if e=='crespo':
        pts=[(-50,6),(-66,-18),(-66,-48),(-48,-76),(-22,-94),(8,-98),(38,-88),(60,-64),(70,-34),(66,-4),(54,18)]
        d='M-44 14 '; q=(-44,14)
        for x,y in pts: mx,my=(q[0]+x)/2,(q[1]+y)/2; d+=f'Q{mx*1.34:.0f} {(my+30)*1.3-30:.0f} {x} {y} '; q=(x,y)
        return p(d+'L30 20Z',c),p('M-45 -8 C-46 -26 -38 -40 -26 -42 C-22 -52 -8 -54 -2 -48 C8 -54 20 -50 24 -42 C36 -40 42 -26 42 -8 L52 0 C60 -40 40 -76 2 -78 C-34 -76 -58 -44 -45 -8Z',c,None)+p('M-45 -8 C-46 -26 -38 -40 -26 -42 C-22 -52 -8 -54 -2 -48 C8 -54 20 -50 24 -42 C36 -40 42 -26 43 -8')
    if e=='coque': return el(26,-88,26,24,c)+p('M22 -100 Q34 -96 38 -84'),p('M-45 -12 C-54 -52 -30 -80 6 -80 C46 -80 58 -44 50 4 L42 -2 C42 -24 32 -44 14 -52 C-6 -40 -30 -36 -45 -12Z',c)+luz('M-28 -56 Q-8 -72 16 -66')
    if e=='raspado': return '',p('M-44 -18 C-48 -54 -28 -72 4 -72 C38 -72 52 -44 47 -2 L42 -6 C42 -26 36 -38 26 -44 C6 -46 -20 -46 -34 -40 C-40 -34 -42 -28 -44 -18Z',c)
    if e=='cacheado':
        d='M-46 -6 C-60 -10 -60 -30 -50 -34 C-60 -50 -44 -66 -34 -62 C-34 -80 -10 -86 0 -76 C10 -90 36 -82 36 -68 C52 -70 62 -50 54 -40 C68 -30 62 -6 50 0 L42 -4 C44 -14 42 -24 34 -28 C24 -24 20 -30 18 -36 C8 -28 -4 -30 -8 -36 C-16 -28 -28 -30 -32 -34 C-40 -28 -44 -18 -46 -6Z'
        return '',p(d,c)+luz('M-26 -56 q8 -10 18 -6')+luz('M14 -62 q10 -2 14 8')
def cabeca(pele,cab,e,vira=1,boca='sorri',olho='normal',barba=None,bigode=False,extra='',blush=True):
    """devolve (atrás, frente): o cabelo de trás vai antes do corpo"""
    t,f=cabelo(e,cab); S=SP[pele]
    orelha=el(45,4,11,15,pele)+p('M42 -2 q8 2 5 12',None,E,LW*.8)
    pesc=forma('M-6 40 L-6 92 Q12 104 34 92 L34 30Z',pele,som('M-20 34 Q6 74 40 48 L40 20 L-20 20Z',.2))
    ro=p(ROSTO,pele,None)+(el(-34,20,8,6,CO,None,opacity=.35)+el(22,20,9,6,CO,None,opacity=.35) if blush else '')
    bb=''
    if barba: bb=p('M-44 6 C-42 30 -40 52 -14 62 C14 64 40 44 46 6 C40 12 36 18 30 20 C14 14 6 18 -8 18 C-22 16 -34 18 -44 6Z',barba,None)+p('M-44 6 C-42 30 -40 52 -14 62 C14 64 40 44 46 6')+p('M-22 31 Q-10 37 2 30',None,'#F6D9C6',LW)
    bg=p('M-10 19 C-18 17 -30 20 -34 28 C-22 30 -14 28 -10 25 C-4 28 6 30 14 26 C8 18 -2 17 -10 19Z',cab,E,LW*.6) if bigode else ''
    fr=orelha+ro+bb+p(ROSTO)+f+olhos(olho)+p('M-35 -17 Q-26 -23 -18 -18',None,cab if cab!='#E9B23B' else '#8A6516',LW*1.05)+p('M0 -18 Q9 -24 19 -17',None,cab if cab!='#E9B23B' else '#8A6516',LW*1.05)+p('M-15 1 Q-24 14 -13 15')+('' if barba else BOCAS[boca](pele))+bg+extra
    T='' if vira==1 else 'translate(28 0) scale(-1 1)'
    return (g(T,t),g(T,pesc),g(T,fr))
# ---------- mãos (soltas, no fim de um braço) ----------
def dedos(x,y,rot,pele,n=4,k=1.0,w=13,c=34):
    """dedos dobrados segurando a borda de um objeto"""
    return g(f'translate({x} {y}) rotate({rot}) scale({k})',''.join(r(-c/2,(-n/2+i)*w,c,w+1,pele,w/2) for i in range(n)))
def palma(x,y,rot,pele,k=1.0,vira=1,manga=''):
    """mão aberta, de frente, dedos para cima"""
    return g(f'translate({x} {y}) rotate({rot}) scale({vira*k} {k})',uniao([('M0 60 L0 6',30),('M0 4 L0 -8',46),('M-16 -10 L-21 -44',13),('M-5 -14 L-6 -54',13),('M8 -13 L10 -51',13),('M19 -8 L25 -38',12),('M-18 10 L-38 -10',13)],pele)+p('M-12 8 Q2 0 14 8',None,SP[pele],LW*.9))
def caixa_svg(nome,W,H,c,m=14): open(f'svg/{nome}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W+2*m} {H+2*m}" width="{W+2*m}" height="{H+2*m}"><g transform="translate({m} {m})">{c}</g></svg>')
# ---------- corpo ----------
def lp(a,b,t): return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def f2(*q): return ' '.join(f'{a:.1f} {b:.1f}' for a,b in q)
def tronco(cor,h=300,gola='redonda',a=0,extra='',larg=0,mangas=False):
    L=larg; d=f'M-11 86 C-36 92 -{74+L} 92 -{88+L} 122 L-{80+L-a} {h} L{104+L-a} {h} L{112+L} 122 C{98+L} 92 62 92 39 86 Q14 106 -11 86Z'
    s=som(f'M118 112 Q{84+L} 170 {82+L} {h} L160 {h} L160 112Z',.12)
    return forma(d,cor,s+extra+(p(f'M-60 176 Q-64 260 -60 {h+20} M84 176 Q88 260 84 {h+20}') if mangas else ''))
def mao(x,y,ang,pele,k=1.0,vira=1):
    """mão relaxada na direção ang (graus)"""
    return g(f'translate({x:.1f} {y:.1f}) rotate({ang:.1f}) scale({k} {vira*k})',uniao([('M-10 0 L12 0',30),('M20 -11 L42 -9',11),('M22 -3 L48 0',11),('M22 6 L45 9',11),('M20 13 L38 16',10),('M4 -12 L22 -24',11)],pele)+p('M24 -6 L38 -5 M25 2 L40 4 M24 10 L36 12',None,SP[pele],LW*.7))
def braco(o,c,m,cor,pele,manga='curta',w=44,maos=True,ang=None,vira=1,fus=(26,10),punho=None,kmao=1.0):
    """ombro, cotovelo e pulso; a manga comprida termina reta, e a mão emenda no pulso sem linha no meio"""
    a,b=lp(c,o,.3),lp(c,m,.3); cam=f'M{f2(o)} L{f2(a)} Q{f2(c,b)} L{f2(m)}'
    fa=math.degrees(math.atan2(m[1]-c[1],m[0]-c[0])); an=fa if ang is None else ang; dx,dy=math.cos(math.radians(fa)),math.sin(math.radians(fa))
    ah=lambda q:(m[0]+dx*q,m[1]+dy*q)
    M='' if not maos else (aponta(*ah(12),an,pele,kmao,vira) if maos=='aponta' else mao(*ah(12),an,pele,kmao,vira))
    if manga=='longa':
        W=w-4; f=ah(LW); cf=''
        if punho: cf=p(f'M{f2(m)} L{f2(ah(14+LW))}',None,E,W+2*LW-2,cap='butt')+p(f'M{f2(m)} L{f2(ah(14))}',None,punho,W-2,cap='butt')
        ini=p(f'M{f2(o)} L{f2((o[0]+.1,o[1]))}',None,E,W+2*LW)
        s=M+cf+ini+p(f'{cam} L{f2(f)}',None,E,W+2*LW,cap='butt')+p(cam,None,cor,W,cap='butt')+p(f'M{f2(o)} L{f2(lp(o,c,.2))}',None,cor,W)
    else:
        e=lp(o,c,.66); n=(-(c[1]-o[1]),c[0]-o[0]); t=math.hypot(*n); n=(n[0]/t,n[1]/t); W=w*.64
        q=[(o[0]+n[0]*w*.52,o[1]+n[1]*w*.52),(e[0]+n[0]*w*.55,e[1]+n[1]*w*.55),(e[0]-n[0]*w*.55,e[1]-n[1]*w*.55),(o[0]-n[0]*w*.52,o[1]-n[1]*w*.52)]
        emenda=p(f'M{f2(ah(-16))} L{f2(ah(4))}',None,pele,W-1) if maos else ''
        s=uniao([(cam,W)],pele)+M+emenda+p('M'+' L'.join(f2(z) for z in q)+'Z',cor)
    return s+p(f'M{f2(o)} L{f2((o[0]+fus[0],o[1]+fus[1]))}',None,cor,w-6)
def bola(x,y,R,cor,luz=True,sinal=None,k=.5):
    s=el(x,y,R,R,cor,None)+clip(el(x,y,R,R,'#000',None),p(f'M{x-2*R} {y-2*R} h{4*R} v{4*R} h{-4*R}Z M{x-R*1.24} {y-R*.16} a{R*1.06} {R*1.06} 0 1 0 {R*2.12} 0 a{R*1.06} {R*1.06} 0 1 0 {-R*2.12} 0Z','#2B1608',None,opacity=.18,fill_rule='evenodd'))+(g(f'rotate(-38 {x} {y})',el(x,y-R*.66,R*.3,R*.13,'#FFFFFF',None,opacity=.6)) if luz else '')+el(x,y,R,R)
    t=R*k; w=R*.2
    if sinal:
        L=[(x-t,y,x+t,y)]+([(x,y-t,x,y+t)] if sinal=='+' else [])
        if sinal=='0': s+=el(x,y,t*.62,t*.9,None,E,w+2*LW)+el(x,y,t*.62,t*.9,None,CR,w)
        else: s+=''.join(p(f'M{a} {b} L{c} {d}',None,E,w+2*LW) for a,b,c,d in L)+''.join(p(f'M{a} {b} L{c} {d}',None,CR,w) for a,b,c,d in L)
    return s
def pessoa(x,y,k,cab,corpo,frente=''):
    """cab: argumentos da cabeça; corpo e frente: funções que desenham atrás e à frente do pescoço"""
    def f():
        t,ps,fr=cabeca(**cab); return g('translate(0 14)',t)+ps+corpo()+g('translate(0 14)',fr)+(frente() if frente else '')
    return g(f'translate({x} {y}) scale({k})',esc(k,f))

def aponta(x,y,ang,pele,k=1.0,vira=1):
    """mão fechada com o indicador esticado na direção ang"""
    return g(f'translate({x} {y}) rotate({ang}) scale({k} {vira*k})',uniao([('M-12 0 L10 0',30),('M12 -10 L54 -12',12),('M14 2 L26 3',13),('M12 11 L22 12',12),('M2 -12 L20 -20',11)],pele)+p('M22 -2 L30 -2 M20 8 L28 8',None,SP[pele],LW*.8))
def punho(x,y,rot,pele,k=1.0):
    """punho fechado, visto de trás, segurando algo para cima"""
    return g(f'translate({x} {y}) rotate({rot}) scale({k})',uniao([('M0 40 L0 6',28),('M-9 -4 L9 -4',34)],pele)+p('M-13 -20 V-6 M-3 -21 V-6 M8 -20 V-6',None,SP[pele],LW*.8))
OCULOS=lambda:el(-25,0,14,13,None,E,LW*.8)+el(9,0,15,13,None,E,LW*.8)+p('M-11 -2 Q-8 -5 -6 -2 M24 -3 L42 -6',None,E,LW*.8)
