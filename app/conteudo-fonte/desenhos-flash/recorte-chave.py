# tira o fundo de chave (verde 'v' ou magenta 'm') sem deixar o miolo meio transparente
# fundo = perto da cor da chave (em qualquer lugar) + sombra da chave que encosta nele; borda de 3 px: alfa pela mistura com a cor de dentro mais próxima
import sys,os,json
import numpy as np
from PIL import Image
from scipy import ndimage
from concurrent.futures import ProcessPoolExecutor
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D); from cenas import C
os.makedirs(D+'/limpo',exist_ok=True)
SUAVE={'ing-d091'}
BOLSO={'qui-d062':.3,'ing-d077':.3,'geo-d067':.3,'his-d070':.3,'mat-d061':.1}   # desenhos com restinho da chave preso entre traços (achado do revisor)
def fonte(i):
    for p in (f'refeito/{i}.t.png',f'refeito/{i}.png',f'bruto/{i}_e.png',f'bruto/{i}.png'):
        if os.path.exists(f'{D}/{p}'): return p
def sem_puros(a):
    rgb=a[...,:3]; br=np.clip((rgb.min(-1)-238)/17,0,1)[...,None]; rgb=rgb*(1-br)+np.array([252,250,245])*br
    pr=np.clip((24-rgb.max(-1))/24,0,1)[...,None]; return rgb*(1-pr)+np.array([43,39,34])*pr
def um(i):
    p=fonte(i); o=np.asarray(Image.open(f'{D}/{p}').convert('RGB')).astype(float)
    bg=np.median(np.concatenate([o[:6].reshape(-1,3),o[-6:].reshape(-1,3),o[:,:6].reshape(-1,3),o[:,-6:].reshape(-1,3)]),0)
    d=np.sqrt(((o-bg)**2).sum(-1)); core=d<42
    lab,n=ndimage.label(core); t=ndimage.sum(core,lab,range(1,n+1)); core=np.isin(lab,np.nonzero(t>=25)[0]+1)
    # sombra ou brilho da própria chave (mesmo matiz, mais escuro ou mais claro), só o que encosta no fundo
    s=(o@bg)/(bg@bg); res=np.sqrt(((o-s[...,None]*bg)**2).sum(-1)); som=(res<34)&(s>.5)&(s<1.12)
    lab,n=ndimage.label(core|som); k=np.unique(lab[core]); ext=np.isin(lab,k[k>0])&~core
    ab=ndimage.binary_opening(ext,iterations=3); ab=ndimage.binary_dilation(ab,iterations=4)&ext; sombra=int(ab.sum()); core|=ab
    # quanto da cor da chave há em cada pixel (excesso do canal da chave): traço escuro, creme e cores comuns dão 0; o fundo dá 1
    def exc(c): return c[...,1]-np.maximum(c[...,0],c[...,2]) if C[i][0]=='v' else np.minimum(c[...,0],c[...,2])-c[...,1]
    e=np.clip((exc(o)-6)/(exc(bg)-6),0,1); fg=~core; borda=fg&ndimage.binary_dilation(core,iterations=4)
    # bolsos: restinhos da chave presos entre traços (pequenos demais para entrar no fundo)
    bl,n=ndimage.label((e>BOLSO.get(i,9))&fg&~borda); bt=ndimage.sum(np.ones_like(e),bl,range(1,n+1)); bolso=ndimage.binary_dilation(np.isin(bl,np.nonzero(bt<=500)[0]+1),iterations=2)&fg; borda|=bolso
    global NB; NB=[int(x) for x in sorted(bt)[-4:]]
    onde=fg if i in SUAVE else borda   # nos desenhos com luz difusa (sem contorno), a mistura vale em toda parte
    al=np.where(onde,1-e,fg.astype(float)); al[al<.05]=0; al[al>.95]=1
    a1=np.maximum(al,.05)[...,None]; cor=np.where((onde&(al<1))[...,None],np.clip((o-(1-a1)*bg)/a1,0,255),o)
    if i=='his-d069': luz=(e>.03)&(e<1)&~borda|((al<1)&(ndimage.uniform_filter(e,15)>.05)&(o.min(-1)>60)); cor[luz]=np.array([255,240,200.])
    if i=='his-d069': lim=np.minimum(cor[...,0]*.97,(cor[...,0]+cor[...,2])/2+16); q=(cor[...,1]>lim)&(cor[...,0]>150)&(cor[...,2]>120); cor[...,1][q]=lim[q]  # verde da luz
    lab,n=ndimage.label(al>0); t=ndimage.sum(al>0,lab,range(1,n+1)); al[np.isin(lab,np.nonzero(t<=14)[0]+1)]=0
    # sobra da chave na cor (reflexo no traço): puxa o canal da chave para o máximo dos outros só na borda de 5 px
    b5=ndimage.binary_dilation(core,iterations=6)&(al>0)
    if C[i][0]=='v': g=cor[...,1]; lim=np.maximum(cor[...,0],cor[...,2]); cor[...,1]=np.where(b5&(g>lim+6),lim+3,g)
    else:
        m=np.minimum(cor[...,0],cor[...,2]); ex=np.clip(m-cor[...,1]-14,0,None)*b5*(cor[...,2]>cor[...,1]+14)
        cor[...,0]-=ex*.9; cor[...,2]-=ex*.9
    cor=sem_puros(cor); A=np.dstack([np.clip(cor,0,255),al*255]).round().astype('uint8'); A[al==0]=0
    ys,xs=np.nonzero(al>0); mg=round(.02*max(np.ptp(xs),np.ptp(ys))); im=Image.fromarray(A,'RGBA').crop((xs.min()-mg,ys.min()-mg,xs.max()+1+mg,ys.max()+1+mg))
    if im.height>420: im=im.resize((round(im.width*420/im.height),420),Image.LANCZOS)
    if im.width>760: im=im.resize((760,round(im.height*760/im.width)),Image.LANCZOS)
    f=f'{D}/limpo/{i}.webp'; im.save(f,'WEBP',quality=86,method=6)
    a=np.asarray(im)[...,3]; return i,p,im.size,'bolsos',NB,'semi %.1f%%'%(100*((a>12)&(a<243)).sum()/(a>0).sum()),os.path.getsize(f)
if __name__=='__main__':
    ids=sys.argv[1:] or list(C)
    with ProcessPoolExecutor(8) as ex:
        for r in ex.map(um,ids): print(*r)
