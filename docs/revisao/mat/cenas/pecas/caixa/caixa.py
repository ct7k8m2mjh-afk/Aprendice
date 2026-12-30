# recorta as peças da caixa (G20 p. 2). Unidade: px do desenho
import sys; sys.path.insert(0, "../vaso")  # rodar de dentro desta pasta
from chave import *
import json, os
K=2752/900; esc=.36/K; info={}; ESC=3
def poe(R,nome,larg,ref=None,anel=True,q=88):
    P=salva(R,larg,ESC,f'out/caixa/{nome}.webp',q,anel=anel); u=larg/R.shape[1]*ESC; info[nome]=dict(w=round(P.shape[1]/ESC,2),h=round(P.shape[0]/ESC,2))
    if ref: info[nome].update(px=round((ref[0]*u+6)/P.shape[1],4),py=round((ref[1]*u+6)/P.shape[0],4))
A=tira('bruto-caixa.webp'); b=caixa(A,0); R=A[b[1]:b[3],b[0]:b[2]]; o=(454*K-b[0],(380-88.5)*K-b[1])   # apoio: o meio da borda de cima da parede da frente
poe(R,'caixa',R.shape[1]*esc,o)
F=R.copy(); y=int(o[1]-6); F[:y]=0; x0,x1=int(184*K-b[0]),int(724*K-b[0]); F[:,:x0]=0; F[:,x1:]=0
# só a parede da frente, no mesmo quadro da caixa inteira
P=salva(F,R.shape[1]*esc,ESC,'out/caixa/frente.webp',anel=False)
B=tira('bruto-bolas.webp'); k=2400/900
for nome,(x0,y0,x1,y1) in dict(azul=(110,90,345,330),laranja=(560,90,800,330)).items():
    R=B[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]; b=caixa(R,0); R=R[b[1]:b[3],b[0]:b[2]]; poe(R,nome,33,anel=False,q=90); poe(R,nome+'-fio',33,q=90)   # com o fio claro: fora da caixa
R=B[int(390*k):int(590*k),int(180*k):int(720*k)]; b=caixa(R,0); poe(R[b[1]:b[3],b[0]:b[2]],'bandeja',122)
M=tira('bruto-maos.webp'); a=M[...,3]>120; fino=ndimage.binary_opening(a,structure=np.ones((13,13))); fino=ndimage.binary_dilation(fino,iterations=5)&a; M[...,3]=np.where(fino,M[...,3],0)
for nome,(x0,y0,x1,y1),ref in (('mao-aberta',(40,90,295,495),(178,440)),('mao-pega',(325,90,555,460),(457,384))):
    R=M[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]; b=caixa(R,0); R=R[b[1]:b[3],b[0]:b[2]]; poe(R,nome,R.shape[1]/k*.243,((ref[0]-x0)*k-b[0],(ref[1]-y0)*k-b[1]))
json.dump(info,open('out/caixa/info.json','w')); print(json.dumps(info)); print(sum(os.path.getsize('out/caixa/'+f) for f in os.listdir('out/caixa') if f.endswith('webp'))//1024,'KB')
