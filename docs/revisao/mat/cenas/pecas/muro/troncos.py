# troncos dos seis pedreiros, sem braços e sem pernas (braços e pernas são riscados pelo programa, para dobrarem de verdade)
import sys; sys.path.insert(0,'../vaso')  # rodar de dentro desta pasta: python3 troncos.py bruto-troncos.webp bruto-seis.webp
from chave import *
import json, os
os.makedirs('out',exist_ok=True); ESC=4; ALTO=92
A=tira(sys.argv[1]); S=tira(sys.argv[2])
def partes(A):
    r,n=ndimage.label(ndimage.binary_erosion(A[...,3]>140,iterations=2)); t=ndimage.sum(np.ones_like(r),r,range(1,n+1)); g=[i+1 for i in np.argsort(t)[::-1][:6]]; o=[]
    for i in g:
        m=ndimage.binary_dilation(r==i,iterations=4); R=A.copy(); R[...,3]=np.where(m,R[...,3],0); o.append((caixa(R,0),R))
    return sorted(o,key=lambda s:s[0][0])
def grossa(R,n):
    a=R[...,3]; L=np.where(a>128,R[...,:3]@np.array([.3,.59,.11]),255); m=ndimage.minimum_filter(L,n); peso=np.clip((95-m)/35,0,1)*(a>8); O=R.astype(float).copy()
    for i,c in enumerate((48,28,22)): O[...,i]=O[...,i]*(1-peso)+c*peso
    return np.clip(O,0,255).astype(R.dtype)
T=partes(A); G=partes(S); sola=max(b[3] for b,_ in G); topo=min(b[1] for b,_ in G); k=A.shape[0]/781; u=ALTO/(sola-topo); info=[]
HIP=[452,458,452,452,452,462]; OMB=[282,272,288,262,284,276]
hexa=lambda c:'#%02x%02x%02x'%tuple(int(v) for v in c)
for i,(b,R) in enumerate(T):
    hip=int(HIP[i]*k); r=int(20*k); x0,x1=b[0],b[2]
    lin=np.nonzero(R[hip,:,3]>128)[0]; a,z=lin[0],lin[-1]; cx=(a+z)/2; w=z-a+1
    # fecha o quadril em curva
    Y,X=np.mgrid[0:R.shape[0],0:R.shape[1]]; dentro=(Y<=hip)|((Y<=hip+r)&(((X-cx)/(w/2))**2+((Y-hip)/r)**2<=1)); Q=R.copy(); Q[...,3]=np.where(dentro,Q[...,3],0)
    # contorno na curva de baixo não: as pernas entram por ali
    bb=caixa(Q,0); C=Q[bb[1]:bb[3],bb[0]:bb[2]]; larg=C.shape[1]*u; P=salva(grossa(C,7),larg,ESC,f'out/t{i+1}.webp',90,margem=6); pad=6/ESC; yy=int(((hip-bb[1])*u+pad)*ESC); alto=P[...,:3].min(-1)>190; f=np.zeros(P.shape[:2],bool); f[yy-10:]=1; P=P.copy(); P[...,3]=np.where(f&(alto|(P[...,3]<250)),0,P[...,3]); Image.fromarray(P).save(f'out/t{i+1}.webp','WEBP',quality=90,method=6,alpha_quality=95); W,H=P.shape[1]/ESC,P.shape[0]/ESC
    ps=R[int(560*k),:,:]; cor=lambda y,f:np.median(R[int(y*k)-6:int(y*k)+6,int(a+w*f)-6:int(a+w*f)+6,:3].reshape(-1,3),0)
    ombY=OMB[i]*k; l2=np.nonzero(R[int(ombY+30*k),:,3]>128)[0]; ox=l2[0]+(l2[-1]-l2[0])*.42
    info.append(dict(w=round(W,2),h=round(H,2),hx=round((cx-bb[0])*u+pad,2),hy=round((hip-bb[1])*u+pad,2),ox=round((ox-bb[0])*u+pad,2),oy=round((ombY-bb[1])*u+pad,2),perna=round((sola-hip)*u-(topo-topo),2),larg=round(w*u,2),calca=hexa(cor(560,.4)),calcaS=hexa(cor(560,.12)),manga=hexa(cor(320,.42)),mangaS=hexa(cor(330,.13))))
for x in info: print(json.dumps(x))
json.dump(info,open('out/info.json','w'))
