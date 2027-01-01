# his-d076: a cadeira de um bispo saiu marrom, a cor do cartão; fica cinza como os bancos. A base de duas colunas saía dos dois lados da cabeça de dois bispos, como orelhas: ali a coluna desce lisa até o chão.
import numpy as np
from PIL import Image
r=np.array(Image.open('his-d076.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; k=1024/654; z=(X>(1125-660)*k)&(X<(1180-660)*k)&(Y>395*k)&(Y<470*k); m=z&(r[...,0]-r[...,2]>28)&(r.sum(2)>190)&(r.sum(2)<400); print(m.sum()); y=r@[.299,.587,.114]; o=r.copy(); o[m]=np.clip(y[m]*1.55+20,0,190)[:,None]*np.array([1.,.985,.95]); from PIL import ImageDraw
e=670/320; pt=lambda q:[((350+x/e)*4,(440+y/e)*4) for x,y in q]
def mk(q,w=None): m_=Image.new('L',(W*4,H*4)); d_=ImageDraw.Draw(m_); (d_.line(pt(q),fill=255,width=round(w*4)) if w else d_.polygon(pt(q),fill=255)); return np.array(m_.resize((W,H),Image.LANCZOS))/255.
fio=np.median(r[r.sum(2)<120],0); px=(X+.5-350)*e; cab=(r.sum(2)<150); 
for cl,cr,P in((104,177,([(80,88),(103,88),(104,114),(118,123),(117,150),(80,150)],[(177,94),(196,94),(196,150),(170,150),(170,127)])),(505,574,([(484,86),(517,86),(520,112),(533,122),(531,148),(484,148)],[(583,98),(600,94),(600,148),(573,148),(576,122)]))):
    col=np.median(r[462:472,int(350+(cl+20)/e):int(350+(cr-20)/e)].reshape(-1,3),0); par=np.median(r[500:512,int(350+(cr+40)/e):int(350+(cr+60)/e)].reshape(-1,3),0)
    for q in P:
        a=mk(q)[...,None]; dentro=((px>cl)&(px<cr))[...,None]; o=o*(1-a)+np.where(dentro,col,par)*a
        for c_ in(cl,cr): b=(mk([(c_,60),(c_,162)],1.7)*mk(q))[...,None]; o=o*(1-b)+fio*b
Image.fromarray(o.round().astype('uint8')).save('his-d076-c.png')
