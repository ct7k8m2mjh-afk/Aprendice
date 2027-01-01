# bio-d075: a lente nascia no rabo do peixe e parecia ampliar uma célula dele. As duas linhas agora saem de um aro num trecho livre do tentáculo. A célula perde a
# borda dupla, que lembrava parede de célula vegetal, e as quatro pontas junto da abertura ficam da cor do fio: são os espinhos da base dele.
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
r=np.array(Image.open('bio-d075.png').convert('RGB')).astype(float); H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]; K=4; TR=np.array([45,32,20.])
bg=np.median(r[:30].reshape(-1,3),0); cx,cy,R=848.,449.,312.
# acha a lente de verdade: o creme
cr=np.abs(r-np.array([247,240,218])).sum(-1)<26; l,n=nd.label(cr); t=np.bincount(l.ravel()); t[0]=0; q=np.argwhere(l==t.argmax()); cy,cx=(q.min(0)+q.max(0))/2; R=(q.max(0)-q.min(0)).mean()/2+3; print('lente',cx,cy,R)
def seg(p,q):
    p,q=np.array(p,float),np.array(q,float); v=q-p; t_=np.clip(((xx-p[0])*v[0]+(yy-p[1])*v[1])/(v@v),0,1); return np.hypot(xx-p[0]-t_*v[0],yy-p[1]-t_*v[1]),np.array([-v[1],v[0]])/np.hypot(*v)
d=np.hypot(xx-cx,yy-cy); ref=r.copy(); verde=np.abs(r-bg).sum(-1)<70
# linhas antigas: no fundo, viram fundo; por cima do tentáculo e do peixe, a cor do lado
for p,q in(((488,566),(537,460)),((519,631),(672,712))):
    D,n_=seg(p,q); m=(D<4.8)&(d>R+1.2)&(r.sum(-1)<400)|(D<6)&(d>R+1.5)&(np.abs(r-bg).sum(-1)<200); r[m]=bg
ang=np.degrees(np.arctan2(yy-cy,xx-cx)); RC=313-2.6*np.cos(2*np.radians(ang))+1.9; arco=((np.abs(ang)>150)|((ang>105)&(ang<150)))&(np.abs(d-RC)<7); q1=np.clip(RC-d+.5,0,1)[...,None]; q2=np.clip(2.1-np.abs(d-RC)+.5,0,1)[...,None]; CRE=np.array([245,239,216.]); lente=CRE*q1+bg*(1-q1); lente=lente*(1-q2)+TR*q2; so=arco&((d>RC)|(np.abs(r-CRE).sum(-1)>60)); r[so]=lente[so]
# o rabo do peixe ganha de volta o contorno que a linha antiga comia, em cima e na ponta de baixo
m=Image.new('L',(W*K,H*K)); ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in((479,584),(479,569),(486,568.5),(489.5,567),(485,573),(482,583))],fill=255); m=(np.array(m.resize((W,H),Image.LANCZOS))/255.)[...,None]; r=r*(1-m)+bg*m
for p,q in(((481.6,584),(484,575)),((484,575),(489,568)),((489,568),(498.5,561.3)),((516.2,626),(513.6,631.4))): D,_=seg(p,q); m=np.clip(2.1-D+.5,0,1)[...,None]; r=r*(1-m)+TR*m
# o tentáculo passa inteiro na frente do rabo do peixe
CT=np.median(ref[500:520,425:450][(np.abs(ref[500:520,425:450]-np.array([248,122,98])).sum(-1)<50)],0); pt=[(460.5,538),(466,552),(470.6,566),(473.6,580),(475.2,594),(475.6,608),(475,622),(473.4,636)]; D=np.min([seg(a,b)[0] for a,b in zip(pt,pt[1:])],0)
for w_,c_ in((6.1,TR),(4.1,CT)): m=(np.clip(w_-D+.5,0,1)*(yy>541)*(yy<633))[...,None]; r=r*(1-m)+c_*m
# aro no trecho livre do tentáculo, entre a água-viva e o peixe, e as duas linhas até a lente
k=463; col=np.nonzero((ref[k,390:450,0]>215)&(ref[k,390:450,1]>90)&(ref[k,390:450,1]<150))[0]+390; ax,ay=col.mean(),float(k); ra=17.; print('aro',ax,ay); L=np.zeros((H,W))
for g in(162,198): e=np.radians(g); alvo=(cx+(R-1)*np.cos(e),cy+(R-1)*np.sin(-e) if False else cy-(R-1)*np.sin(e)); o_=np.array(alvo)-(ax,ay); u_=np.array([ra*.32,-ra*.95 if alvo[1]<ay else ra*.95]); D,_=seg((ax+u_[0],ay+u_[1]),alvo); L=np.maximum(L,np.clip(2.1-D+.5,0,1)*(d>R-2))
an=np.hypot(xx-ax,yy-ay); L=np.maximum(L,np.clip(2.4-np.abs(an-ra)+.5,0,1)); r=r*(1-L[...,None])+TR*L[...,None]
# célula: um contorno só
ins=np.maximum(np.abs(xx-844.5)-(163-38),0),np.maximum(np.abs(yy-518.5)-(155-38),0); sdf=np.hypot(*ins)-38+np.minimum(np.maximum(np.abs(xx-844.5)-(163-38),np.abs(yy-518.5)-(155-38)),0); pal=(r[...,0]>205)&(r[...,1]>205)&(r[...,2]>160)&(r[...,2]<212)&(np.abs(xx-830)<110)&(np.abs(yy-480)<135); l,n=nd.label(pal); t=np.bincount(l.ravel()); t[0]=0; cap=nd.binary_dilation(nd.binary_fill_holes(nd.binary_closing(l==t.argmax(),iterations=4)),iterations=4)
OU=np.median(r[392:398,710:740].reshape(-1,3),0); SO=np.median(r[500:520,983:990].reshape(-1,3),0); print('ouro',OU,'sombra',SO); nuc=np.hypot(xx-924,yy-589)<52.5; px_,py_=xx-(981-45),yy-(650-45); luz=np.where((px_>0)&(py_>0),np.hypot(px_,py_)-45,np.maximum(px_,py_)-45); q_=np.clip(.5-luz,0,1)[...,None]; cheio=OU*q_+SO*(1-q_)
verm=nd.binary_dilation((r[...,0]>120)&(r[...,1]<85)&(r[...,2]<95)&(yy>355),iterations=5); dentro=(sdf<-2.6)&~cap&~nuc&~verm; r[dentro]=cheio[dentro]
for p,q in(((790,363.6),(820,363.6)),((862,363.6),(892,363.6))): D,_=seg(p,q); m=np.clip(2.6-D+.5,0,1)[...,None]; r=r*(1-m)+TR*m
# espinhos da cor do fio, fechados embaixo
VI=np.array([168,44,58.]); ou=(np.abs(r-np.array([200,150,38])).sum(-1)<90)&(yy<362)&(yy>312)&(np.abs(xx-841)<48); ou2=nd.binary_dilation(ou,iterations=1)&(r.sum(-1)>230)&(r[...,2]<150)&(yy<362); r[ou2]=VI
Image.fromarray(r.clip(0,255).round().astype('uint8')).save('bio-d075-c.png'); Image.fromarray(r[280:780,330:1060].clip(0,255).round().astype('uint8')).resize((1460,1000)).save('z9.png')
