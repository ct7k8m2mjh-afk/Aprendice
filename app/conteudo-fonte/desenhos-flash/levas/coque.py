# por-d072: o contorno do coque tinha uma falha; o arco que falta sai do círculo ajustado às duas pontas boas, com a cor e a espessura do próprio fio.
import numpy as np
from PIL import Image
r=np.array(Image.open('por-d072.png').convert('RGB')).astype(float); roxo=np.array([138,63,209.]); f=np.abs(r-r[372,655]).sum(2)<60
E=[]
for y in range(345,363): x=655; E.append((y,next(x for x in range(655,600,-1) if not f[y,x])+.5))
for x in range(606,619): E.append((next(y for y in range(400,360,-1) if not f[y,x])+.5,x))
E=np.array(E,float); A=np.c_[E,np.ones(len(E))]; s=np.linalg.lstsq(A,(E**2).sum(1),rcond=None)[0]; cy,cx=s[0]/2,s[1]/2; R=np.sqrt(s[2]+cy*cy+cx*cx); print('círculo',cy,cx,R,'resto',np.abs(np.hypot(E[:,0]-cy,E[:,1]-cx)-R).max())
Y,X=np.mgrid[:r.shape[0],:r.shape[1]]; d=R-np.hypot(Y-cy,X-cx); z=np.clip(np.minimum.reduce([Y-359.,382-Y,X-614.,640.-X])/2,0,1)
fio=np.array([48,14,42.]); cab=r[366,612]; a=np.clip(d+.5,0,1); b=np.clip(d-3.0,0,1); n=r[372,655]*(1-a)[...,None]+a[...,None]*(fio*(1-b)[...,None]+cab*b[...,None]); m=(z*(d<7)*(d>-4))[...,None]; o=r*(1-m)+n*m
Image.fromarray(o.round().astype('uint8')).save('por-d072-c.png')
