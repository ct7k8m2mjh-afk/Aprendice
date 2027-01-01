# mat-d069: saíram duas trenas de cada lado; fica uma, mais larga, do pé do poste até os pés da criança, com a caixinha coral na ponta. As duas têm o mesmo comprimento: a da direita é o espelho da esquerda.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('mat-d069.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; o=r.copy()
am=(r[...,0]>220)&(r[...,1]>190)&(r[...,2]<110)&(Y>640); l,n=nd.label(am); q=[(s,i) for i,s in enumerate(nd.find_objects(l),1) if s[1].stop-s[1].start>150]; q=sorted(q,key=lambda s:(s[0][0].start,s[0][1].start)); print([(s[1].start,s[1].stop,s[0].start,s[0].stop) for s,i in q])
co=(r[...,0]>215)&(r[...,1]<160)&(r[...,2]<150)&(Y>660); lc,n=nd.label(nd.binary_dilation(co,iterations=2)); k=[s for s in nd.find_objects(lc) if s[1].stop-s[1].start>25]; k=sorted(k,key=lambda s:s[1].start); print('caixas',[(s[1].start,s[1].stop,s[0].start,s[0].stop) for s in k])
pav=np.median(r[720:730,300:500].reshape(-1,3),0); vp=(r[...,1]>r[...,0]+12)&(r[...,1]>r[...,2])&(r.sum(2)<330)&(Y>600)&(Y<700); yv,xv=np.nonzero(vp&(np.abs(X-600)<80)); base=yv.max(); cx=(xv.min()+xv.max())/2; print('poste',cx,base)
# tira as quatro e as caixas
cima=[s for s,i in q[:2]]; C=[r[s[0].start-7:s[0].stop+7,s[1].start-7:s[1].stop+7].copy() for s in k[:1]][0]
z=np.zeros((H,W),bool)
for s,i in q: z[s[0].start-7:s[0].stop+7,s[1].start-5:s[1].stop+5]=True
for s in k: z[s[0].start-7:s[0].stop+7,s[1].start-7:s[1].stop+7]=True
pele=nd.binary_dilation((np.abs(r-pav).sum(2)>60)&~nd.binary_dilation(am|co,iterations=7),iterations=2)&(Y<cima[0][0].start+8); z&=~((pele)&(Y<cima[0][0].start-1)); o[z]=pav
# trena nova: a peça gerada, 1,8 vez mais larga, no nível dos pés
s=cima[0]; y0,y1=s[0].start-4,s[0].stop+4; P=r[y0:y1,s[1].start+30:s[1].start+130]; alt=round((y1-y0)*1.8); T=np.array(Image.fromarray(P.astype('uint8')).resize((int(cx)-s[1].start-C.shape[1]+22,alt),Image.LANCZOS)).astype(float); yy=base-2+4; xa=int(cx)-T.shape[1]
o[yy:yy+alt,xa:int(cx)]=T; fio=np.median(r[r.sum(2)<120],0); o[yy:yy+alt,int(cx)-2:int(cx)+1]=fio
# caixinha por cima da ponta, encostada no sapato
kb=np.abs(C-pav).sum(2)>45; kb=nd.binary_fill_holes(nd.binary_opening(kb)); l,n=nd.label(kb); kb=l==np.argmax(np.bincount(l.ravel())[1:])+1; km=nd.gaussian_filter(kb.astype(float),.6)[...,None]; tr=(C[...,0]>200)&(C[...,1]>185)&(C[...,2]<130); km[nd.binary_dilation(tr,iterations=3)]=0
hy=yy+alt//2-C.shape[0]//2; hx=xa-C.shape[1]+20; o[hy:hy+C.shape[0],hx:hx+C.shape[1]]=o[hy:hy+C.shape[0],hx:hx+C.shape[1]]*(1-km)+C*km
# lado direito = espelho, só na faixa da trena
E=o[:,np.clip(np.round(2*cx-X[0]).astype(int),0,W-1)]; m=(X>cx)&(X<2*cx-hx-7)&(Y>=min(yy,hy)-1)&(Y<max(yy+alt,hy+C.shape[0])+1)&((Y>base+1)|(X>cx+60)); o[m]=E[m]; vf=np.median(r[:12].reshape(-1,3),0); g=np.linalg.norm(r-vf,axis=2)<60; lg,n=nd.label(g); ex=np.unique(np.concatenate([lg[0],lg[-1],lg[:,0],lg[:,-1]])); vid=g&~np.isin(lg,ex)&(Y<260)&(np.abs(X-cx)<60); vid=nd.binary_dilation(vid,iterations=2)&(r.sum(2)>150); print('vidro',vid.sum()); o[vid]=(252,240,190)
Image.fromarray(o.round().clip(0,255).astype('uint8')).save('mat-d069-c.png')
