# fs-d062 sem a rede (a teia de linhas e nós entregava "Sociedade em rede"). As quatro pessoas vêm do original grande do Higgsfield que
# tinha ficado de reserva em 21/12/2026 (job d6361812-88ad-425e-8d67-e562964b7de8, salvo como b62.png); sem gerar nada novo.
from PIL import Image
from scipy import ndimage as nd
import numpy as np
r=np.array(Image.open('b62.png').convert('RGB')).astype(float); s=r.sum(-1); H,W=s.shape
fundo=np.median(r[:40,:40].reshape(-1,3),0); SF=fundo.sum(); TR=np.array([43,35,30.]); SE=115.
# as pessoas têm contorno escuro fechado; a teia não tem: o que se alcança vindo de fora sem cruzar o contorno é fundo ou teia
passa=s>290; l,_=nd.label(passa); fora=l==l[2,2]
bolso=(np.sqrt(((r-fundo)**2).sum(-1))<34)&passa; lb,nb=nd.label(bolso&~fora); t=np.bincount(lb.ravel()); ok=t>25; ok[0]=False; fora|=ok[lb]
# em volta de cada vão entre o braço e o corpo, o amarelo misturado ao contorno também volta ao marrom
vao_=ok[lb]&bolso; junto=nd.binary_dilation(vao_,iterations=5)&~fora&(r[...,0]-r[...,2]>70)&(r[...,2]<95)&(s>150)
corpo=~fora; l,n=nd.label(corpo); t=np.bincount(l.ravel()); gente=[k for k in np.argsort(-t) if k][:4]; print([int(t[k]) for k in gente])
pecas=[]
for k in gente:
    m=l==k; anel=nd.binary_dilation(m,iterations=2)&~m; a=m.astype(float); a[anel]=np.clip((SF-s[anel])/(SF-SE),0,1); c=r.copy(); c[anel]=TR
    # o primeiro ponto do contorno ainda traz o amarelo do fundo misturado: volta ao marrom
    bd=(m&~nd.binary_erosion(m,iterations=1))|(m&junto); c[bd]=TR
    ys,xs=np.where(a>.05); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); pecas.append((b,Image.fromarray(np.dstack([c,a*255]).clip(0,255).astype('uint8')).crop(b)))
pecas.sort(key=lambda p:p[0][0]); print([p[0] for p in pecas])
vao=26; L=sum(p.width for _,p in pecas)+3*vao; A=max(p.height for _,p in pecas); f=Image.new('RGBA',(L+20,A+20)); x=10
for _,p in pecas: f.alpha_composite(p,(x,10+A-p.height)); x+=p.width+vao
f=f.resize((round(f.width*420/f.height),420),Image.LANCZOS); f.save('novo-fs-d062.webp',quality=88,method=6); print(f.size)
