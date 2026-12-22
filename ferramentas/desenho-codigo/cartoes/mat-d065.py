"""mat-d065 Desvio padrao: dois alvos iguais. Em cima, 4 dardos juntos no centro; embaixo, 4 dardos espalhados.
A cena e montada em 3D (x direita, y para baixo, z para quem olha) e projetada; a caneta do kit desenha por cima."""
from kit import *
W,H=239,420
def uni(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
TETA,FI=math.radians(29),math.radians(-24)                 # quanto o alvo vira e para que lado
N=np.array([math.sin(TETA)*math.cos(FI),math.sin(TETA)*math.sin(FI),math.cos(TETA)])
U=uni(np.cross([0,1,0],N)); V=np.cross(N,U)                 # eixos na face do alvo: U direita, V baixo
SOMB=.18*U+.42*V                                          # para onde a sombra cai na face, por px de altura
CAM=1500.
def proj(p,c): p=np.asarray(p,float); k=CAM/(CAM-p[2]); return (c[0]+p[0]*k,c[1]+p[1]*k)
def face(a,b,h=0): return a*U+b*V+h*N                       # ponto do alvo: a,b na face, h para fora
def roda(r,c,h=0,de=0,ate=360): t=np.radians(np.linspace(de,ate,200)); return Curva([proj(face(r*math.cos(x),r*math.sin(x),h),c) for x in t],ate-de>=360)
def casco(ps):
    ps=sorted(map(tuple,ps)); 
    def m(q):
        o=[]
        for p in q:
            while len(o)>1 and (o[-1][0]-o[-2][0])*(p[1]-o[-2][1])-(o[-1][1]-o[-2][1])*(p[0]-o[-2][0])<=0: o.pop()
            o.append(p)
        return o[:-1]
    return Curva(np.array(m(ps)+m(ps[::-1])),True)
R,ARO,ESPESSO,FUNDO=93,86.5,27,-5
def veu(c,op=.2,ev=False): return f'<path fill="{P.tinta2}" opacity="{op}"'+(' fill-rule="evenodd"' if ev else '')+f' d="{"".join(_dd(k) for k in c)}"/>'
def _dd(k): import kit; return kit._d(k)
def alvo(c,sem):
    o=[]; fr=roda(R,c); tr=roda(R,c,-ESPESSO); r=np.random.RandomState(sem)
    # lateral de cortica: fibras curtas no sentido da espessura, escura embaixo
    fib=[]
    for t in np.arange(92,262,3.1):
        t+=r.uniform(-1,1); x,y=R*math.cos(math.radians(t)),R*math.sin(math.radians(t)); h0=-r.uniform(3,13); h1=h0-r.uniform(5,12)
        fib.append(traco([proj(face(x,y,h0),c),proj(face(x,y,h1),c)],1,P.veio,(.7,.3),op=.75))
    s1=roda(R,c,0,60,192); s2=roda(R,c,-ESPESSO-6,60,134).volta()
    lado=Curva(np.vstack([s1.p,s2.p]),True,[len(s1.p)-1,len(s1.p)])
    o.append(forma(casco(list(fr.p)+list(tr.p)),P.papelao,sombra=[lado],dentro=fib,esp=1.75))
    # aro de madeira e face um pouco mais funda
    b=roda(ARO,c); veios=[traco(roda(rr,c,0,x,y),.9,P.ouro,(.3,.2),op=.8) for rr,x,y in ((90.6,150,196),(88.6,186,222),(90.4,238,276),(89,300,336),(90.8,352,398),(89.2,60,92),(90.6,100,124))]
    o.append(forma(fr,P.madeira_clara,sombra=0,esp=1.5,dentro=veios))
    o.append(forma(b,P.ouro,sombra=0,esp=0))
    m=[forma(roda(ARO,c,FUNDO),P.claro,sombra=0,esp=0)]
    for r_,cor in ((69,P.ceu),(51.5,P.claro),(34,P.ceu),(17,P.amarelo)): m.append(forma(roda(r_,c,FUNDO),cor,sombra=0,esp=1.25))
    g=[Curva([proj(face(ARO*math.cos(x),ARO*math.sin(x),0)+(SOMB*9 if k else 0),c) for x in np.linspace(0,2*math.pi,200)],True) for k in (0,1)]
    m.append(veu(g,.26,True)); o.append(recorta(b,*m)); o.append(contorno(b,1.3))
    return o
# ------------------------------------------------------------------ dardo
PERFIL=[(19,1.6),(22,3),(28,4.2),(42,4.5),(54,4.1),(60,2.9)]
SOMBRA=[(0,.8),(5,1.4),(10,1.7),(14,1.6),(16,.8)]
TAM=.88
CLARA,ESCURA,NERVURA=P.coral,'#D25A45','#A93F2F'
ALETA=[(72,0,1),(82,8.6),(90,14),(98,16.4),(110,16.8),(119,15.8),(122,11.5),(120.5,5.5),(116,0,1)]
class Dardo:
    def __init__(s,c,a,b,ang,k,giro=0):
        """Ponta em (a,b) da face; o corpo aponta para o angulo ang na tela (0 = direita, 90 = baixo) e aparece com k do tamanho."""
        g=math.radians(ang)
        s.c=c; s.ax=np.array([k*math.cos(g),k*math.sin(g),math.sqrt(1-k*k)]); s.T=face(a,b,FUNDO); s.e1=uni(np.cross([0,1,0],s.ax)); s.e2=np.cross(s.ax,s.e1)
        d=np.array(s.Q(100))-np.array(s.Q(0)); d/=np.hypot(*d); s.n2=np.array([-d[1],d[0]])*(1 if d[0]>0 else 1)
        if s.n2[1]<0: s.n2=-s.n2                                                                # n2 aponta para baixo (lado da sombra)
        # quatro abas em cruz, viradas a 45 graus de quem olha: duas na frente, duas atras. Abas opostas levam o mesmo
        # tom, entao o dardo tem so dois tons; na frente, a aba do alto-esquerda e a clara, como no corpo do dardo
        t0=math.atan2(s.e2[2],s.e1[2])+math.radians(45+giro); D=[s.e1*math.cos(g)+s.e2*math.sin(g) for g in t0+np.radians(90*np.arange(4))]
        alto=lambda v:v[0]*LUZ[0]+v[1]*LUZ[1]; fr=sorted(range(4),key=lambda n:-D[n][2])[:2]; cl=max(fr,key=lambda n:alto(D[n]))%2
        s.als=sorted(((v[2],v,CLARA if n%2==cl else ESCURA) for n,v in enumerate(D)),key=lambda q:q[0])
    def P3(s,z,x=0,y=0): return s.T+TAM*(s.ax*z+s.e1*x+s.e2*y)
    def Q(s,*k): return proj(s.P3(*k),s.c)
    def corpo(s,pf):
        A=[np.array(s.Q(z))-s.n2*r for z,r in pf]; B=[np.array(s.Q(z))+s.n2*r for z,r in pf][::-1]
        f=lambda L:[(*L[0],1)]+[tuple(p) for p in L[1:-1]]+[(*L[-1],1)]
        return curva(f(A)+f(B),True)
    def faixa(s,pf,k0=.25): A=[tuple(np.array(s.Q(z))+s.n2*r*k0) for z,r in pf]; B=[tuple(np.array(s.Q(z))+s.n2*(r+3)) for z,r in pf][::-1]; return curva(A+B,True)
    def anel(s,z,r,k=1.):
        t0=math.atan2(s.e2[2],s.e1[2]); return [s.Q(z,r*math.cos(t),r*math.sin(t)) for t in t0+np.radians(np.linspace(-90*k,90*k,7))]
    def aleta(s,dr,cor):
        """Uma aba lisa, de um tom so, com uma nervura do pe ate perto da borda."""
        f=lambda z,r:proj(s.P3(z)+TAM*dr*r,s.c); pts=[(*f(z,r),*q) for z,r,*q in ALETA]
        return forma(pts,cor,sombra=0,dentro=[traco([f(85,4.2),f(114,11.2)],1.1,NERVURA,(.8,.3))],esp=1.35)
    def sombra(s):
        """Sombra curta na face: uma lingueta estreita, igual e paralela em todos os dardos."""
        a=s.T; d=SOMB/np.linalg.norm(SOMB); n=np.cross(N,d); q=lambda z,r:proj(a+d*z+n*r,s.c)
        k=curva([q(z,r) for z,r in SOMBRA]+[q(z,-r) for z,r in SOMBRA[::-1]],True); return _dd(k if k.area()>0 else k.volta())
    def furo(s):
        x,y=s.Q(0); return ponto(x,y,2.1,P.tinta,1.5,-20)
    def desenho(s):
        o=[s.aleta(dr,cor) for z,dr,cor in s.als if z<0]
        o.append(forma(s.corpo([(0,.7),(20,1.8)]),P.aco,0,esp=1.1))
        o.append(forma(s.corpo([(59,1.9),(108,1.9)]),P.creme,sombra=[s.faixa([(59,1.9),(108,1.9)],.1)],esp=1.2))
        o.append(forma(s.corpo(PERFIL),P.mostarda,sombra=[s.faixa(PERFIL)],dentro=[traco(s.anel(z,4.6),1,P.castanho,(1,1)) for z in (33,37,41,45,49)],esp=1.45))
        o.append(brilho([tuple(np.array(s.Q(z))-s.n2*r) for z,r in ((25,1.2),(29,2))],1.5))
        o+=[s.aleta(dr,cor) for z,dr,cor in s.als if z>=0]
        return ''.join(o)
def cena(c,ds,sem):
    D=[Dardo(c,*d) for d in ds]; o=alvo(c,sem)
    o.append(f'<path fill="#3B3E66" opacity=".2" d="{"".join(d.sombra() for d in D)}"/>')
    return o+[d.furo() for d in D]+[d.desenho() for d in D]
C1,C2=(124,97),(124,306)
juntos=((-5,-7,-79,.62,4),(6,-6,-45,.68,-5),(8,5,-13,.68,6),(-6,7,18,.64,-3))
longe=((-42,-46,-126,.66,4),(49,-42,-38,.66,-4),(-46,40,151,.64,-5),(38,48,38,.64,5))   # a media das quatro pontas cai no centro
def enxuga(t):
    """Uma casa decimal nos caminhos (0,05 px): o arquivo cai sem mudar o desenho."""
    return re.sub(r' d="([^"]*)"',lambda m:' d="'+re.sub(r'\d+\.\d+',lambda n:f'{float(n[0]):.1f}'.rstrip('0').rstrip('.') or '0',m[1])+'"',t)
grava('mat-d065.svg',enxuga(svg(W,H,*cena(C1,juntos,3),*cena(C2,longe,3),nome='mat-d065')))
