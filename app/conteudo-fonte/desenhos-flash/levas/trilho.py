# mat-d068: a areia começava e acabava antes das pontas do trilho, e a ideia do cartão é ela ir de uma à outra; a faixa de chão (peça gerada) foi esticada até as pontas, com grama sobrando dos dois lados.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('mat-d068.png').convert('RGB')).astype(float); H,W=r.shape[:2]; f=np.median(r[:12].reshape(-1,3),0)
am=(r[...,0]>225)&(r[...,1]>190)&(r[...,2]<110)&(np.arange(H)[:,None]>680); ya,xa=np.nonzero(am); a0,a1=xa.min(),xa.max(); co=(r[...,0]>220)&(r[...,1]<135)&(r[...,2]<120); yc,xc=np.nonzero(co); t0,t1=xc.min()-5,xc.max()+5
vd=(r[...,1]>150)&(r[...,0]<120)&(r[...,2]<110)&(np.arange(H)[:,None]>700); yv,xv=np.nonzero(vd); g0,g1,yt,yb=xv.min()-6,xv.max()+7,yv.min()-5,yv.max()+7; y_=min(ya.min()-6,yt); print('areia',a0,a1,'trilho',t0,t1,'chão',g0,g1,yt,yb)
L=62; E=max(0,L-(t0-0)); N=np.tile(f,(H,W+2*80,1)); D=80; N[:,D:D+W]=r
b=slice(y_,yb+1); faixa=r[b].copy(); chao=(am|vd)[b]
cols=np.arange(g0+14,g1-14); tp=np.array([(np.nonzero(chao[:,x])[0][:1].tolist() or [np.nan])[0] for x in cols],float); tp=nd.gaussian_filter1d(np.interp(cols,cols[~np.isnan(tp)],tp[~np.isnan(tp)]),5); yyf=np.arange(faixa.shape[0])[:,None]; cor=faixa[np.clip(tp+5,0,60).astype(int),cols].copy()
d_=yyf-tp[None]; w1=np.clip(d_+7.5,0,1)[...,None]; w2=np.clip(d_+1.5,0,1)[...,None]; lim=(d_<4)[...,None]; novo=f*(1-w1)+np.array([64,32,22.])*w1; novo=novo*(1-w2)+cor[None]*w2; faixa[:,cols]=np.where(lim,novo,faixa[:,cols])
def est(x0,x1,n): X=np.linspace(x0,x1,n); Y=np.arange(faixa.shape[0])[:,None]; return np.stack([nd.map_coordinates(faixa[...,i],np.broadcast_arrays(Y,X[None]),order=1) for i in range(3)],-1)
zc=(np.arange(H)[:,None]>225)&(np.arange(H)[:,None]<350)&(np.arange(W)>680)&(np.arange(W)<800); longe=nd.distance_transform_edt(~nd.binary_opening(np.linalg.norm(r-f,axis=2)<24,iterations=2))>7; cam=zc&longe&(np.linalg.norm(r-f,axis=2)>26)&(r[...,2]>r[...,0]+22)&(r.sum(2)>130)&(r[...,1]<115); l_,n_=nd.label(nd.binary_closing(cam,iterations=2)); t_=np.bincount((l_*cam).ravel()); t_[0]=0; cam=np.isin(l_,np.nonzero(t_>60)[0])&(l_>0); print('camisa',cam.sum(),np.median(r[cam],0) if cam.any() else None); lum=r@[.3,.59,.11]; med=np.median(lum[cam]); CA=np.zeros(N.shape[:2],bool); CA[:,D:D+W]=cam; LU=np.zeros(N.shape[:2]); LU[:,D:D+W]=lum/med; CA2=np.zeros_like(CA); CA2[:,D:D+W]=(nd.distance_transform_edt(~nd.binary_opening(np.linalg.norm(r-f,axis=2)<24,iterations=2))>4.5)&(r[...,2]>r[...,0]+12)&(r.sum(2)>95); CA=CA|(nd.binary_dilation(CA,iterations=3)&CA2); yb_=np.arange(H)[:,None]; banco=CA&(yb_>332); CA&=~banco; N[banco]=np.array([126,124,120.]); k_=CA&(LU>.45); N[k_]=np.clip(np.array([250,206,86.])[None]*np.clip(LU[k_],.45,1.05)[:,None],0,255)
# postes que entram na faixa ficam por cima
antes=N.copy(); N[b,:]=f; n0,n1=t0+D-L,t1+D+L; areia=est(a0-1,a1+1,t1-t0+3); esq=est(g0,g0+22,22); dir_=est(g1-22,g1,22); meio=est(g0+22,a0-8,L-22-0); N[b,n0:n0+22]=esq; N[b,n0+22:n0+L]=meio; N[b,n1-22:n1]=dir_; N[b,n1-L:n1-22]=est(a1+8,g1-22,L-22); N[b,n0+L-1:n0+L-1+areia.shape[1]]=areia
ref=antes[y_-9]; mad=(ref[:,0]>110)&(ref[:,0]-ref[:,2]>35)&(ref[:,1]<180)&(ref[:,1]>70); col=nd.binary_dilation(nd.binary_closing(mad,iterations=4),iterations=6)
for x in np.nonzero(col)[0]:
    c_=N[b,x]; cheio=np.nonzero(np.abs(c_-f).sum(1)>90)[0]; y2=y_+(cheio[0] if len(cheio) else 0)+4; N[y_:y2,x]=antes[y_-3,x]
Image.fromarray(N.round().astype('uint8')).save('mat-d068-c.png')
