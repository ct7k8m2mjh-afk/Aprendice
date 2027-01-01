# bio-d069: os pontinhos dourados paravam embaixo do limite e sumiam no cartão; cada um ficou 1,5 vez maior, e três de cada vaso (cópias deles) passam do limite e chegam às primeiras células.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('bio-d069.png').convert('RGB')).astype(float); H,W=r.shape[:2]; o=r.copy(); Z=1.5; R=9.2
ou=(r[...,0]>170)&(r[...,1]>120)&(r[...,1]<190)&(r[...,2]<95); l,n=nd.label(ou); t=np.bincount(l.ravel()); P=[nd.center_of_mass(l==i) for i in range(1,n+1) if 40<t[i]<900]; P=[p for p in P if 340<p[0]<460]
def poe(y,x,y0,x0):
    Y,X=np.mgrid[:H,:W]; d=np.hypot(Y-y,X-x); m=d<R*Z+2; v=[nd.map_coordinates(r[...,i],[y0+(Y[m]-y)/Z,x0+(X[m]-x)/Z],order=1) for i in range(3)]; a=np.clip(6.9*Z-d[m]+.5,0,1)[:,None]; o[m]=o[m]*(1-a)+np.stack(v,1)*a
for lado in(0,1):
    Q=[p for p in P if (p[1]>W/2)==bool(lado)]; cx=np.mean([p[1] for p in Q]); topo=min(p[0] for p in Q); b=Q[0]
    for y,x in Q: poe(y,x,y,x)
    for dx,dy in(((-23,-38),(18,-38),(-6,-65)),((-19,-36),(30,-36),(-5,-64)))[lado]: poe(topo+dy,cx+dx,*b)
Image.fromarray(o.round().clip(0,255).astype('uint8')).save('bio-d069-c.png')
