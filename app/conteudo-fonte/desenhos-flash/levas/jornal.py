# por-d075: a página da esquerda saiu toda em branco, como se faltasse terminar; as tarjas da direita (sem letra) se repetem nela, espelhadas.
import numpy as np
from PIL import Image
r=np.array(Image.open('por-d075.png').convert('RGB')).astype(float); H,W=r.shape[:2]; o=r.copy(); Y,X=np.mgrid[:H,:W]
E=r[:,np.clip(2*512-X[0],0,W-1)]; papel=np.median(r[700:760,300:380].reshape(-1,3),0)
from scipy import ndimage as nd
T=(np.abs(E-papel).sum(2)>36)&(X>=186)&(X<486)&(Y>650)&(Y<850); l,n=nd.label(T); ok=[i+1 for i,q in enumerate(nd.find_objects(l)) if 12<q[0].stop-q[0].start<130 and q[1].stop-q[1].start>200]; T=np.isin(l,ok); print('tarjas',len(ok))
for dy in(-215,-105,5):
    f=np.roll(E,dy,0); m=np.roll(T,dy,0); o[m]=f[m]
Image.fromarray(o.round().astype('uint8')).save('por-d075-c.png')
