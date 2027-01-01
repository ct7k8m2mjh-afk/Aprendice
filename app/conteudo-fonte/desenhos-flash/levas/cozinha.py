# por-d074: parede, bancada e forno saíram em lilás, a cor do cartão; só o matiz mudou para bege, com a mesma luz e a mesma sombra.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('por-d074.png').convert('RGB')).astype(float); fundo=np.median(r[:12].reshape(-1,3),0); fora=np.abs(r-fundo).sum(2)<70
l,n=nd.label(fora); fora=l==l[3,3]; dentro=nd.distance_transform_edt(~fora)>4
y=r@[.299,.587,.114]; cb=(r[...,2]-y)*.564; cr=(r[...,0]-y)*.713; c=np.hypot(cb,cr); h=np.degrees(np.arctan2(cr,cb))
m=dentro&(cb>1)&(cr>-1)&(h>-10)&(h<88)&(y>45)&(c>2); w=(nd.gaussian_filter(m.astype(float),.6)*dentro)[...,None]
nb=-c*.62; nr=c*.26; N=np.stack([y+nr/.713,0*y,y+nb/.564],2); N[...,1]=(y-.299*N[...,0]-.114*N[...,2])/.587; o=r*(1-w)+N*w
Image.fromarray(o.round().clip(0,255).astype('uint8')).save('por-d074-c.png')
