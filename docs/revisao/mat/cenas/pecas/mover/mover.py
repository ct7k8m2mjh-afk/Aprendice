# recorta as peças de "mover e virar" (M05.3 p. 3). Unidade: px do desenho
import sys; sys.path.insert(0, "../vaso")  # rodar de dentro desta pasta
from chave import *
import json, os
os.makedirs('out/mover',exist_ok=True); info={}; ESC=4; A=tira('bruto-papel.webp'); k=2400/2213
def rec(x0,y0,x1,y1): R=A[int(y0*k):int(y1*k),int(x0*k):int(x1*k)].copy(); b=caixa(R,0); return R[b[1]:b[3],b[0]:b[2]]
def grossa(R,n):
    a=R[...,3]; L=np.where(a>128,R[...,:3]@np.array([.3,.59,.11]),255); m=ndimage.minimum_filter(L,n); w=np.clip((95-m)/35,0,1)*(a>8); O=R.astype(float).copy()
    for i in range(3): O[...,i]=O[...,i]*(1-w)+(48,28,22)[i]*w
    return np.clip(O,0,255).astype(R.dtype)
F=rec(170,170,1100,1480); F=np.asarray(Image.fromarray(F).resize((800,round(800*F.shape[0]/F.shape[1])),Image.LANCZOS)); F=np.asarray(Image.fromarray(F).resize((800,1180),Image.LANCZOS)); # a dobra encolhe: do tamanho que veio, a ponta da curva caía em cima dela
F=F.copy(); d=F[:212,600:].copy(); F[:212,600:]=F[300:512,600:]; F[:9,600:]=F[4:5,300:301]; d=np.asarray(Image.fromarray(d).resize((110,117),Image.LANCZOS)); F[:117,-110:]=d
F=grossa(F,17).copy()
# papel vegetal: o contorno fica inteiro e o miolo deixa ver o que está embaixo
L=F[...,:3]@np.array([.3,.59,.11]); traco=np.clip((150-L)/60,0,1); dobra=np.clip((228-L)/20,0,1)*(1-traco); al=np.where(F[...,3]>0,traco*1+(1-traco)*(.27+.4*dobra),0)*F[...,3]
C=F[...,:3].astype(float); C=C*traco[...,None]+(1-traco[...,None])*np.where(dobra[...,None]>.5,np.array([150,190,214]),np.array([170,209,234])); P=np.dstack([C,al]).clip(0,255).round().astype(np.uint8)
Q=salva(P,76,ESC,'out/mover/papel.webp',90); info['papel']=[round(Q.shape[1]/ESC,2),round(Q.shape[0]/ESC,2)]
R=rec(1290,460,2060,1200); R=grossa(R,17); Q=salva(R,46,ESC,'out/mover/lapis.webp',90); info['lapis']=[round(Q.shape[1]/ESC,2),round(Q.shape[0]/ESC,2)]
print(info)
