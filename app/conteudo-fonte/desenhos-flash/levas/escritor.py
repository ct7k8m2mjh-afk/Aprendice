# por-d083: virado no espelho, para a peça amarela, cheia de quinas, não lembrar a letra E; o vão de baixo dela foi fechado, porque virada lembrava um 3; a mesa, cortada pela borda da imagem, é fechada.
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from borda import fecha_borda
r=np.array(Image.open('por-d083.png').convert('RGB')).astype(float)[:,::-1]; H,W=r.shape[:2]; K=4; e=4.1875; fio=np.median(r[r.sum(2)<130],0)
pt=lambda q:[((400+x/e)*K,(530+y/e)*K) for x,y in q]
def pol(q): m=Image.new('L',(W*K,H*K)); ImageDraw.Draw(m).polygon(pt(q),fill=255); return np.array(m.resize((W,H),Image.LANCZOS))/255.
def tra(q,w=4.4): m=Image.new('L',(W*K,H*K)); ImageDraw.Draw(m).line(pt(q),fill=255,width=round(w*K),joint='curve'); return np.array(m.resize((W,H),Image.LANCZOS))/255.
pele=(r[...,0]>150)&(r[...,2]>88)&(r[...,2]<158)&(r[...,0]-r[...,2]>45); l,n=nd.label(pele); t=np.bincount(l.ravel()); pele=np.isin(l,np.nonzero(t>60)[0]) &(l>0); mao=nd.gaussian_filter(nd.binary_dilation(pele,iterations=5).astype(float),.7)
frente=np.median(r[640:660,480:520].reshape(-1,3),0); lado=np.median(r[640:660,433:446].reshape(-1,3),0); o=r.copy()
yy,xx=np.mgrid[:H,:W]; xo=np.interp(np.arange(W),[0,408,436.3,464.7,505,W],[0,408,425,456.5,505,W]); q_=np.stack([nd.map_coordinates(r[...,i],[yy,np.broadcast_to(xo,(H,W))],order=1) for i in range(3)],-1); be=np.clip((yy-603)/1.,0,1)*(yy<722)*(xx>408)*(xx<505); o=r*(1-be[...,None])+q_*be[...,None]
def mis(o,c,m): return o*(1-m[...,None])+np.array(c)*m[...,None]
F=pol([(270,90),(534,90),(534,440),(270,462)]); S=pol([(272,90),(272,505),(152,470),(152,228)]); o=mis(o,lado,S*(1-mao)); o=mis(o,frente,F*(1-mao))
for q in([(271,92),(271,300),(271,505)],[(152,222),(152,350),(152,500)]): o=mis(o,fio,tra(q)*(1-mao))
am=(o[...,0]-o[...,2]>75)&(o[...,0]>110)&(yy>380)&(yy<730)&(xx>405)&(xx<620)&(o[...,2]<95); am=nd.binary_closing(am,iterations=1)&(o[...,0]>95)&~nd.binary_dilation(pele,iterations=1); L_=(o@[.3,.59,.11])/ (frente@[.3,.59,.11]); w_=nd.gaussian_filter(am.astype(float),.5)[...,None]; o=o*(1-w_)+np.clip(L_[...,None]*np.array([74,168,150.]),0,255)*w_
Image.fromarray(fecha_borda(o,lados='b',f=14,raio=1).clip(0,255).round().astype('uint8')).save('por-d083-c.png')
