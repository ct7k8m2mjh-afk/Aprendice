# por-d085: o fio atravessava o vestido da mulher do meio; ele chega à primeira e sai da terceira, sem riscar ninguém. A folha, cortada pela borda da imagem, é fechada.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from borda import fecha_borda
r=np.array(Image.open('por-d085.png').convert('RGB')).astype(float); H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]
verm=(r[...,0]>190)&(r[...,1]>60)&(r[...,1]<150)&(r[...,2]>50)&(r[...,2]<145)&(r[...,0]-r[...,1]>55)
z=((xx>438)&(xx<600)&(yy>738)&(yy<805))|((xx>640)&(xx<677)&(yy>788)&(yy<842)); m=verm&z; l,n=nd.label(nd.binary_dilation(m,iterations=2)); t=np.bincount(l.ravel()); m=nd.binary_dilation(m,iterations=3)&z; o=r.copy()
# no lugar do fio volta a cor de cada parte (folha, vestido, braço), e as linhas do contorno que ele cruzava são ligadas
from PIL import ImageDraw
K=4; PRE=np.array([38,22,15.])
def pol(p): q=Image.new('L',(W*K,H*K)); ImageDraw.Draw(q).polygon([(x*K,y*K) for x,y in p],fill=255); return (np.array(q.resize((W,H),Image.LANCZOS))/255.)[...,None]
def tra(p,w=2.6): q=Image.new('L',(W*K,H*K)); ImageDraw.Draw(q).line([(x*K,y*K) for x,y in p],fill=255,width=round(w*K),joint='curve'); return (np.array(q.resize((W,H),Image.LANCZOS))/255.)[...,None]
md=lambda y0,y1,x0,x1:np.median(r[y0:y1,x0:x1].reshape(-1,3),0); FOL,VER,PEL,AZU=md(770,790,500-35,500-32) if False else md(725,740,450,460),md(780,800,505,525),md(725,735,474,480),md(820,840,655,665)
A=[(437.3,741),(440.3,752),(444.5,764),(449,775)]; B=[(472.3,738),(468.5,755),(464,768),(459.5,778)]; C=[(487.3,745),(482.5,759),(478,770)]; DE=[(487.4,738),(489.6,750),(490.1,761),(487.2,775)]; DD=[(543.6,738),(541.8,752),(542.8,764),(546.3,778),(549.3,792)]; F_=[(545.5,745),(549.5,760),(555,774),(561.5,788)]; G=[(562.5,752),(567.5,769),(571.5,783),(573.5,789)]; I1=[(580,769),(576.5,780),(573.5,789)]; I2=[(593,774),(588,786),(584.3,795)]; J=[(598,786),(595.3,800)]
c=np.broadcast_to(FOL,r.shape).copy()
for p,q in((B+C[::-1],PEL),(DE+DD[::-1],VER),(F_+G[::-1],PEL),(I1+[(573,800),(583,800)]+I2[::-1],PEL),([(425,738)]+A+[(425,775)],PEL),(J+[(605,800),(605,786)],AZU),([(640,786),(662.8,786),(671.8,845),(640,845)],AZU)): w_=pol(p); c=c*(1-w_)+q*w_
m2=nd.binary_dilation(m,iterations=1); o[m2]=c[m2]; zl=nd.binary_dilation(m,iterations=3)[...,None]
for p in(A,B,C,DE,DD,F_,G,I1,I2,J,[(661.6,778),(671.8,845)]): w_=tra(p)*zl; o=o*(1-w_)+PRE*w_
# o fio, que sumia no cartão pequeno, fica com o dobro da grossura; a beirada do vestido azul e a mão solta são refeitas
CRE=md(880,900,705,715); w_=pol([(640,790),(664.5,790),(674.8,846),(640,846)]); o=o*(1-w_)+AZU*w_; w_=pol([(667,798),(672,798),(675,803),(674,810),(671.5,813),(672.5,820),(671,823)]); o=o*(1-w_)+CRE*w_
w_=tra([(661.2,774),(667.6,808),(675.3,848)]); o=o*(1-w_)+PRE*w_
w_=pol([(566,785),(574,785),(573,791),(566,790)]); o=o*(1-w_)+PEL*w_
# o fio de cima tinha risquinhos atravessados, que lembravam arame farpado; fica uma linha lisa, no mesmo caminho, e a dobra do papel vai até as duas beiradas
import heapq
V=(o[...,0]>180)&(o[...,1]>60)&(o[...,1]<165)&(o[...,2]>45)&(o[...,2]<155)&(o[...,0]-o[...,1]>50)
def caminho(v,ini,fim):
    dd=nd.distance_transform_edt(~v); cus=1+dd**2*3; D={ini:0.}; A={}; h=[(0.,ini)]
    while h:
        d,p=heapq.heappop(h)
        if p==fim: break
        if d>D[p]: continue
        for dy in(-1,0,1):
            for dx in(-1,0,1):
                q=(p[0]+dy,p[1]+dx)
                if (dy or dx) and zz[q]:
                    e=d+np.hypot(dy,dx)*cus[q]
                    if e<D.get(q,1e18): D[q]=e; A[q]=p; heapq.heappush(h,(e,q))
    c=[fim]
    while c[-1]!=ini: c.append(A[c[-1]])
    c=np.array(c[::-1],float); g=nd.gaussian_filter1d(c,9,axis=0,mode='nearest'); g[0],g[-1]=c[0],c[-1]; n_=max(8,len(g)//5); g=g[np.linspace(0,len(g)-1,n_).round().astype(int)]; return [(x,y) for y,x in g]
def perto_(v,y,x): ys,xs=np.nonzero(v); k=np.argmin((ys-y)**2+(xs-x)**2); return int(ys[k]),int(xs[k])
for caixa,i_,f_ in(((430,735,296,640),(446,501),(725,355)),((780,965,674,735),(806,678),(948,724))):
    zz=np.zeros((H,W),bool); zz[caixa[0]:caixa[1],caixa[2]:caixa[3]]=True; v=V&zz&~((yy>594)&(xx>350)&(xx<676)); C_=caminho(v,perto_(v,*i_),perto_(v,*f_)); ap=nd.gaussian_filter(nd.binary_dilation(v,iterations=3).astype(float),.6)[...,None]; fl=nd.median_filter(np.where(nd.binary_dilation(v,iterations=3)[...,None],CRE,o).sum(-1),1); ok=(np.abs(o-PRE).sum(-1)>150)[...,None]; o=o*(1-ap*ok)+CRE*ap*ok
    guarda=C_+[(357,725.5)] if caixa[0]==430 else guarda; c2=C_
lin=[y for y in range(480,560) if (np.abs(o[y,340:480]-PRE).sum(-1)<160).mean()>.8]; yl=np.mean(lin) if lin else 507.
esq=min(x for x in range(280,360) if np.abs(o[int(yl)-9,x]-CRE).sum()<60); dir_=max(x for x in range(660,760) if np.abs(o[int(yl)-9,x]-CRE).sum()<60); print('dobra',yl,esq,dir_); w_=tra([(esq,yl),(dir_,yl)],2.6); o=o*(1-w_)+PRE*w_
w_=np.clip(3.2-np.hypot(xx-353.4,yy-717)+.5,0,1)[...,None]; o=o*(1-w_)+CRE*w_
for c_ in(guarda,c2): w_=tra(c_,6.4); o=o*(1-w_)+np.array([226,88,66.])*w_
Image.fromarray(fecha_borda(o,lados='b',f=16,raio=1).clip(0,255).round().astype('uint8')).save('por-d085-c.png')
