# his-d075: de fora, o vitral só mostra cor com luz por trás (foto e texto da pesquisa). A porta escura fica acesa por dentro, e a luz chega ao chão
# diante dela. Entrada: his-opaca.webp (o recorte já fechado por fecha.py)
import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.array(Image.open('his-opaca.webp').convert('RGBA')).astype(float); H,W=a.shape[:2]; yy,xx=np.mgrid[:H,:W]; c=a[...,:3]
alvo=np.array([78,74,64.]); perto=np.sqrt(((c-alvo)**2).sum(-1))<22; l,n=nd.label(perto&(yy>760)&(yy<1075)&(xx>330)&(xx<520)); t=np.bincount(l.ravel()); t[0]=0; porta=np.isin(l,np.where(t>60)[0]); porta=nd.binary_closing(porta,iterations=1)
print('porta',porta.sum(),[ (s.start,s.stop) for s in nd.find_objects(porta.astype(int))[0]])
m=nd.gaussian_filter(porta.astype(float),.6)[...,None]; y0,y1=np.where(porta.any(1))[0][[0,-1]]; k=np.clip((yy-y0)/(y1-y0),0,1)[...,None]; luz=np.array([236,176,84.])*(1-k)+np.array([255,222,140.])*k
l,_=nd.label(porta); t=np.bincount(l.ravel()); t[0]=0
meio=porta&(xx>352)&(xx<470); vao=np.zeros_like(porta)
for y in range(y0,y1+1):
    xs=np.where(meio[y])[0]
    if len(xs): vao[y,xs[0]:xs[-1]+1]=True
porta&=vao; m=nd.gaussian_filter(porta.astype(float),.6)[...,None]
# o contorno do vão, fino como os outros, refeito inteiro (o de antes se perdia no escuro da porta)
an=nd.gaussian_filter((nd.binary_dilation(vao,iterations=3)&~vao&(yy<=y1)).astype(float),.7)[...,None]; c=c*(1-an)+np.array([45,30,25.])*an
a[...,:3]=c*(1-m)+luz*m; Image.fromarray(a.round().clip(0,255).astype('uint8')).save('his-d075.webp',lossless=True)
