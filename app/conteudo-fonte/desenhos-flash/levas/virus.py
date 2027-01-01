# bio-d072: o vírus, que virava uma bolinha no cartão, ficou 1,2 vez maior no mesmo canto vazio.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
im=Image.open('bio-d072.png').convert('RGB'); r=np.array(im).astype(float); H,W=r.shape[:2]; f=np.median(r[:10].reshape(-1,3),0); d=np.abs(r-f).sum(2)>70; l,n=nd.label(nd.binary_dilation(d,iterations=3)); s=min((q for q in nd.find_objects(l) if (q[0].stop-q[0].start)>120),key=lambda q:q[1].start+q[0].start); print(s,(H,W))
y0,y1,x0,x1=s[0].start-3,s[0].stop+3,s[1].start-3,s[1].stop+3; P=im.crop((x0,y0,x1,y1)); z=1.2; P=P.resize((round(P.width*z),round(P.height*z)),Image.LANCZOS); o=im.copy(); o.paste(tuple(int(v) for v in f),(x0,y0,x1,y1)); nx=x0-32; ny=(y0+y1)//2-P.height//2; Q=np.array(P).astype(float); m=(np.abs(Q-f).sum(2)>40); lm,nm=nd.label(m); m=lm==np.argmax(np.bincount(lm.ravel())[1:])+1; m&=nd.binary_dilation(nd.binary_opening(m,iterations=4),iterations=6); m=nd.gaussian_filter(nd.binary_dilation(m,iterations=2).astype(float),.8)[...,None]; A=np.array(o).astype(float); h,w=Q.shape[:2]; A[ny:ny+h,nx:nx+w]=A[ny:ny+h,nx:nx+w]*(1-m)+Q*m; Image.fromarray(A.round().astype('uint8')).save('bio-d072-c.png')
