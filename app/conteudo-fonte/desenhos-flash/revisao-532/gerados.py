# gerados.py <pasta com his-d068.png e qui-d044.png do Higgsfield> <pasta de saída>: os dois desenhos gerados de novo em 01/01/2027.
# Acertos pequenos feitos no original; a redução é a de vinte/termina.py:
# O recorte do fundo é próprio (função recorte): o de sempre (levas/recorta.py) deixou fio verde no trigo e rosa na água. O chão de his-d068 ganha o contorno escuro dos outros desenhos.
#   his-d068: sai a letra que o gerador pôs no escudo (o pedido era escudo liso).
#     O guerreiro ganha túnica vermelha no lugar do peito nu (Xenofonte, Constituição dos Lacedemônios 11.3: a roupa de guerra era vermelha).
#   qui-d044: o brilho em riscos, que fazia a barra parecer tubo de vidro, vira metal fosco. As barras são o que ensina e estavam pequenas: das quatro geradas ficam três,
#     30% maiores, em ordem de desgaste. A primeira fica inteira, e a presilha acaba na quilha em vez de passar dela.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
E,S=sys.argv[1:3]
def his():
    a=np.array(Image.open(E+'/his-d068.png').convert('RGB')).astype(float); H,W=a.shape[:2]; y,x=np.mgrid[:H,:W]; cx,cy=581,388.3; r=np.hypot(x-cx,y-cy); an=np.arctan2(y-cy,x-cx); lum=a.sum(2)
    trigo=nd.binary_dilation((a[...,0]>205)&(y>440),iterations=3); K=[]                     # a linha redonda de dentro, medida no próprio desenho (fora de onde a letra e o trigo encostam)
    for g in np.radians([*range(-180,20,4),*range(160,180,4),80,84,100]):
        R=np.arange(78,92,.25); v=np.clip(330-nd.map_coordinates(lum,[cy+R*np.sin(g),cx+R*np.cos(g)],order=1),0,None)
        if v.sum()>0: K.append((g,(v*R).sum()/v.sum()))
    K=np.array(K); base=lambda t:np.stack([np.ones_like(t),np.cos(t),np.sin(t),np.cos(2*t),np.sin(2*t)],-1); c=np.linalg.lstsq(base(K[:,0]),K[:,1],rcond=None)[0]; print('linha do escudo, sobra',np.abs(base(K[:,0])@c-K[:,1]).max().round(2)); raio=base(an)@c
    m=(y>366)&~trigo; al=np.clip(raio-1.6-r,0,1)*nd.gaussian_filter(m.astype(float),.5); a=a*(1-al[...,None])+np.array([173,128,57.])*al[...,None]
    ang=np.degrees(an); arco=((ang>22)&(ang<70)|(ang>110)&(ang<158))&~trigo; al=np.clip(1.6-np.abs(r-raio),0,1)*arco; a=a*(1-al[...,None])+np.array([66,30,14.])*al[...,None]; return tunica(a)
def tunica(a):                                                # o guerreiro veio de peito nu, como no cinema; por baixo da capa o espartano usava túnica
    pele=np.array([240,175,135.]); fio=np.array([61,36,14.]); l,n=nd.label(np.abs(a-pele).max(2)<45); m=np.isin(l,[l[p] for p in ((310,490),(360,475)) if l[p]])
    y,x=np.mgrid[:a.shape[0],:a.shape[1]]; fora=np.hypot(x-581,(y-388)*.98)<97.5; dentro=nd.binary_fill_holes(nd.binary_closing(m,iterations=4))&~fora; beira=nd.binary_dilation(dentro,iterations=2); t=np.clip((a.sum(2)-fio.sum())/(pele.sum()-fio.sum()),0,1); t[nd.binary_erosion(dentro|fora,iterations=3)&dentro]=1
    beira&=~fora&((np.abs(a-pele).max(2)<140)|dentro); novo=fio+(np.array([156,34,36.])-fio)*t[...,None]; return np.where(beira[...,None],novo,a)
def qui():
    o=np.array(Image.open(E+'/qui-d044.png').convert('RGB')).astype(float); H,W=o.shape[:2]; y,x=np.mgrid[:H,:W]; fio=np.array([46,40,32.])
    barras=[(467,461,585,494),(599,463,703,491),(720,467,823,488),(839,464,929,485)]; presilhas=[(518,450,533,504),(644,451,659,504),(764,453,779,504),(876,449,891,502)]; bolhas=[(510,408,542,449),(638,418,672,449),(760,420,792,449),(870,411,902,445)]
    livres=[*range(587,597),*range(705,717),*range(826,837)]; muda=[450+int(np.argmin(np.diff(nd.gaussian_filter1d(o[450:492,c].sum(1),1.2)))) for c in livres]
    cima=np.median(o[455:465,livres].reshape(-1,3),0); baixo=np.median(o[484:489,livres].reshape(-1,3),0); quilha=np.median(o[489:512,588:597],1)
    yb=np.interp(np.arange(W),[456,460,464,480,497,*livres,842,870,885,899,910,922,935,944,960],[454,458,461,472,478,*muda,478,475,471,466.5,463.5,457.5,449,442,428.5]); t=np.clip(y-yb[None]+.5,0,1)[...,None]; limpo=cima*(1-t)+baixo*t; limpo[489:512]=quilha[:,None]
    for c in range(872,900): limpo[489:512,c]=nd.shift(quilha,(-.6*(c-872)/24,0),order=1,mode='nearest')      # o casco sem as peças; a quilha começa a subir na proa
    dif=np.abs(o-limpo).max(2); dentro=lambda b:(x>=b[0])&(x<b[2])&(y>=b[1])&(y<b[3])
    def peca(b,lim):
        m=nd.binary_opening(nd.binary_fill_holes((dif>lim)&dentro(b))); l,n=nd.label(m); q=np.bincount(l.ravel()); return (l>0)&(q[l]>12)
    suave=lambda m:np.clip(nd.gaussian_filter(m.astype(float),.55)*1.25,0,1)[...,None]
    tinta=o.copy(); r=o.copy(); P=[]
    for b,p,g in zip(barras,presilhas,bolhas):
        mb=peca(b,26); mp=nd.binary_fill_holes(dentro(p)&((o.sum(2)<380)|(y<494))); ferro=dentro((p[0]-1,p[1],p[2]+1,p[3])); mg=peca(g,16)
        met=mb&~ferro&(o.mean(2)>140)&(o[...,2]-o[...,0]>3); f=(y-b[1])/(b[3]-b[1]); tom=np.where((f<.33)[...,None],np.array([206,212,214.]),np.where((f>.76)[...,None],np.array([134,144,150.]),np.array([168,177,182.])))
        ms=nd.binary_closing(met,iterations=2)&mb&~ferro&(o.mean(2)>140); tinta[ms]=tom[ms]                      # metal fosco no lugar dos riscos de vidro
        fora=suave(nd.binary_dilation(mb|mp,iterations=3)|nd.binary_dilation(mg,iterations=2)); r=r*(1-fora)+limpo*fora
        if b in barras[:2]:                                                                                      # a primeira barra fica inteira, de quinas quase retas: é a nova; a segunda ganha a mesma quina do lado que ainda não se gastou
            um=b is barras[0]; d=np.hypot(np.clip(np.abs(x-(525.5 if um else 651))-(51 if um else 44.5),0,None),np.clip(np.abs(y-477)-(8.5 if um else 6.5),0,None))-7; d=np.where(um|(x>p[2]),d,99); k=np.clip(.5-d,0,1)[...,None]*~ferro[...,None]; l=np.clip(d+3.1,0,1)[...,None]; tinta=tinta*(1-k)+(tom*(1-l)+fio*l)*k; mb=(d<.2)|(mb&(x<=p[2])&(not um))
        if b is barras[3]:                                                                                       # a ponta fina e virada para cima lembrava um focinho: acaba antes, arredondada
            c=mb&((x<899)|(np.hypot(x-899,(y-475.5)*1.15)<7)); fim=c&~nd.binary_erosion(c,iterations=2)&(x>896); tinta=np.where(fim[...,None],fio,tinta); mb=c
        mp&=~((y>488)&((x<=p[0])|(x>=p[2]-1)))                                                                  # caroço de um ponto na quina de baixo da presilha
        P.append((mb|mp,mg))
    def poe(m,x0,pe,e,vira=False):                                                                                          # recorta a peça já gerada, aumenta e assenta: x0 é a esquerda, pe é a linha de baixo
        al=suave(m)[...,0]; ys,xs=np.nonzero(al>.02); c=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); q=np.dstack([tinta*al[...,None],al*255])[c[1]:c[3],c[0]:c[2]]; q=q[:,::-1] if vira else q; n=(round(q.shape[1]*e),round(q.shape[0]*e))
        q=np.dstack([np.array(Image.fromarray(q[...,i].astype('float32')).resize(n,Image.LANCZOS)) for i in range(4)]); w=np.clip(q[...,3:]/255,0,1); y0=pe-n[1]; r[y0:pe,x0:x0+n[0]]=np.clip(q[...,:3],0,255)*(w>0)+r[y0:pe,x0:x0+n[0]]*(1-w); return x0,n[0]
    for i,x0,bx in ((0,470,38),(1,638,38),(3,790,34)):                                                            # três barras maiores: inteira, roída e quase no fim; a terceira gerada sai
        _,w=poe(P[i][0],x0,496,1.3); poe(P[1][1]&((i>0)|(y>428)),x0+w//2+bx-14,438,1,i==1)
    return r
def recorte(r,fios,exc,lim,perto=3.2,contorno=None,semtraco=None,tambem=None,trigo=None):
    # cada pixel colado no fundo é uma mistura de duas cores: o fundo e uma cor do desenho (o traço, ou a de dentro mais próxima). Fica a cor do desenho, com a transparência da mistura
    e=np.concatenate([r[:8].reshape(-1,3),r[:,:8].reshape(-1,3)]); B=np.median(e,0); ex=exc(r); sujo=ex>lim; sujo|=tambem if tambem is not None else False; puro=(np.linalg.norm(r-B,axis=2)<34)|(ex>.8*exc(B[None,None])[0,0]); l,n=nd.label(puro); t=np.bincount(l.ravel()); miudo=puro&(t[l]<60); puro&=~miudo
    d=nd.distance_transform_edt(~puro); dm=nd.distance_transform_edt(~miudo) if miudo.any() else np.full(d.shape,99.); zona=((d<=perto)|(dm<=perto)|nd.binary_dilation(sujo))&~puro; limpo=(d>perto+.6)&(dm>perto+.6)&~nd.binary_dilation(sujo,iterations=2)
    _,(iy,ix)=nd.distance_transform_edt(~limpo,return_indices=True); viz=nd.median_filter(r,(3,3,1))[iy,ix]; K=[viz]+[np.broadcast_to(np.array(f,float),r.shape) for f in fios]; T,Q=[],[]
    for k in K: v=k-B; t_=np.clip(((r-B)*v).sum(2)/(v*v).sum(2),0,1); T.append(t_); Q.append(np.linalg.norm(r-(B+t_[...,None]*v),axis=2))
    if semtraco is not None:                                  # a água não tem traço: perto dela, longe do casco, só vale a cor dela
        m=(np.abs(viz-np.array(semtraco)).max(2)<45)&~nd.binary_dilation(limpo&(r.sum(2)<330),iterations=5)
        for q in Q[1:]: q[m]=999
    if trigo is not None: Q[-1][~nd.binary_dilation(limpo&(np.abs(r-np.array(trigo)).max(2)<30),iterations=9)]=999   # o amarelo só vale perto do trigo
    j=np.argmin(np.stack(Q),0); al=np.take_along_axis(np.stack(T),j[None],0)[0]; cor=np.take_along_axis(np.stack(K),j[None,...,None],0)[0]
    A=np.where(puro,0,np.where(zona,al,1.)); A[((dm<=perto)|sujo)&(d>perto)]=1; C=np.where(zona[...,None],cor,r)
    if contorno is not None:                                  # o chão não veio contornado como o resto: o traço escuro entra por dentro da borda dele
        chao=np.abs(viz-np.array(contorno)).max(2)<26; k=np.clip(3.6-d,0,1)*chao*(j==0); C=C*(1-k[...,None])+np.array(fios[0],float)*k[...,None]
    l,n=nd.label(A>.05); t=np.bincount(l.ravel()); A[(t[l]<40)]=0; C[A<=0]=0; o=Image.fromarray(np.dstack([C,A*255]).round().clip(0,255).astype('uint8')); return o.crop(o.getbbox())
h=his(); verdoso=(np.arange(h.shape[0])[:,None]<790)&(h[...,1]>.86*h[...,0])&(h[...,2]<.62*h[...,1])
recorte(h,[(61,36,14),(140,88,20),(245,190,62)],lambda q:q[...,1]-np.maximum(q[...,0],q[...,2]),4,contorno=(158,150,42),tambem=verdoso,trigo=(245,190,62)).save(f'{S}/his-d068.webp',lossless=True)
recorte(qui(),[(46,34,26)],lambda q:np.minimum(q[...,0],q[...,2])-q[...,1],8,semtraco=(160,222,247)).save(f'{S}/qui-d044.webp',lossless=True)
