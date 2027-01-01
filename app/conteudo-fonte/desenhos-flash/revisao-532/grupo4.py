# grupo4.py: consertos por programa do grupo 4 da revisão dos 532 desenhos (ferramentas em ferr.py, prova em prova.cjs).
# Uma função por desenho: recebe a matriz do webp do site e devolve a consertada. Uso: python3 grupo4.py [ids]; sem ids, faz todos.
import sys
from ferr import *

def gira(pts,c,g):
    "gira os pontos g graus no sentido anti-horário em volta de c"
    a=np.radians(g); return [(c[0]+(x-c[0])*np.cos(a)+(y-c[1])*np.sin(a),c[1]-(x-c[0])*np.sin(a)+(y-c[1])*np.cos(a)) for x,y in pts]
def arco(x,y,r,a0,a1): return [(x+r*np.cos(a),y-r*np.sin(a)) for a in np.radians(np.linspace(a0,a1,60))]
def leva(d,*pecas,atras=False):
    "tira todas as peças (pol,dx,dy) do lugar e só depois põe cada uma na posição nova"
    P=[(pedaco(d,q,0),x,y) for q,x,y in pecas]; L=[]
    for q,x,y in pecas: o=d[...,3]*mascara(d,q); yy,xx=np.where(o>4); L.append((xx.min()+x,yy.min()+y))
    for q,_,_ in pecas: tira(d,q)
    for (p,_,_),(x,y) in zip(P,L): cola(d,p,x,y,centro=False,atras=atras)
    return d
def solta(d,livre,fundo,traco=TRACO):
    "apaga o fundo liso (matriz livre) que encosta nas figuras; a borda dos contornos perde a mistura com a cor dele"
    f=np.array(fundo,float); v=np.array(traco,float)-f; beira=nd.binary_dilation(livre,iterations=2)&~livre&(d[...,3]>4); a=np.clip(((d[...,:3]-f)*v).sum(-1)/(v@v),0,1); a=np.where(a>.9,1,a)
    w=np.clip(a*2.5-1.3,0,1)[...,None]; d[...,:3]=np.where(beira[...,None],d[...,:3]*w+np.array(traco,float)*(1-w),d[...,:3]); d[...,3]=np.where(livre,0,np.where(beira,d[...,3]*a,d[...,3])); return d

def ing_d018(d):
    # ponteiro 7 graus dentro do verde (estava a 41): "por pouco" e não "com folga"
    c=(206.3,276); t=(48,28,12); cinza=(111,90,81); v=gira([(203.3,265.2),(302.6,167.2),(217.8,279.4)],c,34.5); dentro=gira([(204.3,266.3),(282.6,189),(282.9,190.7),(216.6,278.5)],c,34.5)
    forma(d,[(212,240),(300,158),(312,166),(246,262),(232,262)],(90,186,101),0); forma(d,arco(*c,30,-6,88)+arco(*c,10,88,-6),(237,227,222),0); risca(d,arco(*c,30.7,2,90),3.2,t); risca(d,[(206.5,236),(206.5,245)],3.4,t)
    forma(d,v,cinza,2.9,t); forma(d,bola(*c,14.8),cinza,2.9,t); forma(d,bola(*c,13.35),cinza,0); forma(d,dentro,cinza,0)
    # a sombra do chão era meio transparente e no escuro virava um anel vazio: sai, como nos outros desenhos de gente em pé
    from grupo0 import sombra
    return sombra(d)

def fs_d023(d):
    # quem sai do andador anda para o sol, e não para longe dele; a trilha encurta junto
    tira(d,[cx(335,372,382,410),cx(386,372,436,392)]); return leva(d,(cx(318,5,486,176),132,0),([(488,85),(627,85),(627,420),(437,420),(437,180),(488,180)],-125,0))

def fs_d032(d): return leva(d,([(292,8),(447,8),(447,126),(437,131),(428,165),(428,268),(292,268)],-8,54),atras=True)     # a árvore desce até a borda de trás da calçada

def fs_d012(d):
    # um encaixe só: some o segundo contorno, dentro da própria peça azul, e as bolinhas ficam inteiras
    azul=(97,180,224); forma(d,[(190,164),(268,164),(268,181),(270.5,186),(276,190),(282,191),(282,230),(276,231.5),(270.5,236),(268,241),(268,254),(190,254)],azul,0)
    for x,y in ((235,178.7),(206,208.4),(235.6,237.6),(277.3,208.4)): forma(d,bola(x,y,8.6),(239,230,190),0)
    for p in ([(270.15,160),(270.15,178),(271.5,182.7),(274,185.9),(278,188.1),(282,188.95),(286,188.1),(289,186.5)],[(270.15,262),(270.15,243.5),(271.5,239),(274,235.9),(278,233.3),(282,232.75),(286,233.5),(289,235)]): risca(d,curva(p),3.4,(52,31,13))
    return d

def fs_d009(d):
    # o DNA enrola para a direita: o prato da esquerda é simétrico, então basta espelhar o que pende do braço
    q=cx(10,95,180,328); p=d.copy(); p[...,3]*=mascara(d,q); tira(d,q); p=p[:,10:180][:,::-1]; return cola(d,p,10,0,centro=False)

def ing_d002(d):
    # a semana ganha o sétimo dia (o mês fica com 31) e o dia vazio do meio ganha a salada que faltava
    r=d[40:362,293:368].copy(); menino=d[:,372:].copy(); d=np.pad(d[:,:372],((0,0),(0,66+menino.shape[1]-4),(0,0))); tira(d,cx(345,40,368,362)); cola(d,r,345,40,centro=False); cola(d,menino,434,0,centro=False); return cola(d,pedaco(d,cx(196,149,236,181)),216,215)

def fs_d027(d):
    # o calçamento só existia num pedaço: sai, e a base da igreja fecha com a linha dela
    tira(d,[(0,366),(56,366),(56,388),(77.5,388),(77.5,387),(121,387),(121,388),(143,388),(143,387.2),(170,387.2),(170,408),(0,408)]); c=(88,76,52)
    for p in ([(57,368),(57,387),(77,387)],[(77,386),(121,386)],[(121,387),(142.5,387)],[(142.5,386.2),(180,386.2)]): risca(d,p,1.7,c)
    return d

def fs_d047(d):
    # a parede ganha o contorno das escadas no lugar do fio amarelado
    c=(206,207,202)
    for q in (cx(146,13,151,252),cx(146,13,521,18),cx(516,13,521,246)): troca(d,q,(221,211,175),c,45,70,sombra=False)
    tira(d,[(138,5),(530,5),(530,246),(521.4,246),(521.4,13.6),(146,13.6),(146,250),(138,250)]); return risca(d,[(146.8,250.5),(146.8,14.4),(520.6,14.4),(520.6,246)],2,(40,42,36))

def ing_d072(d):
    # os dois andam para o mesmo lado: o da direita vira para a esquerda e vai atrás; o da bola segura o guarda-chuva sozinho
    pe=[(89,398.5),(96.7,392.3),(104.5,398.5),(100,405),(94,410.8),(81,412),(81,405.5)]; pe2=[(193.4-x if x<104 else 92,y) for x,y in pe]; corpo=[(118,276.5),(126,274),(136,272),(146,271),(148,273.5),(160,274.5),(162,300),(162,412),(112,412),(104,396),(96.8,394),(103,383),(103,342),(105.5,338),(105.5,328),(100,327),(99.2,320),(103,310),(112,300),(117,296)]
    p=d.copy(); p[...,3]*=mascara(d,[corpo,pe2]); esq=d.copy(); esq[...,3]*=mascara(d,pe); braco=p.copy(); braco[...,3]*=mascara(d,[(133,333),(147,333),(152,360),(150,372),(143.5,372),(143,357),(140.5,350),(134.5,345)])
    troca(p,cx(138.5,358,142.5,366),(59,99,79),(64,102,130),32,48)
    tira(d,[corpo,cx(99.2,312,107,342),cx(97.6,323,107,342),[(90,399),(97.5,392),(101,384),(107,380),(112,392),(112,413),(80,413),(80,404)]]); cola(d,esq,0,0,centro=False); risca(d,[(98.6,317),(98.2,323),(96.9,330)],1.3,(96,60,40))
    tira(d,[(121,277),(136,273),(147,271.6),(152,271.6),(157,273.2),(157,279),(121,279)]); forma(d,[(118,268),(150,266),(150,271.2),(135,272.4),(119.5,276.2)],cor(d,120,262),0)
    cola(p,transforma(braco[330:374,130:154],ang=-4,espelha=True),101.5,343,atras=True); q=np.zeros_like(d); cola(q,p[262:414,80:164][:,::-1],269-164,262,centro=False); return cola(d,q,0,0,centro=False,atras=True)

def ing_d028(d):
    # o céu entra dentro da mesma moldura arredondada, atrás de tudo: as copas deixam de parecer aparadas no vazio
    arc=curva([(16,169),(18.8,152),(22.3,137),(30,110),(40,88.5),(50,72.5),(70,50.5),(100,33.5),(142,21),(210,9.5),(280,5),(350,5.5),(417,12),(440,16),(478,28),(500,42),(530,70),(550,98),(565,125),(568.6,134),(573,147),(576,159)])
    c=np.zeros_like(d); forma(c,arc+[(560,300),(40,300)],(199,231,245),0); risca(c,arc,1,(150,140,110)); return cola(d,c,0,0,centro=False,atras=True)

def ing_d056(d):
    # as pedras acabam em contorno irregular e fechado, e não em corte reto de quadro
    b=[(30,237.5),(23,250),(25,266),(16,284),(19,303),(12,322),(15,345),(26,361),(31,378),(47,388),(62,402),(86,400),(110,408.5),(141,404),(173,409),(206,403),(239,409),(271,404),(301,409),(341,404),(373,409),(406,403),(431,405),(453,394),(468,382),(477,365),(490,352),(491,331),(499,313),(493,291),(501,269),(496,247),(500,229),(493,217)]
    tira(d,[b[:12]+[(62,420),(0,420),(0,200),(30,200)],b[10:25]+[(468,420),(62,420)],b[24:]+[(493,200),(513,200),(513,420),(468,420)]]); return risca(d,b,2.2,(48,28,18))

def ing_d038(d):
    # a chuva deixa de ser uma cortina cinza: ficam só os riscos, que agora chegam também acima do casal
    fundo=np.array([164,177,182.]); M=mascara(d,cx(127,84,315,288.6))>.5; L=d[...,:3].mean(-1); tinta=d[...,:3]-L[...,None]-(fundo-fundo.mean()); lab,_=nd.label(M&(np.sqrt((tinta**2).sum(-1))<15)&(L>112)&(L<242)); grama=d[289:292,100:330].copy()
    solta(d,((lab==lab[150,220])|(lab==lab[284,282]))&~nd.binary_dilation((L<100)&(d[...,3]>200)),fundo); d[289:292,100:330]=grama; tira(d,[cx(124,88.5,136,205.6),cx(305,88.5,316,198)]); lab,n=nd.label(d[...,3]>8)
    for k,t in enumerate(nd.sum_labels(np.ones_like(lab),lab,range(1,n+1)),1):
        if t<14: d[lab==k,3]=0
    cheio=nd.binary_dilation(d[...,3]>30,iterations=5); r=np.random.default_rng(3)
    for k,x in enumerate(np.arange(128,335,13)):
        for y in np.arange(97+(k*23)%38,285,38):
            n=r.uniform(15,22); p=[(x+r.uniform(-2,2),y),(x-n*.2,y+n)]
            if not (cheio&(mlinha(d,p,3)>.3)).any(): risca(d,p,2.3,(92,122,140))
    return d

def alisa(d,pol,tom=(214,211,201),linha=(150,152,144)):
    "pinta de um tom só uma figura cinza manchada e meio transparente, guardando as linhas dela"
    M=mascara(d,pol)>.5; L=d[...,:3].mean(-1); v=M&(d[...,3]>60)&(L>120); miolo=nd.binary_erosion(v,iterations=4)&(L>190); i=nd.distance_transform_edt(~miolo,return_distances=False,return_indices=True); base=nd.median_filter(L[tuple(i)],17)
    k=np.clip((base-L-9)/45,0,1)*(d[...,0]-d[...,2]<34); a=d[...,3]; s=a>45
    some=nd.binary_dilation(M&nd.binary_erosion(s,iterations=2)&(a<238),iterations=6)&M&(v|(a<200)); liso=np.clip((nd.gaussian_filter(s.astype(float),1.1)-.5)*2+.5,0,1)     # onde a figura sumia: fica cheia e ganha a linha de fora
    k=np.where(some,np.maximum(k,np.clip(2.3-nd.distance_transform_edt(s),0,1)),k)[...,None]; v|=some
    d[...,:3]=np.where(v[...,None],np.array(tom,float)*(1-k)+np.array(linha,float)*k,d[...,:3]); d[...,3]=np.where(some,liso*255,a); return d
def fs_d019(d):
    # árvore, casa e nuvem ficam de um cinza só, sem emenda nem sobra amarela; a madeira da cadeira perde as manchas cinza
    troca(d,[(344,166),(361,168),(354,251),(341,251),(347,205)],(150,142,122),(180,117,54),42,70,sombra=False)
    for q in ([(8,18),(206,18),(206,190),(172,215),(176,250),(172,272),(196,276),(192,318),(8,318)],cx(308,6,508,122),[(362,120),(542,120),(542,320),(436,320),(437,300),(426,283),(436,275),(436,262),(400,258),(366,262)]): alisa(d,q)
    return d

def fs_d037(d):
    # saem os hashis fincados na tigela: cada uma já segura o seu par
    t=(50,28,8); verde=cor(d,380,182); pele=cor(d,350,180); beira=cor(d,343,195,1); mac=pedaco(d,[(339,203.5),(342,199.6),(347,197.4),(353,196.6),(353,206.6),(339,206.6)],0)[:,::-1]
    forma(d,[(359,160.5),(366,158),(388,160),(388,164),(384.5,184.5),(371.5,190)],verde,0); forma(d,[(354,168),(361.5,171),(370,187),(364,188.6),(354,188.8)],pele,0); tira(d,[(355,190),(372,189.5),(383,187),(383,198),(371,194.3),(355,192)])
    forma(d,[(352,194),(362,195),(371,197.5),(371,200),(366.5,201.5),(366.5,206.8),(352,206.8)],beira,0); cola(d,mac,351,197,centro=False)
    risca(d,[(359.6,165),(362.5,173),(371,189.5),(385.5,184.3)],1.9,t); risca(d,curva([(346,190.2),(352,190),(359,189),(365,188.2),(370,187)]),1.9,t); return risca(d,curva([(350,192.3),(360,193.1),(370,195.2),(378,198.3)]),1.9,t)

def ing_d010(d):
    # os flocos eram bege e falhados: ficam azuis, como neve, e somem os respingos amarelados sobre o chão branco
    lab,n=nd.label(d[...,3]>12); az=(112,164,196)
    for k,(sy,sx) in enumerate(nd.find_objects(lab),1):
        h,w=sy.stop-sy.start,sx.stop-sx.start; m=lab==k
        if sy.stop>200 or h>34 or w>34: continue
        if max(h,w)<11: x,y=(sx.start+sx.stop-1)/2,(sy.start+sy.stop-1)/2; d[m,3]=0; forma(d,bola(x,y,2.7),(226,243,251),1.3,az)
        else: d[m,:3]=az; d[m,3]=np.clip(d[m,3]*1.25,0,255)
    for x,y in ((155.5,176),(118.7,192.7),(193,188),(287.7,178),(321.3,179.3),(405.7,210.3),(480,215.5)): tampa(d,bola(x,y,5),c=cor(d,round(x)+8,round(y)-1,1))
    return d

def ing_d048(d):
    # os dois ficam atrás de um balcão, com a balança em cima dele: o corpo não acaba mais no ar
    d=aumenta_tela(d,b=30); c=np.zeros_like(d); t=(58,26,12); forma(c,[(58,341),(426,341),(456,414),(28,414)],(232,198,150),2.4,t); forma(c,[(28,414),(456,414),(456,441),(28,441)],(205,164,112),2.4,t); return cola(d,c,0,0,centro=False,atras=True)

def ing_d067(d):
    # a frente da mesa é fechada: some o vazio onde faltavam as pernas dos dois
    return forma(d,cx(51.5,362.2,314.5,396),(170,116,70),2.4,(38,14,4))

TODOS={k.replace('_','-'):v for k,v in list(globals().items()) if k[:3] in ('fs_','ing') and callable(v)}
if __name__=='__main__':
    for i in sys.argv[1:] or TODOS: salva(i,TODOS[i](abre(i))); print(i)
