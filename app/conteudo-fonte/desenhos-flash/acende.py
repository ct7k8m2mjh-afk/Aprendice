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
a[...,:3]=c*(1-m)+luz*m; # o homem mostra a escala: com 46 px em 392 a igreja parecia baixa (8 homens de altura), e a pergunta fala em grande altura. Ele sai, o vão e o chão
# se fecham atrás, e volta com menos da metade do tamanho, diante da porta
o=np.array(Image.open('his-opaca.webp').convert('RGBA')).astype(float)[...,:3]; cx0,cx1,cy0,cy1=392,466,945,1090; y_,x_=yy[cy0:cy1,cx0:cx1],xx[cy0:cy1,cx0:cx1]; oc=o[cy0:cy1,cx0:cx1]
chao=np.median(o[1058:1066,385:391].reshape(-1,3),0); dd=np.where(y_[...,None]<1046,np.abs(oc-alvo),np.abs(oc-chao)).sum(-1); h=dd>np.where(y_<1046,60,110); h[(y_>=1044)&(y_<=1054)]&=False
l,_=nd.label(nd.binary_closing(h,structure=np.ones((13,1)))|h); t=np.bincount(l.ravel()); t[0]=0; h=np.isin(l,np.where(t>250)[0]); h=nd.binary_fill_holes(h); corpo=np.dstack([oc,nd.gaussian_filter(h.astype(float),.5)*255])
fundo=a.copy(); faixa=slice(389,467); col=fundo[:,388].copy()
for y in range(cy0,1100):
    if y<=y1-3: fundo[y,faixa,:3]=np.where(vao[y,faixa][:,None],luz[y,0],fundo[y,faixa,:3])
    else: fundo[y,faixa]=col[y]
e=.42; hm=Image.fromarray(corpo.round().clip(0,255).astype('uint8')); hm=hm.resize((round(hm.width*e),round(hm.height*e)),Image.LANCZOS); im=Image.fromarray(fundo.round().clip(0,255).astype('uint8')); im.alpha_composite(hm,(round(424-hm.width/2),1072-hm.height)); im.save('his-d075.webp',lossless=True); print('homem',hm.size)
