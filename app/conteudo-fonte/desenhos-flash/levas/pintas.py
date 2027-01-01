# qui-d075: a cunha de asfalto na frente do caminhão, onde o sal ainda não caiu, vira neve na sombra.
# qui-d075 e por-d079: uma pinta solta do gerador em cada um (cinza na neve, branca na pedra) some na cor em volta.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def tira(i,esc):
    r=np.array(Image.open(i+'.png').convert('RGB')).astype(float); L=r.sum(2); med=nd.median_filter(L,25); m=(L<med-90) if esc else (L>med+90); l,n=nd.label(nd.binary_dilation(m)); o=r.copy(); k=0
    for j,s in enumerate(nd.find_objects(l),1):
        a=(l[s]==j); h,w=a.shape
        if h>11 or w>11: continue
        y0,y1,x0,x1=max(0,s[0].start-8),s[0].stop+8,max(0,s[1].start-8),s[1].stop+8; viz=r[y0:y1,x0:x1][~nd.binary_dilation(l==j)[y0:y1,x0:x1]]; 
        if viz.std(0).max()>7: continue
        o[s][nd.binary_dilation(a)]=np.median(viz,0); k+=1
    if i=='qui-d075':
        g=(r.sum(2)>130)&(r.sum(2)<300)&(r.max(2)-r.min(2)<26); lg,_=nd.label(g)
        for y,x in((326,352),(350,366)):
            v=lg==lg[y,x]
            if lg[y,x] and v.sum()<1500: w=nd.gaussian_filter(nd.binary_dilation(v).astype(float),.5)[...,None]; o=o*(1-w)+np.array([190,214,224.])*w; print('cunha',v.sum())
    print(i,'pintas',k); Image.fromarray(o.round().astype('uint8')).save(i+'-c.png')
tira('qui-d075',True); tira('por-d079',False)
