# bio-d068: a fibra tinha um segundo núcleo, vazio, que contradiz a ideia (o mesmo fiozinho em todos); no lugar dele vão as listras do outro lado da fibra, espelhadas pelo eixo dela.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('bio-d068.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; k=1024/654
cx,cy=(1875-1320)*k,308*k; lil=(r[...,2]>185)&(r[...,0]>190)&(r[...,1]<215)&(np.hypot(X-cx,Y-cy)<50); m=nd.binary_dilation(nd.binary_fill_holes(lil),iterations=9)
A=np.array([584.5,668.6]); B=np.array([931.9,536.1]); u=(B-A)/np.hypot(*(B-A)); s=(X-A[0])*u[0]+(Y-A[1])*u[1]; px,py=A[0]+s*u[0],A[1]+s*u[1]; nx,ny=X-px,Y-py; c_=np.maximum(np.hypot(nx,ny),1e-6); f_=np.clip((c_-13)/c_,0,1); RX,RY=px-nx*f_,py-ny*f_ # espelho pelo eixo, 13 px para dentro, longe do contorno
S=np.stack([nd.map_coordinates(r[...,i],[RY,RX],order=1,mode='nearest') for i in range(3)],-1); cor=np.array([250,118,96.]); ruim=nd.binary_dilation((S[...,0]<150),iterations=1); S[ruim]=cor; w=nd.gaussian_filter(m.astype(float),1)[...,None]; o=r*(1-w)+S*w; Image.fromarray(o.round().astype('uint8')).save('bio-d068-c.png')
