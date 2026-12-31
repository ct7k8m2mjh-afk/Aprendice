# limpa a folha das três cabeças (bruto-rosto.webp): tira as marcas que parecem a letra E e põe escamas redondas no lugar. Rodar nesta pasta: python3 rosto.py
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
I=Image.open('bruto-rosto.webp').convert('RGB'); A=np.asarray(I).astype(float); K=I.width/1500; H,W=A.shape[:2]
BASE=np.median(A[int(600*K):int(700*K),int(150*K):int(230*K)].reshape(-1,3),0); ESC=BASE*np.array([.80,.86,.84])
lum=A@np.array([.3,.59,.11]); lb=BASE@np.array([.3,.59,.11])
# x, y, largura, altura de cada mancha, a 1500 px de largura; uma linha por cabeça
MANCHAS=[[(384,293,48,56),(153,328,46,42),(50,438,66,126),(150,530,58,50)],[(868,293,48,56),(640,330,46,42),(538,438,66,126),(660,548,66,42)],[(1343,260,48,56),(1118,320,42,42),(1024,438,66,126),(1122,526,56,52)]]
M=np.zeros((H,W),bool)
for L in MANCHAS:
    for x,y,w,h in L: M[int(y*K):int((y+h)*K),int(x*K):int((x+w)*K)]=True
verde=(A[...,1]>A[...,0]+18)&(A[...,1]>A[...,2]+18)
nao=ndimage.binary_dilation(~verde|(lum>lb+14),iterations=5)         # contorno, fundo, listra e contas ficam como estão
alvo=M&~nao; O=A.copy(); O[alvo]=BASE
# escamas: fileiras de pontos que diminuem para a ponta do grupo
S=4; E=Image.new('L',(W*S//4,H*S//4),0); d=ImageDraw.Draw(E)
def grupo(cx,cy,n,passo,r,ang):
    c,s=np.cos(ang),np.sin(ang)
    for i in range(n):
        for j in range(n-i):
            u,v=(i-(n-1)/3)*passo,(j-(n-i-1)/2)*passo; q=r*(1-.16*i); x,y=(cx+u*c-v*s)*K,(cy+u*s+v*c)*K; d.ellipse((x-q*K,y-q*K*.86,x+q*K,y+q*K*.86),fill=255)
for dx,dy,qy in ((0,0,0),(487,0,8),(965,-6,2)):
    grupo(80+dx,500+dy,5,14,4.6,1.45); grupo(176+dx,549+dy+qy,3,13,4,.5); grupo(408+dx-(6 if dx>900 else 0),318+dy-(26 if dx>900 else 0),3,11,3.4,1.9)
m=np.asarray(E.filter(ImageFilter.GaussianBlur(1.1)))/255.*(~nao); O=O*(1-m[...,None])+ESC*m[...,None]
os.makedirs('out',exist_ok=True); Image.fromarray(O.round().astype(np.uint8)).save('rosto-limpo.webp',quality=92,method=6)
