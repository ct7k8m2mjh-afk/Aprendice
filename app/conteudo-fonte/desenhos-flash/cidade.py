# geo-d033 sem o globo (o planeta embaixo da cidade entregava "Cidade global"). Montado com peças de desenhos já aprovados, sem gerar:
# as torres de vidro de geo-d032 (multinacionais), o prédio de colunas e as moedas de geo-d038 (bolsa).
# Entradas: os originais de geo-d032 (b32.png) e de geo-d038 sem o fundo (chave.py); grava novo-geo-d033.webp.
from PIL import Image
import numpy as np
from scipy import ndimage as nd
from PIL import ImageDraw
def chave(f,fundo_de=(slice(0,40),slice(0,40))):
    r=np.array(Image.open(f).convert('RGB')).astype(float); b=np.median(r[fundo_de].reshape(-1,3),0); d=np.sqrt(((r-b)**2).sum(-1)); a=np.clip((d-22)/48,0,1)
    c=np.where(a[...,None]>.02,(r-(1-a[...,None])*b)/np.maximum(a[...,None],.02),r).clip(0,255); return np.dstack([c,a*255]).astype('uint8')
t=chave('b32.png'); Y,X=np.mgrid[:t.shape[0],:t.shape[1]]
fora=(X<702)|(X>956)|((X<807)&(Y>581))|((X>=807)&(X<=921)&(Y>586))|((X>921)&(Y>586-(X-921)*.17))|((X<704)&(Y>530)&(Y<582)&(X<702)); t[fora,3]=0; torres=Image.fromarray(t[80:590,700:960])
# o chão da parede do lado, que no original encostava na calçada, ganha o contorno
z=torres.resize((torres.width*4,torres.height*4),Image.LANCZOS); ImageDraw.Draw(z).line([(221*4,505*4),(255.5*4,499.5*4)],fill=(43,39,34,255),width=9); ImageDraw.Draw(z).line([(255.2*4,48*4),(255.2*4,499.5*4)],fill=(43,39,34,255),width=9); torres=np.array(z.resize(torres.size,Image.LANCZOS)); m_=torres[...,3]>90; torres[~nd.binary_dilation(nd.binary_opening(m_,structure=np.ones((4,4))),iterations=1),3]=0; torres[:,258:,3]=0; torres=Image.fromarray(torres)
m=chave('bruto.png'); banco=Image.fromarray(m[66:378,134:480].copy()); k=.84; banco=banco.resize((round(banco.width*k),round(banco.height*k)),Image.LANCZOS)
moedas=[Image.fromarray(m[y0:y1,x0:x1]) for x0,y0,x1,y1 in ((395,424,475,478),(492,426,571,484),(572,466,648,544))]
W,H=590,545; im=Image.new('RGBA',(W,H)); im.alpha_composite(torres,(10,14)); im.alpha_composite(banco,(W-10-banco.width,H-10-banco.height))
for p,(x,y) in zip(moedas,((308,196),(398,142),(488,70))): im.alpha_composite(p,(x,y))
bb=im.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox(); im=im.crop(bb); f=Image.new('RGBA',(im.width+20,im.height+20)); f.paste(im,(10,10)); f=f.resize((round(f.width*420/f.height),420),Image.LANCZOS); f.save('novo-geo-d033.webp',quality=90,method=6); print(f.size)
