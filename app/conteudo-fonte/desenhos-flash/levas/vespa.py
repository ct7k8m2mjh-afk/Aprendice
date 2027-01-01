# bio-d071: a vespa saiu andando por fora, perto do cabo. Ela entra pelo furinho do alto: a peça gerada é recortada, virada de cabeça para baixo e posta ali, com
# a cabeça para dentro. O lado direito do figo, que ela cobria, é o espelho do esquerdo; o canal do furinho, que estava tapado, fica escuro como a cavidade.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('bio-d071.png').convert('RGB')).astype(float); H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]; X=512
bg=np.median(r[:60].reshape(-1,3),0); fig=r.copy(); k=np.clip(2*X-xx,0,W-1); fig=np.where((xx>X)[...,None],r[yy,k],r)
d=np.abs(r-fig).sum(-1); zona=(xx>565)&(xx<770)&(yy>625)&(yy<925); esc=r.sum(-1)<175; m=zona&((esc&(d>120))|(((r.max(-1)-r.min(-1))<46)&(d>90)))
asa=zona&(yy>700)&(d>45)&((xx-645)*.94-(yy-672)*.33>-40); m|=asa; l,n=nd.label(nd.binary_closing(m,iterations=2)); t=np.bincount(l.ravel()); t[0]=0; m=nd.binary_fill_holes(l==t.argmax())
m&=~((yy<651)|((yy>872)&(xx>698))); a=nd.gaussian_filter(m.astype(float),.7); P=r.copy(); lum=r.mean(-1); W_=np.array([24,22,24.]); dB=fig-W_; a1=np.clip(((fig-r)*dB).sum(-1)/np.maximum((dB**2).sum(-1),1),0,1)*(nd.binary_dilation(m,iterations=3)&zona&(fig.sum(-1)>240))
claro=m&(lum>95)&~(r[...,0]-r[...,2]>38); P[claro]=(np.clip(lum[claro],0,215)*.55+112)[:,None]*np.array([.97,1.,1.03]); escuro=(a1>.35)&~claro&~(m&(r[...,0]-r[...,2]>38)); P[escuro]=np.minimum(r[escuro],46); polen=m&(r[...,0]-r[...,2]>38)&(lum>70)&nd.binary_erosion(m,iterations=3)&(nd.median_filter(lum,15)<80)
ma=nd.binary_erosion(m,iterations=1); a=np.maximum(np.clip(a1*1.15,0,1)*~claro,nd.gaussian_filter(ma.astype(float),.9)*(claro|ma)); P[(a>0)&~ma&~claro]=W_
pg=nd.distance_transform_edt(~polen); g1=np.clip(2.6-pg,0,1)[...,None]*ma[...,None]; P=P*(1-g1)+np.array([246,196,62.])*g1
V=np.dstack([P*a[...,None],a*255]); g=np.radians(180-np.degrees(np.arctan2(68,196))*-1); hx,hy=648.,668.; AL=120; CX,CY=X,196.
Y,Xx=np.mgrid[:H+AL,:W]; u=Xx-CX; v=Y-AL-CY; ang=np.radians(180+19.1); c,s=np.cos(ang),np.sin(ang); sx=hx+u*c+v*s; sy=hy-u*s+v*c
E=np.stack([nd.map_coordinates(V[...,i],[sy,sx],order=1) for i in range(4)],-1)
# canal do furinho
cj=(np.abs(fig-np.array([205,186,84])).sum(-1)<120)&(fig.sum(-1)>260); l,n=nd.label(cj&(np.abs(xx-X)<60)&(yy>160)&(yy<268)); tampa=l==l[215,X]; tampa=nd.binary_dilation(tampa,iterations=2)&(fig.sum(-1)>230)&(np.abs(xx-X)<54)|tampa; oco=np.median(fig[420:480,480:540].reshape(-1,3),0); fig[tampa]=oco; fig[(np.abs(xx-X)<17)&(yy>240)&(yy<285)]=oco
# a cavidade clareia um pouco, para a cabeça preta da vespa aparecer na entrada (na foto do figo cortado ela é marrom-avermelhada)
cav=np.clip(1-(np.abs(fig-oco).sum(-1)-18)/50,0,1); l,n=nd.label(cav>.4); cav=nd.gaussian_filter(np.where(l==l[450,X],cav,0),.5)[...,None]; fig=fig*(1-cav)+np.array([104,54,46.])*cav
o=np.vstack([np.broadcast_to(bg,(AL,W,3)),fig]); aE=E[...,3:]/255; o=o*(1-aE)+E[...,:3]; Image.fromarray(o.clip(0,255).round().astype('uint8')).save('bio-d071-c.png'); print(o.shape)
