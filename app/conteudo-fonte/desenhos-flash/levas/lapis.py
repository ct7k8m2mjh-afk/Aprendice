# por-d076: o lápis de verdade saía cortado na borda da imagem; agora termina antes, num corte reto, fechado pelo contorno.
import numpy as np
from PIL import Image
r=np.array(Image.open('por-d076.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; f=np.median(r[300:380,:200].reshape(-1,3),0); k=1024/654
p0=np.array([(1858-1320)*k,(678-660)*k]); u=np.array([240,-365.])/np.hypot(240,365); s=(X-p0[0])*u[0]+(Y-p0[1])*u[1]; perto=(X>700)&(Y<330); o=r.copy(); den=np.abs(r-f).sum(2)>70
a=np.clip(s+.5,0,1)*perto; o=o*(1-a[...,None])+f*a[...,None]; fio=np.median(r[(r.sum(2)<130)],0); t=np.clip(2.6-np.abs(s+2.6)+.5,0,1)*perto*den; o=o*(1-t[...,None])+fio*t[...,None]
from PIL import ImageDraw
def tinta(q,w=None): m=Image.new('L',(W*4,H*4)); D=ImageDraw.Draw(m); Q=[(x*4,y*4) for x,y in q]; (D.line(Q,fill=255,width=round(w*4),joint='curve') if w else D.polygon(Q,fill=255)); return (np.array(m.resize((W,H),Image.LANCZOS))/255.)[...,None]
pap=np.median(r[600:615,600:640].reshape(-1,3),0); grafite=np.median(r[578:584,455:470].reshape(-1,3),0); grafite=np.array([92,92,88.])
xs_=np.arange(462,498); cs=[]
for x in xs_: c_=np.nonzero((r[530:575,x].sum(1)<430))[0]; cs.append(530+c_.mean() if len(c_) else np.nan)
cs=np.array(cs); ok=~np.isnan(cs); m_,b_=np.polyfit(xs_[ok],cs[ok],1); print('traço',m_,b_,'na ponta',m_*543+b_)
for q in([(498,545),(551,545),(543,583),(545,600),(498,592)],[(560,584),(580,584),(580,608),(560,608)]):
    l_=tinta(q)*(1-tinta([(543.5,589),(538,586),(559,535),(640,500),(700,560),(600,560)])); l2=np.ones_like(l_)
    o=o*(1-l_)+pap*l_
ponta=tinta([(540.5,589),(560,530),(640,490),(700,560),(590,562)]); o=o*(1-ponta)+r*ponta
y0_=m_*494+b_; linha=tinta([(490,m_*490+b_),(505,m_*505+b_),(522,(m_*522+b_)*.6+(y0_+(583.5-y0_)*28/49)*.4),(542,583.5)],7.6)*(1-ponta); o=o*(1-linha)+grafite*linha
Image.fromarray(o.round().astype('uint8')).save('por-d076-c.png')
