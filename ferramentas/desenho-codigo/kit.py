"""Caneta comum dos desenhos por codigo do Aprendice (SVG escrito a mao, sem IA).

Ideia: toda linha e um contorno PREENCHIDO de espessura variavel; toda forma leva UMA
sombra chapada recortada dentro dela; luz sempre do alto-esquerda. Medidas para um
desenho de 420 px de altura. Tudo e deterministico: o mesmo codigo da o mesmo desenho.

Uma CURVA pode ser escrita de tres jeitos, em qualquer funcao:
  'M10 10C..L..A..Z'            path de SVG (todos os comandos)
  [(x,y), (x,y), (x,y,1), ...]  pontos ligados por curva suave; terceiro valor 1 = quina viva
  uma Curva ja pronta           (elipse(), ret(), poli(), tubo(...).fora, curva(...).parte(...))
"""
import math, re, zlib
import numpy as np

# ---------------------------------------------------------------- paleta (medida nos webp no ar)
class P:
    tinta='#352214'; tinta2='#6B4A30'                      # contorno / linha de detalhe mais leve
    creme='#FCF2D5'; claro='#F9F6EC'; marfim='#F3EDCF'     # papel, alvo, molecula clara
    ceu='#61B6E2'; ceu_claro='#CAEFFC'; agua='#9CD4E8'; azul='#3E7EBA'; azul_esc='#2C4F7C'
    coral='#F37A5F'; vermelho='#B23227'; laranja='#FEA568'
    amarelo='#F6CF5A'; mostarda='#F0B95C'; ouro='#BC833E'
    verde='#629142'; verde_esc='#47642F'; verde_claro='#A5BF5E'
    roxo='#8E58A5'; lilas='#E4D5EC'
    madeira='#BC8961'; madeira_esc='#996840'; madeira_clara='#F4C990'; veio='#8F6039'
    papelao='#C99462'; papelao_frente='#BF8A53'; papelao_lado='#A47444'; papelao_dentro='#8F6236'
    pele='#F3B28F'; pele_media='#DEAB83'; pele_morena='#B07E57'; pele_escura='#8A5A3E'
    bege='#D1B082'; bege_esc='#B4915F'                     # sobretudo, tecido
    vidro='#DCEEF3'; vidro_claro='#EEF6F6'; vidro_creme='#F2E9D3'
    aco='#D5DDE1'; cinza='#A3A09A'; cinza_esc='#5C5F5E'; grafite='#403C38'
    cabelo='#33271D'; castanho='#704E2F'; ruivo='#A8552A'; loiro='#EBC25C'
    halo='#FBF1DC'                                          # linha clara fina por fora, no escuro

MAO=1.0      # tremor geral da mao: 0 = regua; 1 = normal
ESP=2.05     # contorno de fora
DET=1.5      # dobra, costura, linha de dentro
LUZ=(-.6,-.8)

def _rgb(c): c=c.lstrip('#'); return [int(c[i:i+2],16) for i in (0,2,4)]
def _hex(v): return '#%02X%02X%02X'%tuple(int(max(0,min(255,round(x)))) for x in v)
def mistura(a,b,t): return _hex([x+(y-x)*t for x,y in zip(_rgb(a),_rgb(b))])
def escurece(c,k=.88):
    """Tom da sombra chapada: mais escuro, puxado para o quente (cor quente) ou para o azul (cor fria)."""
    r,g,b=_rgb(c); return _hex((r*k,g*k*.965,b*k*.95) if r>=b else (r*k*.92,g*k*.98,b*k*1.02))
def clareia(c,t=.35): return mistura(c,'#FFF9EA',t)

# ---------------------------------------------------------------- ruido deterministico
def _semente(x): return zlib.crc32(repr(x).encode())
def _ruido(s,sem,onda=40.):
    """Onda suave em -1..1 ao longo do traco."""
    r=np.random.RandomState(sem%(2**31)); f=r.uniform(0,2*math.pi,3)
    s=np.asarray(s,float)/onda*2*math.pi
    return (np.sin(s+f[0])*.55+np.sin(s*1.73+f[1])*.3+np.sin(s*.47+f[2])*.35)/1.1
def _treme(p,mao):
    """Tremor que depende do LUGAR no desenho: duas formas que dividem a mesma aresta tremem
    juntas e continuam encostadas."""
    if not mao: return p
    x,y=p[:,0],p[:,1]; a=.5*mao
    dx=np.sin(x*.031+y*.049+.7)*.7+np.sin(y*.083-x*.021+2.1)*.3
    dy=np.sin(y*.027-x*.047+4.2)*.7+np.sin(x*.079+y*.023+1.3)*.3
    return p+a*np.stack([dx,dy],1)

# ---------------------------------------------------------------- curvas
def _regular(p,q,fecha,passo=.8):
    """Pontos a distancia igual entre uma quina e outra (sem isso a caneta engasga na quina)."""
    n=len(p)
    if n<2: return p,q
    if fecha:
        k=np.where(q)[0]; r=int(k[0]) if len(k) else 0; p=np.vstack([p[r:],p[:r+1]]); q=np.concatenate([q[r:],q[:r+1]])
    c=np.concatenate([[0],np.cumsum(np.hypot(*(p[1:]-p[:-1]).T))]); k=[0]+[i for i in np.where(q)[0] if 0<i<len(p)-1]+[len(p)-1]; o=[]; z=[]
    for a,b in zip(k,k[1:]):
        L=c[b]-c[a]; u=np.linspace(c[a],c[b],max(2,int(L/passo)+1))[:-1]; o.append(np.stack([np.interp(u,c,p[:,0]),np.interp(u,c,p[:,1])],1)); z+=[bool(q[a])]+[False]*(len(u)-1)
    o=np.vstack(o)
    if not fecha: o=np.vstack([o,p[-1:]]); z.append(bool(q[-1]))
    return o,np.array(z)
class Curva:
    """Polilinha densa (passo ~0.8 px) + quinas. t vai de 0 a 1 pelo comprimento."""
    def __init__(s,pts,fecha=False,quinas=()):
        p=np.asarray(pts,float); q=np.zeros(len(p),bool); q[list(quinas)]=True
        if fecha and len(p)>1 and np.hypot(*(p[0]-p[-1]))<1e-6: q[0]|=q[-1]; p=p[:-1]; q=q[:-1]
        m=np.ones(len(p),bool)
        if len(p)>1:
            d=np.hypot(*(p[1:]-p[:-1]).T); 
            for i in np.where(d<1e-6)[0]: q[i]|=q[i+1]; m[i+1]=False
        s.p,s.q=_regular(p[m],q[m],fecha); s.fecha=fecha
    def _ab(s): return np.vstack([s.p,s.p[:1]]) if s.fecha else s.p
    def _s(s): a=s._ab(); return np.concatenate([[0],np.cumsum(np.hypot(*(a[1:]-a[:-1]).T))])
    @property
    def comp(s): return float(s._s()[-1])
    def em(s,t):
        a,c=s._ab(),s._s(); u=t*c[-1]; return float(np.interp(u,c,a[:,0])),float(np.interp(u,c,a[:,1]))
    def ang(s,t):
        """Direcao da curva em t, em graus."""
        e=min(.01,1.5/max(s.comp,1)); a=s.em(max(0,t-e)); b=s.em(min(1,t+e)); return math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
    def perto(s,x,y):
        i=int(np.argmin(np.hypot(s.p[:,0]-x,s.p[:,1]-y))); return float(s._s()[i]/s._s()[-1])
    def parte(s,a,b):
        """Trecho entre dois lugares: fracoes (0..1) ou pontos (x,y). Na curva fechada pode dar a volta."""
        a=s.perto(*a) if isinstance(a,tuple) else a; b=s.perto(*b) if isinstance(b,tuple) else b
        P_,c=s._ab(),s._s(); L=c[-1]; Q=np.append(s.q,s.q[0]) if s.fecha else s.q
        def tira(u,v):
            k=(c>u+1e-6)&(c<v-1e-6); pts=[[np.interp(z,c,P_[:,0]),np.interp(z,c,P_[:,1])] for z in (u,v)]
            return np.vstack([pts[:1],P_[k],pts[1:]]),np.concatenate([[False],Q[k],[False]])
        if a<=b or not s.fecha:
            if a>b: a,b=b,a
            p,q=tira(a*L,b*L)
        else:
            p1,q1=tira(a*L,L); p2,q2=tira(0,b*L); p=np.vstack([p1,p2[1:]]); q=np.concatenate([q1,q2[1:]]); q[len(q1)-1]=Q[0]
        return Curva(p,False,np.where(q)[0])
    def _tg(s):
        p=s.p; n=len(p)
        if s.fecha: a=np.roll(p,1,0); b=np.roll(p,-1,0)
        else: a=np.vstack([p[:1],p[:-1]]); b=np.vstack([p[1:],p[-1:]])
        t=b-a; return t/np.maximum(np.hypot(*t.T),1e-9)[:,None]
    def area(s): x,y=s.p.T; return float(np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)/2)
    def paralela(s,d):
        """Curva ao lado, a d px (na fechada: d>0 encolhe para dentro). Parede de vidro, aro, bainha."""
        if s.fecha and s.area()<0: d=-d
        P_=s._ab(); Q=np.append(s.q,s.q[0]) if s.fecha else s.q; n=len(P_); k=[0]+[i for i in np.where(Q)[0] if 0<i<n-1]+[n-1]; R=[]
        for a,b in zip(k,k[1:]):                                  # cada lado reto ou curvo anda sozinho
            p=P_[a:b+1]
            if len(p)<2: continue
            t=np.gradient(p,axis=0); t/=np.maximum(np.hypot(*t.T),1e-9)[:,None]; o=p+np.stack([-t[:,1],t[:,0]],1)*d
            m=np.array([np.min(np.hypot(P_[:,0]-x,P_[:,1]-y))>=abs(d)-.25 for x,y in o])
            if m.any(): R.append((o[m],t[m]))
        liso=s.fecha and not s.q.any(); out=[]; qs=[]; N=len(R)
        for j,(o,t) in enumerate(R):
            out+=list(o)
            if liso or (j==N-1 and not s.fecha): continue
            o2,t2=R[(j+1)%N]; M=np.array([t[-1],-t2[0]]).T        # quina = encontro das duas retas
            z=o[-1]+t[-1]*np.linalg.solve(M,o2[0]-o[-1])[0] if abs(np.linalg.det(M))>.15 else (o[-1]+o2[0])/2
            if math.dist(z,o[-1])>3*abs(d)+3: z=(o[-1]+o2[0])/2
            qs.append(len(out)); out.append(z)
        return Curva(np.array(out),s.fecha,qs)
    def move(s,dx=0,dy=0,gira=0,esc=1,em=None,espelha=False):
        """Muda de lugar. em = centro do giro/escala (padrao: meio da caixa). esc pode ser (ex,ey)."""
        p=s.p; c=np.array(em) if em else (p.min(0)+p.max(0))/2; e=np.array(esc if isinstance(esc,tuple) else (esc,esc),float)
        if espelha: e=e*(-1,1)
        g=math.radians(gira); R=np.array([[math.cos(g),-math.sin(g)],[math.sin(g),math.cos(g)]])
        return Curva(((p-c)*e)@R.T+c+(dx,dy),s.fecha,np.where(s.q)[0])
    def caixa(s): a,b=s.p.min(0),s.p.max(0); return a[0],a[1],b[0],b[1]
    def __add__(s,o):
        """Emenda duas curvas abertas (a segunda comeca onde a primeira acaba), com quina na emenda."""
        o=curva(o); n=len(s.p); return Curva(np.vstack([s.p,o.p]),False,list(np.where(s.q)[0])+[n-1,n]+[n+i for i in np.where(o.q)[0]])
    def volta(s): n=len(s.p); return Curva(s.p[::-1],s.fecha,[n-1-i for i in np.where(s.q)[0]])
    def fechada(s): return Curva(s.p,True,list(np.where(s.q)[0])+[0,len(s.p)-1])

def _bez(p0,p1,p2,p3):
    L=(np.hypot(*np.subtract(p1,p0))+np.hypot(*np.subtract(p2,p1))+np.hypot(*np.subtract(p3,p2)))
    t=np.linspace(0,1,max(3,int(L/.8)+2))[1:,None]; p0,p1,p2,p3=map(np.asarray,(p0,p1,p2,p3))
    return (1-t)**3*p0+3*(1-t)**2*t*p1+3*(1-t)*t*t*p2+t**3*p3

def _arco(p0,rx,ry,phi,fa,fs,p1):
    if rx==0 or ry==0 or p0==p1: return _bez(p0,p0,p1,p1)
    f=math.radians(phi); c,s=math.cos(f),math.sin(f); dx,dy=(p0[0]-p1[0])/2,(p0[1]-p1[1])/2
    x,y=c*dx+s*dy,-s*dx+c*dy; rx,ry=abs(rx),abs(ry); l=x*x/rx/rx+y*y/ry/ry
    if l>1: rx*=l**.5; ry*=l**.5
    k=max(0,(rx*rx*ry*ry-rx*rx*y*y-ry*ry*x*x)/(rx*rx*y*y+ry*ry*x*x))**.5*(-1 if fa==fs else 1)
    cx,cy=k*rx*y/ry,-k*ry*x/rx; a0=math.atan2((y-cy)/ry,(x-cx)/rx); a1=math.atan2((-y-cy)/ry,(-x-cx)/rx); d=a1-a0
    if fs and d<0: d+=2*math.pi
    if not fs and d>0: d-=2*math.pi
    a=a0+d*np.linspace(0,1,max(4,int(abs(d)*max(rx,ry)/.8)+2))[1:]
    X,Y=rx*np.cos(a)+cx,ry*np.sin(a)+cy; return np.stack([c*X-s*Y+(p0[0]+p1[0])/2,s*X+c*Y+(p0[1]+p1[1])/2],1)

def _path(d):
    tk=re.findall(r'[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?',d)
    N=dict(M=2,L=2,H=1,V=1,C=6,S=4,Q=4,T=2,A=7,Z=0); out=[]; i=0; cmd=None; p=(0.,0.); ini=p; ult=None; pts=None; ns=None
    def fim(z):
        nonlocal pts,ns
        if pts is not None and len(pts)>1:
            a=[pts[0]]+[y for x,y in zip(pts,pts[1:]) if math.dist(x,y)>1e-4]
            if z and len(a)>1 and math.dist(a[0],a[-1])<1e-4: a.pop()
            a=np.array(a); n=len(a); q=[]
            for j in range(n):
                if not z and j in (0,n-1): continue
                u=a[j]-a[j-1]; v=a[(j+1)%n]-a[j]; w=abs(math.degrees(math.atan2(u[0]*v[1]-u[1]*v[0],u@v)))
                if w>24: q.append(j)
            out.append(Curva(a,z,q))
        pts=None
    while i<len(tk):
        if tk[i].isalpha(): cmd=tk[i]; i+=1
        elif cmd in 'Mm': cmd='L' if cmd=='M' else 'l'
        U=cmd.upper(); v=list(map(float,tk[i:i+N[U]])); i+=N[U]; r=cmd.islower(); X,Y=p
        if U=='M': fim(False); p=(v[0]+X*r,v[1]+Y*r); ini=p; pts=[p]; ult=None; continue
        if U=='Z':
            if pts is None: continue
            if math.dist(p,ini)>.01: pts.append(ini)
            p=ini; fim(True); pts=[p]; ult=None; continue
        if U=='A': e=(v[5]+X*r,v[6]+Y*r); s=_arco(p,v[0],v[1],v[2],v[3],v[4],e); u2=None
        else:
            if U=='H': v=[v[0]+X*r,Y]
            elif U=='V': v=[X,v[0]+Y*r]
            elif r: v=[a+(X if k%2==0 else Y) for k,a in enumerate(v)]
            e=(v[-2],v[-1]); u2=None
            if U in 'LHV': s=[e]
            elif U in 'CS':
                a=(v[0],v[1]) if U=='C' else ((2*X-ult[1][0],2*Y-ult[1][1]) if ult and ult[0]=='C' else p); b=(v[-4],v[-3])
                s=_bez(p,a,b,e); u2=('C',b)
            else:
                a=(v[0],v[1]) if U=='Q' else ((2*X-ult[1][0],2*Y-ult[1][1]) if ult and ult[0]=='Q' else p)
                s=_bez(p,(X+2/3*(a[0]-X),Y+2/3*(a[1]-Y)),(e[0]+2/3*(a[0]-e[0]),e[1]+2/3*(a[1]-e[1])),e); u2=('Q',a)
        pts+=list(map(tuple,s)); p=e; ult=u2
    fim(False); return out

def _suave(pts,fecha):
    """Catmull-Rom centripeto (nao da barriga em ponto apertado); ponto (x,y,1) vira quina."""
    n=len(pts); p=[np.array(q[:2],float) for q in pts]; q=[len(z)>2 and bool(z[2]) for z in pts]
    out=[p[0]]; cor=[0] if q[0] else []
    for i in range(n if fecha else n-1):
        a,b=p[i],p[(i+1)%n]; d1=max(math.dist(a,b),1e-6)**.5
        def viz(j,k,o):                                          # tangente no no j
            if q[j] or (not fecha and j in (0,n-1)): return None
            z,m,w=p[j-1],p[j],p[(j+1)%n]; u=max(math.dist(z,m),1e-6)**.5; v=max(math.dist(m,w),1e-6)**.5
            return ((m-z)/u-(w-z)/(u+v)+(w-m)/v)*d1
        ta=viz(i,i-1,0); tb=viz((i+1)%n,i+2,1)
        if ta is None and tb is None: ta=tb=b-a
        elif ta is None: ta=(b-a)*1.5-tb*.5
        elif tb is None: tb=(b-a)*1.5-ta*.5
        out+=list(_bez(a,a+ta/3,b-tb/3,b))
        if q[(i+1)%n]: cor.append(len(out)-1)
    return Curva(np.array(out),fecha,cor)

def curvas(c,fecha=None):
    if isinstance(c,Curva): return [c]
    if isinstance(c,str): return _path(c)
    if len(c) and (isinstance(c[0],(Curva,str)) or hasattr(c[0][0],'__len__')): return [k for x in c for k in curvas(x,fecha)]
    return [_suave(c,bool(fecha))]
def curva(c,fecha=None):
    """Transforma path ou pontos em Curva (para usar .em .ang .parte .paralela .move)."""
    return curvas(c,fecha)[0]

def elipse(cx,cy,rx,ry=None,gira=0,de=0,ate=360):
    """Elipse/circulo; com de/ate (graus, 0 = direita, sentido do relogio) vira arco aberto."""
    ry=rx if ry is None else ry; a=np.radians(np.linspace(de,ate,max(24,int(max(rx,ry)*abs(ate-de)/57/.8)))); g=math.radians(gira)
    x,y=rx*np.cos(a),ry*np.sin(a); p=np.stack([cx+x*math.cos(g)-y*math.sin(g),cy+x*math.sin(g)+y*math.cos(g)],1); return Curva(p,abs(ate-de)>=360)
def poli(*pts):
    """Poligono de lados retos e quinas vivas."""
    return _path('M'+'L'.join(f'{x} {y}' for x,y in pts)+'Z')[0]
def ret(x,y,w,h,r=0):
    r=min(r,w/2,h/2)
    return _path(f'M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z')[0]

# ---------------------------------------------------------------- escrever o path
def _n(v): s=f'{v:.2f}'.rstrip('0').rstrip('.'); return '0' if s in ('-0','') else s
def _pt(p): return _n(p[0])+' '+_n(p[1])
def _d(c,tol=.1):
    """Curva densa -> path com cubicas, dividindo ate o erro ficar abaixo de tol px."""
    p,q=c._ab(),(np.append(c.q,c.q[0]) if c.fecha else c.q); n=len(p); o='M'+_pt(p[0]); S=np.concatenate([[0],np.cumsum(np.hypot(*(p[1:]-p[:-1]).T))])
    def tg(i,lado):
        a,b=i-1,i+1
        if q[i] or (not c.fecha and i in (0,n-1)): a,b=(i,i+1) if lado>0 else (i-1,i)
        if c.fecha and i in (0,n-1) and not q[i]: v=p[1]-p[n-2]
        else: a,b=max(a,0),min(b,n-1); v=p[b]-p[a]
        return v/max(math.hypot(*v),1e-9)
    def fita(a,b):
        L=S[b]-S[a]; A,B=p[a],p[b]; w=B-A; h=math.hypot(*w); m=p[a:b+1]
        if b-a<2 or np.max(np.abs((m[:,0]-A[0])*w[1]-(m[:,1]-A[1])*w[0]))/max(h,1e-9)<tol*.6 and h>.98*L: return 'L'+_pt(B)
        C1,C2=A+tg(a,1)*L/3,B-tg(b,-1)*L/3; u=np.linspace(0,1,9)[1:-1,None]; z=(1-u)**3*A+3*(1-u)**2*u*C1+3*(1-u)*u*u*C2+u**3*B
        i=np.clip(np.searchsorted(S,S[a]+u[:,0]*L),a+1,b-1); d=p[np.minimum(i+1,b)]-p[i-1]; d/=np.maximum(np.hypot(*d.T),1e-9)[:,None]; e=z-p[i]
        if L<70 and np.max(np.abs(e[:,0]*d[:,1]-e[:,1]*d[:,0]))<tol: return 'C'+' '.join(map(_pt,(C1,C2,B)))
        k=(a+b)//2; return fita(a,k)+fita(k,b)
    k=[0]+[i for i in np.where(q)[0] if 0<i<n-1]+[n-1]
    return o+''.join(fita(a,b) for a,b in zip(k,k[1:]))+('Z' if c.fecha else '')

def _fita(p,w):
    """Um trecho sem quina, com meia-largura w[i] em cada ponto -> contorno com pontas redondas."""
    n=len(p); t=np.vstack([p[1:2]-p[:1],p[2:]-p[:-2],p[-1:]-p[-2:-1]]); t/=np.maximum(np.hypot(*t.T),1e-9)[:,None]
    m=np.stack([t[:,1],-t[:,0]],1); a=p+m*w[:,None]; b=(p-m*w[:,None])[::-1]; z=np.zeros(n,bool)
    da=_d(Curva(a,False)); db=_d(Curva(b,False)); r0,r1=max(w[0],.12),max(w[-1],.12)
    corte=min(i for i in (db.find('C'),db.find('L')) if i>0)
    return f'{da}A{_n(r1+.04)} {_n(r1+.04)} 0 0 1 {_pt(b[0])}{db[corte:]}A{_n(r0+.04)} {_n(r0+.04)} 0 0 1 {_pt(a[0])}Z'

# ---------------------------------------------------------------- a caneta
def _caneta(c,esp,pontas,mao,peso,sem,lado):
    """c ja tremida. Devolve o 'd' preenchido."""
    p=c._ab(); q=np.append(c.q,c.q[0]) if c.fecha else c.q; s=c._s(); L=s[-1]
    if L<.6: return ''
    w=np.ones(len(p))*(1+.11*_ruido(s,sem,46)*(1 if mao else .4))
    if c.fecha:
        f=_ruido(np.array([0.,L]),sem,46); w=w-.11*(1 if mao else .4)*(f[1]-f[0])*s/L      # fecha sem degrau
    if peso:                                                      # mais tinta no lado da sombra
        t=np.gradient(p,axis=0); t/=np.maximum(np.hypot(*t.T),1e-9)[:,None]; m=np.stack([t[:,1],-t[:,0]],1)*lado
        k=-(m@np.array(LUZ))*peso; h=14; k=np.convolve(np.pad(k,h,mode='wrap' if c.fecha else 'edge'),np.ones(2*h+1)/(2*h+1),'valid'); w=w*(1+k)
    if not c.fecha:
        a,b=pontas; la=min(16,L*.36); lb=min(22,L*.45); e=lambda x:x*(2-x)
        w=w*np.where(s<la,a+(1-a)*e(np.clip(s/la,0,1)),1)*np.where(L-s<lb,b+(1-b)*e(np.clip((L-s)/lb,0,1)),1)
    w=w*esp/2; k=[0]+[i for i in np.where(q)[0] if 0<i<len(p)-1]+[len(p)-1]; o=''
    for a,b in zip(k,k[1:]):
        if b-a>=1: o+=_fita(p[a:b+1],w[a:b+1])
    return o

def traco(c,esp=DET,cor=P.tinta,pontas=(.75,.35),mao=None,peso=0,fecha=None,sem=None,op=None):
    """Linha de caneta: contorno preenchido, espessura viva, ponta afinada.
    pontas = quanto sobra da espessura no (comeco, fim): (1,1) = sem afinar; (.8,.15) = risco que some."""
    m=MAO if mao is None else mao; o=''
    for k in curvas(c,fecha):
        t=Curva(_treme(k.p,m),k.fecha,np.where(k.q)[0]); o+=_caneta(t,esp,pontas,m,peso,sem or _semente(k.p.round(1).tolist()),1)
    return f'<path fill="{cor}"'+(f' opacity="{op}"' if op else '')+f' d="{o}"/>'
traço=traco

_id=[0]
def _novo(): _id[0]+=1; return f'k{_id[0]}_'

def forma(c,cor,sombra=None,cor_sombra=None,luz=None,dentro=(),esp=ESP,tinta=P.tinta,sem=(),mao=None,op=None,peso=.12,fecha=True):
    """Preenche, poe UMA sombra chapada recortada dentro e contorna com a caneta.
    sombra: None = automatica (lua na direita/embaixo) · numero = largura da lua em px · (dx,dy) = para
            que lado a luz empurra · curva ou lista de curvas = sombra desenhada por voce · 0 = sem
    luz:    curva(s) de brilho chapado, mais claro, recortado dentro
    dentro: desenhos (veio, hachura, listra, dobra...) recortados pela forma, por baixo do contorno
    sem:    trechos sem contorno, [((x0,y0),(x1,y1)), ...] no sentido da curva (mao que sai da manga)
    esp=0 tira o contorno. Curva com furo: mande os dois contornos juntos."""
    m=MAO if mao is None else mao; cs=curvas(c,fecha); ts=[Curva(_treme(k.p,m),True,list(np.where(k.q)[0])+([] if k.fecha else [0,len(k.p)-1])) for k in cs]
    d=''.join(map(_d,ts)); x0,y0=np.min([k.p.min(0) for k in ts],0); x1,y1=np.max([k.p.max(0) for k in ts],0); i=_novo(); o=[]
    ev=' fill-rule="evenodd"' if len(ts)>1 else ''; ec=' clip-rule="evenodd"' if len(ts)>1 else ''
    cs_=cor_sombra or (escurece(cor) if cor!='none' else None); miolo=''
    if sombra is None and len(cs)==1 and hasattr(cs[0],'lados'): w=float(np.median(np.hypot(*(cs[0].lados[0]-cs[0].lados[1]).T))); sombra=[lua(cs[0],max(2,w*.24))]
    if sombra is None: sombra=max(2.2,min(8,.085*min(x1-x0,y1-y0)))
    if isinstance(sombra,(int,float)): sombra=(LUZ[0]*sombra*1.1,LUZ[1]*sombra) if sombra else None
    if isinstance(sombra,tuple) and len(sombra)==2 and np.isscalar(sombra[0]) and not isinstance(sombra[0],str):
        base=f'<path fill="{cs_}"{ev} d="{d}"/>'; miolo+=f'<path fill="{cor}"{ev} transform="translate({_n(sombra[0])} {_n(sombra[1])})" d="{d}"/>'
    else:
        base=f'<path fill="{cor}"{ev} d="{d}"/>'
        if sombra: miolo+=f'<path fill="{cs_}" d="{"".join(_d(k if k.fecha else k.fechada()) for k in curvas(sombra,True))}"/>'
    if luz: miolo+=f'<path fill="{clareia(cor,.45 if sum(_rgb(cor))>330 else .2)}" d="{"".join(_d(k if k.fecha else k.fechada()) for k in curvas(luz,True))}"/>'
    miolo+=''.join([dentro] if isinstance(dentro,str) else dentro)
    o.append(base)
    if miolo: o.append(f'<clipPath id="{i}"><path{ec} d="{d}"/></clipPath><g clip-path="url(#{i})">{miolo}</g>')
    s=''.join(o); s=f'<g opacity="{op}">{s}</g>' if op else s
    return s+(contorno(cs,esp,tinta,sem,m,peso) if esp else '')

def contorno(c,esp=ESP,cor=P.tinta,sem=(),mao=None,peso=.12,fecha=True):
    """So a linha de fora de uma forma (com mais tinta no lado da sombra)."""
    m=MAO if mao is None else mao; o=''
    for k in curvas(c,fecha):
        k=k if k.fecha else k.fechada(); t=Curva(_treme(k.p,m),True,np.where(k.q)[0]); g=_semente(k.p.round(1).tolist()); l=1 if t.area()>0 else -1
        if not sem: o+=_caneta(t,esp,(1,1),m,peso,g,l); continue
        cortes=sorted((k.perto(*a),k.perto(*b)) for a,b in sem)
        for j,(a,b) in enumerate(cortes): o+=_caneta(t.parte(b,cortes[(j+1)%len(cortes)][0]),esp,(.6,.6),m,peso,g+j,l)
    return f'<path fill="{cor}" d="{o}"/>'

def tubo(c,larg,ponta='redonda',ini='reta'):
    """Curva FECHADA em volta de um eixo: braco, dedo, cano, corda, cabo. larg = numero ou lista de larguras
    ao longo do eixo (suaviza entre elas). ponta/ini = 'redonda' | 'reta'. Mande para forma().
    t.base e t.topo sao os dois cortes: forma(t, cor, sem=[t.base]) emenda o dedo na mao sem linha."""
    k=curva(c); s=k._s()/k.comp; l=np.atleast_1d(np.array(larg,float)); u=np.linspace(0,1,len(l))
    if len(l)>1:
        z=np.interp(s,u,l); h=max(1,len(s)//(len(l)*4)); z=np.convolve(np.pad(z,h,mode='edge'),np.ones(2*h+1)/(2*h+1),'valid')
    else: z=np.full(len(s),l[0])
    t=k._tg(); m=np.stack([t[:,1],-t[:,0]],1); a=k.p+m*z[:,None]/2; b=(k.p-m*z[:,None]/2)[::-1]
    def cap(p,tg,r):
        g=math.atan2(tg[1],tg[0]); f=np.linspace(-math.pi/2,math.pi/2,max(6,int(r*4)))[1:-1]; return np.stack([p[0]+r*np.cos(g+f),p[1]+r*np.sin(g+f)],1)
    pts=[a]; q=[]; n=len(a)
    if ponta=='redonda': pts.append(cap(k.p[-1],t[-1],z[-1]/2))
    else: q+=[n-1,n]
    pts.append(b); N=sum(map(len,pts))
    if ini=='redonda': pts.append(cap(k.p[0],-t[0],z[0]/2))
    else: q+=[N-1,0]
    r=Curva(np.vstack(pts),True,q); r.eixo=k; r.base=(tuple(b[-1]),tuple(a[0])); r.topo=(tuple(a[-1]),tuple(b[0])); r.lados=(a,b[::-1]); return r

def lua(t,larg=7,de=0,ate=1,lado=None):
    """Sombra em lua ao longo de um tubo(): nasce fina, engorda e morre fina. lado = 0 ou 1; sem dizer, vai
    para o lado longe da luz. E a sombra automatica de todo tubo."""
    A,B=t.lados; k=t.eixo.p; f=lambda q:float(np.mean((q-k)@-np.array(LUZ)))
    q=(A,B)[(0 if f(A)>=f(B) else 1) if lado is None else lado]; n=len(q); i,j=int(de*(n-1)),max(int(ate*(n-1)),int(de*(n-1))+2); q,k=q[i:j+1],k[i:j+1]
    v=k-q; v/=np.maximum(np.hypot(*v.T),1e-9)[:,None]; u=np.linspace(0,1,len(q)); w=larg*np.sqrt(np.clip(np.sin(np.pi*u),0,1))
    c=Curva(np.vstack([q-v*4,(q+v*w[:,None])[::-1]]),True); return c

def eixo(x,y,ang):
    """Regua inclinada para objeto comprido (lapis, dardo, cabo): L=eixo(x,y,-40); L(s,d) = ponto a s px
    ao longo do eixo e d px para a direita de quem anda nele."""
    a=math.radians(ang); c,s_=math.cos(a),math.sin(a); return lambda s,d=0,*q:(x+c*s-s_*d,y+s_*s+c*d,*q)

# ---------------------------------------------------------------- detalhes discretos
def dobra(c,esp=DET,cor=P.tinta,some=.15,**k):
    """Prega de roupa ou de pele: nasce encostada no contorno (comeco cheio) e some afinando."""
    return traco(c,esp,cor,(1,some),**k)
def risco(c,cor=P.tinta2,esp=1.1,**k):
    """Linha leve de detalhe (reflexo da lupa, ruga, marca de movimento)."""
    return traco(c,esp,cor,k.pop('pontas',(.4,.3)),**k)
def brilho(c,larg=4,cor=P.claro,op=.85):
    """Reflexo chapado de vidro/metal/esmalte, com pontas redondas."""
    k=curva(c); return f'<path fill="{cor}" opacity="{op}" d="{_d(tubo(k,larg,"redonda","redonda"))}"/>'
def hachura(x,y,w,h,ang=-52,passo=5,cor=P.tinta2,esp=.9,op=.7,cheio=.8):
    """Riscos paralelos curtos e desiguais numa area; ponha em dentro= para recortar na forma."""
    r=np.random.RandomState(_semente((x,y,w,h))%(2**31)); g=math.radians(ang); u=np.array([math.cos(g),math.sin(g)]); v=np.array([-u[1],u[0]])
    c=np.array([x+w/2,y+h/2]); R=math.hypot(w,h)/2; o=''; d=-R
    while d<R:
        p=c+v*d; ts=[t for t in np.linspace(-R,R,60) if x<=(p+u*t)[0]<=x+w and y<=(p+u*t)[1]<=y+h]
        if len(ts)>2:
            a,b=ts[0],ts[-1]; L=(b-a)*(cheio+r.uniform(-.14,.14)); a+=r.uniform(0,max(.1,(b-a)-L)); q=[tuple(p+u*a),tuple(p+u*(a+L/2)+v*r.uniform(-.5,.5)),tuple(p+u*(a+L))]
            o+=traco(q,esp,cor,(.6,.25))
        d+=passo*r.uniform(.82,1.18)
    return f'<g opacity="{op}">{o}</g>'
def veio(x,y,w,h,n=6,ang=0,cor=P.veio,esp=1.05,no=True,op=.85,sem=None):
    """Veio de madeira: linhas compridas quase paralelas, algumas cortadas, com um no de olho."""
    r=np.random.RandomState((sem or _semente((x,y,w,h,n)))%(2**31)); g=math.radians(ang); cx,cy=x+w/2,y+h/2; o=''
    G=lambda a,b:(cx+(a-cx)*math.cos(g)-(b-cy)*math.sin(g),cy+(a-cx)*math.sin(g)+(b-cy)*math.cos(g))
    nx,ny=x+w*r.uniform(.3,.7),y+h*r.uniform(.35,.65); ro=h/n*.95
    for i in range(n):
        b=y+h*(i+.5)/n+r.uniform(-.12,.12)*h/n; f=r.uniform(0,6.28); am=min(2.4,h/n*.22)
        def Y(a):
            z=b+am*math.sin(a/w*r1+f)+am*.5*math.sin(a/w*r1*2.3+f*2)
            if no and abs(z-ny)<ro*2.6: z+=(1 if b>=ny else -1)*ro*.95*math.exp(-((a-nx)/(ro*3.2))**2)*math.exp(-(abs(b-ny)/(ro*1.6))**2)
            return z
        r1=r.uniform(5,9); a=x+w*r.uniform(-.05,.12)
        while a<x+w:
            L=w*r.uniform(.35,.95); e=min(a+L,x+w*1.03)
            if e-a>14: o+=traco([G(t,Y(t)) for t in np.linspace(a,e,max(4,int((e-a)/13)))],esp*r.uniform(.8,1.15),cor,(.35,.25),mao=0)
            a=e+r.uniform(10,.16*w+11)
    if no: o+=traco([G(*q) for q in ((nx-ro*1.5,ny+.5),(nx-ro*.2,ny-ro*.42),(nx+ro*1.3,ny-.3),(nx+ro*.1,ny+ro*.4),(nx-ro*.95,ny+ro*.12))],esp,cor,(.4,.3),mao=0)
    return f'<g opacity="{op}">{o}</g>'
def costura(c,ponto=4.2,vao=3.2,esp=1.1,cor=P.tinta2):
    """Pesponto: tracinhos ao longo da curva (bainha, bolso, bola)."""
    k=curva(c); L=k.comp; n=max(1,int((L+vao)/(ponto+vao))); f=(L-(n*(ponto+vao)-vao))/2
    return ''.join(traco(k.parte((f+i*(ponto+vao))/L,(f+i*(ponto+vao)+ponto)/L),esp,cor,(.8,.7)) for i in range(n))
def ponto(x,y,r=2.4,cor=P.tinta,ry=None,gira=0): return f'<path fill="{cor}" d="{_d(elipse(x,y,r,ry or r,gira))}"/>'

def recorta(regiao,*partes):
    """Mostra um desenho so dentro da regiao. Serve para ENTRELACAR: desenhe a mao, o lapis por cima e depois
    recorta(em volta da ponta do dedo, a mesma mao): o dedo passa na frente do lapis sem emenda."""
    i=_novo(); return f'<clipPath id="{i}"><path d="{"".join(_d(k if k.fecha else k.fechada()) for k in curvas(regiao,True))}"/></clipPath><g clip-path="url(#{i})">{"".join(partes)}</g>'

# ---------------------------------------------------------------- pecas prontas
def punho(x,y,gira=0,esc=1,pele=P.pele,cabo='',espelha=False,largo=20):
    """Mao fechada segurando um cabo que passa por (x,y). Com gira=0 o cabo e vertical e o braco sai pela
    direita (espelha=True: pela esquerda). Com esc=1 a mao tem ~115 px; numa pessoa inteira use .45 a .6.
    cabo = desenho do cabo pronto, que fica entre a palma e os dedos; largo = grossura do cabo.
    Devolve (desenho, pulso): pulso = ((x,y) de cima, (x,y) de baixo) para encaixar a manga."""
    g=math.radians(gira); m=-1 if espelha else 1
    def T(*q): a,b=q[0]*esc*m,q[1]*esc; return (x+a*math.cos(g)-b*math.sin(g),y+a*math.sin(g)+b*math.cos(g),*q[2:])
    C=lambda pts:[T(*p) for p in pts]; k=largo/20; o=[]; e2=max(1.1,1.5*esc**.4)
    # palma atras do cabo e dorso
    o.append(forma(C([(-12*k,-30),(20,-40),(52,-36),(92,-24,1),(94,24,1),(66,36),(30,40),(-8*k,36)]),pele,0)); o.append(cabo)
    dorso=[(18,-34),(40,-39),(64,-33),(92,-24,1),(94,24,1),(74,32),(50,41),(24,43),(14,20),(12,-14)]
    o.append(forma(C(dorso),pele,sombra=[C([(43,45),(54,38),(72,23),(94,4),(106,8),(100,60),(43,60)])],sem=[(T(14,20),T(18,-34))]))
    # dedos: minimo, anelar, medio, indicador
    for (bx,by),(px,py),w in (((40,34),(-9,34),16),((44,18),(-15,19),18),((46,1),(-18,2),19),((44,-17),(-17,-15.5),20)):
        t=tubo(C([(bx,by),((bx+px)/2+4,(by+py)/2-2.5),(px*k,py)]),[w*esc*.92,w*esc,w*esc*.94]); L=t.lados
        o.append(forma(t,pele,esp=0,sombra=[lua(t,w*esc*.22,.15,1)]))
        c=t.parte(.0,1); n=len(L[0]); ini=int(n*.22)
        cd=t.parte(tuple(L[0][ini]),tuple(L[1][ini])); o.append(traco(cd,ESP,pontas=(.35,.35)))
    # polegar deitado por cima do cabo
    t=tubo(C([(50,-26),(26,-36),(4,-37),(-14*k,-31)]),[24*esc,20*esc,19*esc,15*esc]); L=t.lados; n=int(len(L[0])*.2)
    o.append(forma(t,pele,esp=0,sombra=[lua(t,4.5*esc,.1,1)])); o.append(traco(t.parte(tuple(L[0][0 if espelha else n]),tuple(L[1][n if espelha else 0])),ESP,pontas=(1,.35) if espelha else (.35,1)))
    if esc>.5: o.append(dobra(C([(20,-46),(23,-41),(22,-37)]),e2*.8))
    return ''.join(o),(T(92,-24)[:2],T(94,24)[:2])

# ---------------------------------------------------------------- folha
def grupo(*partes,dx=0,dy=0,gira=0,em=(0,0),op=None):
    """Move ou inclina um pedaco inteiro sem mudar a espessura da linha (nao escale: a caneta engrossa)."""
    return f'<g transform="translate({_n(dx)} {_n(dy)}) rotate({_n(gira)} {_n(em[0])} {_n(em[1])})"'+(f' opacity="{op}"' if op else '')+f'>{"".join(partes)}</g>'
def svg(w,h,*partes,halo=0,nome='d',cor_halo=P.halo):
    """Fecha o desenho. halo = px de linha clara por fora (1 a 1.6), para cabelo/preto no quadro escuro.
    nome entra nos ids: use o id do cartao, assim dois desenhos na mesma pagina nao se atrapalham."""
    c=''.join(partes); ids={}
    c=re.sub(r'\bk(\d+)_',lambda m:nome+'-'+ids.setdefault(m[1],str(len(ids)+1)),c)
    if halo: c=f'<defs><g id="{nome}-h">{c}</g></defs><use href="#{nome}-h" stroke="{cor_halo}" stroke-width="{2*halo}" stroke-linejoin="round"/><use href="#{nome}-h"/>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" fill="none">{c}</svg>'
def grava(arq,texto): open(arq,'w').write(texto); return len(texto)
