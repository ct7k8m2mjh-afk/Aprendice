# grupo0.py [id...]: consertos de acabamento que se repetem em vários desenhos: borda cortada sem o contorno escuro, tracejado claro que some no tema
# claro e sombra de chão meio transparente, que no tema escuro vira argola. Medidas em fração da largura e da altura do desenho.
import re,sys
from ferr import *
def f(d,x0=0,y0=0,x1=1,y1=1): H,W=d.shape[:2]; return cx(x0*W,y0*H,x1*W,y1*H)
def sombra(d,pol=None,lim=215):
    "apaga a sombra de chão meio transparente e devolve ao contorno da figura a borda lisa: a opacidade é contada a partir da sombra, não do zero"
    a=d[...,3]; P=mascara(d,pol or f(d))>.5; c=nd.binary_opening((a>6)&(a<lim)&P,np.ones((3,3))); r,n=nd.label(nd.binary_dilation(c,iterations=2)); o=a.copy()
    for k in range(1,n+1):
        m=r==k; q=m&c
        if q.sum()<25: continue
        t=np.percentile(a[q],97)+7; z=nd.binary_dilation(m,iterations=5)&P&(a<253); o[z]=np.clip((a[z]-t)/max(20,250-t),0,1)*255
    iy,ix=nd.distance_transform_edt(~((a>250)&(d[...,:3].mean(-1)<120)),return_distances=False,return_indices=True); z=(o<250)&(o!=a); d[z,:3]=d[iy[z],ix[z],:3]; r,n=nd.label(o>30,np.ones((3,3))); g=np.bincount(r.ravel()); o[(g[r]<12)&(o!=a)]=0; d[...,3]=o; return d
def por_fora(d,m,w=1.4,traco=TRACO):
    "contorno fino por fora de uma peça (m = máscara da peça), por baixo do resto"
    di=nd.distance_transform_edt(m<.5); l=np.zeros_like(d); l[...,:3]=traco; l[...,3]=np.clip(w-di+1,0,1)*255; return cola(d,l,0,0,centro=False,atras=True)
def canto(d):
    "água da represa: superfície até a borda e cantos retos, na altura da barragem, com o mesmo contorno; antes parecia almofada"
    H,W=d.shape[:2]; c=cor(d,int(.3*W),int(.9*H)); a=d[...,3]>200; y,x=np.where(a[:,:int(.34*W)]); x0,y1=x.min()+1,y.max(); xd=next(k for k in range(int(.3*W),W) if d[int(.5*H),k,:3].mean()<80); ks=np.arange(x0+95,xd-2); y_=nd.gaussian_filter1d(np.array([np.where(a[:,k])[0].min()+1.5 for k in ks],float),9); h=y_[0]
    borda_=curva([(x0,h+2.5),(x0+32,h+4.5),(x0+66,h+1.5),(ks[0],h)]+list(zip(ks[14::26],y_[14::26]))+[(xd,y_[-1])]); ag=borda_+[(xd,y1-.5),(x0,y1-.5)]; fora=np.zeros(a.shape,bool); fora[:,:xd]=True; tira(d,(fora&(mascara(d,ag)<.5)).astype(float)); m=mascara(d,ag)*(nd.binary_dilation((d[...,3]<252),iterations=4))*fora; sobre(d,m,c); g,t=grossura(d)
    return risca(d,[(xd,y1-g/2-.5),(x0+g/2,y1-g/2-.5),(x0+g/2,h+2.5+g/2)]+[(max(u,x0+g/2),v+g/2-.3) for u,v in borda_],g,t)
def saltos(d):
    "os três pulos do sapo: o arco inteiro, até a folha, e nada do sapo"
    H,W=d.shape[:2]; return tracinhos(d,[f(d,0,0,.815,.9)],grosso=6,cor=(84,62,44))
def diagonal(d):
    "só a diagonal tracejada; sai o primeiro tracinho, que passava por cima da reta vermelha"
    H,W=d.shape[:2]; x,y=.93*W,.06*H; u=np.array([x-48,y-370]); u/=np.hypot(*u); n=np.array([-u[1],u[0]])*9; A,B=np.array([42,375.])-u*3,np.array([x,y])+u*40; d=tracinhos(d,[tuple(A+n),tuple(B+n),tuple(B-n),tuple(A-n)],minimo=3)
    t=(34,26,30); sobre(d,mascara(d,[(27.5,391),(33,377),(41,377),(35,391)]),(238,112,90)); sobre(d,mascara(d,[(33,393),(47,382),(52,386),(45,393)]),(236,202,72)); risca(d,[(41.5,375),(33.5,391)],1.9,t); return risca(d,[(48.5,379.8),(32.5,391.5)],1.9,t)
def horizonte(d):
    "sai o risco do horizonte que sobrava dos dois lados das pessoas e fecha a frente do chão"
    a=d[148:168]; n=(a[...,3]>20).sum(0)
    for x in [*range(400,460),*range(716,772)]:
        if n[x]<=5 or (a[:5,x,3]<20).all() and (a[12:,x,3]<20).all(): d[148:168,x]=0
        else: v=d[150:166,x,3]; k=np.where(v>20)[0]; c=k[1:][np.diff(k)>1]; d[150:150+(c[0] if len(c) else 0),x,3]=0
    tira(d,[[(444,153),(452.5,153),(452.5,156),(446.5,158.2),(444,158.2)],[(716.5,153),(726,153),(726,158.6),(721,157.6),(716.5,155.6)]]); return fecha(d,f(d,.5,.9,1,1),w=1.9)
def mao(d):
    "a mão gigante pegava justamente o único rapaz negro da fila: ele troca de tom de pele com o homem de casaco azul; e a manga da mão fecha com a linha do punho"
    claro,escuro=cor(d,472,196),cor(d,262,199); K=[[(247,178),(288,176),(288,214),(274,225),(262,224),(253,209),(246,201)],cx(226,300,246,326),cx(276,292,290,316)]; G=[[(458,188),(463,175),(488,175),(489,190),(486.5,201),(481,207.5),(478,217),(467,217),(464.5,206),(458,196)],[(441,297),(460,300),(460,318),(441,318)],[(486,295),(500,295),(500,314),(486,314)]]
    for q in K: troca(d,q,escuro,claro,34,58)
    for q in G: troca(d,q,claro,escuro,30,48)
    return fecha(d,f(d,0,0,.105,.3),estica=5)
def chuva(d,topo=98):
    "riscos de chuva fora da casa: azul médio, que aparece no rosa claro; a cena da janela fica como está"
    H,W=d.shape[:2]; m=perto(d,(218,222,227),26,52)*(1-mascara(d,bola(.5*W,.68*H,.31*W)))*(d[...,3]>25)*(np.arange(H)[:,None]>topo); r,n=nd.label(m>.3); t=np.bincount(r.ravel()); L=nd.distance_transform_edt(m>.3); g=np.zeros(n+1); g[1:]=nd.maximum(L,r,range(1,n+1)); m=m*nd.binary_dilation((g[r]<=3.2)&(t[r]>8)&(r>0))
    d[...,:3]=d[...,:3]*(1-m[...,None])+np.array((112,142,172.))*m[...,None]; return d
def esc_tela(d): H,W=d.shape[:2]; return min(400/W,397/H)   # quanto o desenho encolhe na caixa do cartão em 1440
def grossura(d):
    "espessura e cor do traço do próprio desenho"
    M,P=d[...,:3].mean(-1),np.ptp(d[...,:3],-1); e=(M<95)&(P<62)&(d[...,3]>200); L=nd.distance_transform_edt(e); p=(L==nd.maximum_filter(L,3))&(L>0)&(L<6); q=e&(M<72); return float(np.median(L[p]))*2-.4,tuple(np.median(d[...,:3][q if q.sum()>50 else e],0))
def fecha(d,pol,w=None,forca=False,estica=3,traco=None,minimo=5):
    "fecha o contorno: no trecho de borda dentro do polígono que não tem linha, traça uma linha lisa (feita na tela 4 vezes maior), da espessura e da cor do traço do desenho, e encosta nas linhas vizinhas"
    g,c=grossura(d); w=w or max(1.7,min(g,1.6/esc_tela(d))); c=traco or c; a=d[...,3]/255.; D=a>.5; r,n=nd.label(~D); furo=(np.bincount(r.ravel())<260)[r]&(r>0); D=D|furo; H,W=D.shape; e=(d[...,:3].mean(-1)<100)&D
    b=D&~nd.binary_erosion(D,border_value=0); gy,gx=np.gradient(nd.gaussian_filter(np.pad(D.astype(float),6),2.)); gy,gx=gy[6:-6,6:-6],gx[6:-6,6:-6]; y,x=np.where(b); N=np.hypot(gx[y,x],gy[y,x])+1e-6; tem=np.zeros(len(y))
    for k in np.arange(0,w+1.8,.6): tem=np.maximum(tem,e[(y+gy[y,x]/N*k).round().astype(int).clip(0,H-1),(x+gx[y,x]/N*k).round().astype(int).clip(0,W-1)])
    t=np.zeros((H,W)); t[y,x]=tem; viz=nd.uniform_filter(t,7)/np.maximum(nd.uniform_filter(b.astype(float),7),1e-6); f=b&(mascara(d,pol)>.5)&((viz<.5) if not forca else True)
    r,n=nd.label(f,np.ones((3,3))); f=f&(np.bincount(r.ravel())>=minimo)[r]; f=nd.binary_dilation(f,np.ones((3,3)),iterations=estica)&b
    A=np.array(Image.fromarray(np.where(furo,1.,a).astype('float32'),'F').resize((W*K,H*K),Image.BICUBIC)); A=nd.gaussian_filter(np.pad(A,8*K),1.1*K)>.5; s=nd.distance_transform_edt(A)-nd.distance_transform_edt(~A); s=s[8*K:-8*K,8*K:-8*K]/K; m=np.clip((w/2-np.abs(s-w/2+.15))*K+.5,0,1); m=m.reshape(H,K,W,K).mean((1,3))
    iy,ix=nd.distance_transform_edt(~b,return_distances=False,return_indices=True); m=m*f[iy,ix]; return sobre(d,m,c)
def fundo_de(i):
    "a cor lisa do fundo em que o desenho foi gerado (está no registro dele)"
    t=open(f'{AQUI}/../{i}.txt').read(); h=re.search(r'cor do cartão em que o desenho fica: #(\w{6})',t).group(1); return np.array([int(h[k:k+2],16) for k in (0,2,4)],float)
def franja(d,B,fundo=2.6,sobra=30,liso=None):
    "fio da cor do fundo na borda: o ponto cuja cor está entre a do fundo de geração (B) e a que o desenho tem logo ali dentro. A linha escura de verdade fica fora dessa reta, e não é tocada"
    a=d[...,3]/255.; D=a>.5; r,n=nd.label(~D); D2=D|((np.bincount(r.ravel())<60)[r]&(r>0)); di=nd.distance_transform_edt(np.pad(D2,1))[1:-1,1:-1]; firme=(di>fundo+.8)&(a>.97); dd,(iy,ix)=nd.distance_transform_edt(~firme,return_indices=True); I=d[iy,ix,:3]; v=B-I; c=d[...,:3]-I
    t=(c*v).sum(-1)/np.maximum((v*v).sum(-1),1); q=np.sqrt(((c-np.clip(t,0,1.1)[...,None]*v)**2).sum(-1)); M=d[...,:3].mean(-1); linha=nd.binary_dilation((a>.95)&(M<98),np.ones((3,3)),iterations=2); ralo=(a<.95)&(M<I.mean(-1)-12)&~linha&(mascara(d,liso)>.5 if liso else True)   # liso: onde a borda é só recorte, sem figura encostada
    anel=(mascara(d,liso)>.5) if liso else False; return (a>.02)&~firme&(dd<fundo+3)&(di<=fundo)&((q<sobra)&(t>.06)|ralo|anel),I
def limpa(d,B,pol=None,liso=None,**k):
    "tira o fio da cor do fundo de geração: a borda passa a ter a cor que o desenho tem logo ali dentro (sem pôr linha nenhuma)"
    b,c=franja(d,B,liso=liso,**k); m=(b&(mascara(d,pol)>.5 if pol else True))[...,None]; d[...,:3]=np.where(m,c,d[...,:3]); return d
def cena(i,antes=lambda d:d,*p,liso=None): return lambda d:limpa(antes(d),fundo_de(i),[f(d,*q) for q in (p or liso)] if p or liso else None,[f(d,*q) for q in liso] if liso else None)
def tracinhos(d,pol,claro=(245,235,205),grosso=5.,cor=MEIO,t=(70,110),minimo=14):
    "escurece só traço fino solto (tracejado, onda de som, seta fina), nunca papel, vidro ou barra"
    m=perto(d,claro,*t)*mascara(d,pol); r,n=nd.label(m>.3); L=nd.distance_transform_edt(np.pad(m>.3,1))[1:-1,1:-1]; g=np.zeros(n+1); g[1:]=nd.maximum(L,r,range(1,n+1)) if n else 0; q=np.bincount(r.ravel()); m=m*nd.binary_dilation((g[r]<=grosso)&(q[r]>=minimo)&(r>0)); d[...,:3]=d[...,:3]*(1-m[...,None])+np.array(cor,float)*m[...,None]; return d
def raios(d,linhas,w,cor=(250,204,56)):
    "raio de luz claro demais no tema claro: os mesmos raios, nos mesmos lugares (medidos coluna a coluna), em amarelo mais forte e com contorno fino"
    for p in linhas: risca(d,p,w+2.4/esc_tela(d))
    for p in linhas: risca(d,p,w,cor)
    return d
def borda(*p,**k): return lambda d:fecha(d,[f(d,*q) for q in p] if p else f(d),**k)
def pontilho(*p,**k): return lambda d:tracinhos(d,[f(d,*q) for q in p] if p else f(d),**k)
T={
 'bio-d002':borda((0,.655,1,1),estica=6), 'bio-d009':borda((0,0,.1,1),(.9,0,1,1)), 'bio-d011':borda((.44,.36,.56,.95),estica=6), 'bio-d025':borda((.35,0,.6,.1),(.35,.9,.6,1)), 'bio-d034':borda((.55,.85,.9,1)),
 'bio-d038':borda((0,0,1,.1),(0,.88,1,1)), 'bio-d046':borda((0,.45,1,1),traco=(62,42,20)), 'bio-d055':borda((.72,.5,1,.72)), 'fis-d008':borda((.2,.17,.256,.3),(.744,.17,.8,.3)),
 'fis-d020':borda((0,.3,.05,1)), 'fis-d027':canto, 'fis-d040':lambda d:raios(d,[[(15,53),(266,53),(556,111.6)],[(15,103),(557,103)],[(15,153),(266,153),(556,94.4)],[(15,267),(257,267),(484,344.5)],[(15,317),(486,317)],[(15,366.5),(257,366.5),(484,288.9)]],4.6), 'fis-d043':lambda d:raios(d,[[(26,144.5),(238,144.5),(254,142),(484,42)],[(26,209.5),(508,209.5)],[(26,274.5),(238,274.5),(254,277),(484,377)]],14), 'fis-d047':borda((0,0,.045,.8),estica=6), 'fis-d049':borda((0,0,.1,.3),(0,.3,.07,1),(0,.9,1,1),(.97,.6,1,1),estica=5), 'fis-d060':borda((.49,0,.58,.05)),
 'mat-d002':pontilho((.45,0,.55,1)), 'mat-d009':sombra, 'mat-d014':pontilho((.44,0,.52,1),minimo=3), 'mat-d039':diagonal, 'mat-d044':cena('mat-d044',saltos), 'mat-d051':pontilho((.44,0,.52,1),minimo=3), 'mat-d054':borda((.49,0,.53,1),estica=6),
 'por-d034':cena('por-d034',pontilho((.46,0,.54,1)),(0,0,.45,1),(.55,0,1,1)), 'por-d064':borda((0,.9,1,1)), 'ing-d019':lambda d:fecha(fecha(d,f(d,0,.55,.9,1)),f(d,.5,.93,.685,1),forca=True), 'ing-d020':sombra, 'ing-d022':sombra, 'ing-d057':chuva, 'ing-d059':sombra, 'ing-d084':borda((0,.955,1,1),estica=5), 'fs-d031':mao, 'fs-d052':sombra, 'fs-d069':borda((0,.94,1,1)),
 'his-d038':pontilho((0,.3,.113,.95),(.226,.3,.315,.95),(.345,0,.58,.6),grosso=9), 'his-d065':horizonte, 'his-d071':borda((0,.8,.09,.985)), 'geo-d002':pontilho(), 'geo-d037':sombra, 'geo-d062':borda((0,.55,.035,1),(.96,.3,1,.7),estica=6), 'geo-d066':borda((.445,.38,.555,.62)), 'geo-d069':pontilho((0,.2,.43,.6),(.5,.2,.82,.6),minimo=3),
}
# cenas recortadas em mancha, sem contorno de propósito: o recorte fica como está, só sai o fio serrilhado da cor do fundo de geração
CENAS={i:None for i in 'bio-d031 bio-d057 fs-d004 fs-d006 fs-d014 fs-d024 fs-d042 fs-d060 por-d031 por-d039 por-d048 geo-d014 geo-d020 geo-d021 geo-d036 geo-d046 geo-d050 geo-d054 ing-d047 ing-d058'.split()}
CENAS.update({'geo-d056':[(0,0,1,1)],'his-d021':[(0,.3,1,1)],'por-d041':[(0,0,1,.5),(.22,.78,.78,1)],'por-d050':[(.12,0,.95,.45),(.1,.9,.75,1)],'geo-d017':[(0,0,.3,1),(.3,0,.72,.3),(.3,.9,1,1)],'geo-d044':[(0,.19,.13,1),(.87,.19,1,1),(.1,.8,.9,1)],'geo-d065':[(0,.43,1,1)],
 'ing-d046':[(0,.84,.1,1),(.1,.96,1,1),(.9,.84,1,1),(.215,.83,.29,.88),(.37,.83,.43,.88),(.48,.83,.61,.88)],'ing-d050':[(0,.84,.15,1),(.15,.97,1,1),(.85,.84,1,1),(.42,.79,.56,.84)],'his-d012':[(0,.62,.12,1),(.12,.92,1,1),(.93,.5,1,1)],'his-d018':[(.19,.75,.74,1)],'his-d032':[(.35,0,.65,.7),(.33,0,.672,.655)],'his-d035':[(.34,.6,.625,.85),(.86,.6,1,.85)],
 'his-d036':[(0,.55,1,1)],'his-d044':[(0,.94,1,1)],'his-d056':[(0,.56,1,1)],'his-d059':[(0,.6,1,1)],'his-d061':[(0,.68,.18,1),(.18,.9,.82,1),(.82,.68,1,1)]})
T.update({i:cena(i,liso=v) for i,v in CENAS.items()}); T['qui-d044']=lambda d:limpa(d,fundo_de('qui-d044'),f(d,0,.45,1,1),[f(d,0,.45,.13,1),f(d,0,.84,1,1),f(d,.86,.45,1,1)],sobra=75)
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as x: list(x.map(lambda i:salva(i,T[i](abre(i))),sys.argv[1:] or T))
