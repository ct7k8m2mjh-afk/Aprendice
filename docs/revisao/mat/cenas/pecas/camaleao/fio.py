# O FIO CLARO DO TEMA ESCURO (Rodada 7): a volta de fora de cada peça pronta (out/n-*.webp), arredondada e com a mesma folga em toda a volta.
# Rodar nesta pasta, depois de novo.py: python3 fio.py ../../../folhas/figuras/bicho.mjs   (troca a linha `const VOLTA = …`)
import json, re, sys, numpy as np
from PIL import Image
from scipy import ndimage
M=json.load(open('out/n-medidas.json')); FOLGA,PASSO=5,34; o={}
bola=lambda r: np.hypot(*np.mgrid[-r:r+1,-r:r+1])<=r
for n in ('cauda','corpo','cabeca-fechada','cabeca-meia','cabeca-aberta','cabeca-festa','frente','queixo'):
    m=M[n]; x,y,w,h=(m[k] for k in 'xywh') if isinstance(m,dict) else m; a=np.asarray(Image.open(f'out/n-{n}-verde.webp').convert('RGBA').split()[3].resize((round(w),round(h)),Image.LANCZOS))>110; B=60; a=np.pad(a,B)
    a=ndimage.binary_closing(a,bola(16)); a=ndimage.binary_fill_holes(a); r,q=ndimage.label(a); a=r==1+int(np.argmax(ndimage.sum(a,r,range(1,q+1)))); a=ndimage.gaussian_filter(ndimage.binary_dilation(a,bola(FOLGA)).astype(float),6)>.5
    ys,xs=np.nonzero(a); p=(int(ys[0]),int(xs[0])); C=[p]; c=p; d=6; V=[(0,1),(1,1),(1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1)]
    while True:
        for k in range(8):
            j=(d+k)%8; b=(c[0]+V[j][0],c[1]+V[j][1])
            if a[b]: c=b; d=(j+6)%8; break
        if c==p: break
        C.append(c)
    P=np.array(C,float)[:,::-1]; P=ndimage.gaussian_filter1d(P,7,axis=0,mode='wrap'); s=np.r_[0,np.cumsum(np.hypot(*np.diff(np.r_[P,P[:1]],axis=0).T))]; N=round(s[-1]/PASSO); t=np.arange(N)*s[-1]/N; F=np.r_[P,P[:1]]
    o[n]=' '.join(f'{np.interp(v,s,F[:,0])-B+x:.0f},{np.interp(v,s,F[:,1])-B+y:.0f}' for v in t); print(n,N)
f=sys.argv[1]; t=open(f).read(); t=re.sub(r'const VOLTA = \{.*?\};','const VOLTA = { '+', '.join(k.replace('cabeca-','')+f": '{v}'" for k,v in o.items())+' };',t,count=1,flags=re.S); open(f,'w').write(t)
