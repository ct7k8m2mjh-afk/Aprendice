# fs-d062 sem a rede: a teia de linhas e nós entregava "Sociedade em rede". Ficam as quatro pessoas, cada uma no seu aparelho.
# Rodar numa pasta com o fs-d062.webp de antes (commit d8bc6fc44); grava novo-fs-d062.webp.
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import numpy as np
a=np.array(Image.open('fs-d062.webp').convert('RGBA')); H,W=a.shape[:2]; c=a[...,:3].astype(int)
escuro=(c.sum(-1)<300)&(a[...,3]>120)
# a linha da rede não tem contorno escuro: fora das pessoas, abre-se a máscara (some tudo o que tem até 4 px de largura) e cresce de volta só no que sobrou
op=a[...,3]>60; miolo=nd.binary_opening(op,iterations=3); volta=nd.binary_dilation(miolo,iterations=4)&op
# nós da rede: manchas azuis sem contorno escuro em volta
l,n=nd.label(nd.binary_opening(op,iterations=3)); pes=np.zeros_like(op)
for k in range(1,n+1):
    m=l==k
    if (m&escuro).sum()>60: pes|=m
pes=nd.binary_dilation(pes,iterations=4)&op
# sobra um toco de cada linha encostado nas pessoas: apaga o azul da linha que se alcança vindo de fora, sem passar pelo contorno escuro
azul=(abs(c-np.array([110,183,228])).sum(-1)<95)&(c.sum(-1)>430); passa=~pes|azul; l,_=nd.label(passa); fora=l==l[0,0]
pes&=~fora; pes=nd.binary_opening(pes,iterations=1)|(pes&escuro); l,n=nd.label(pes)
# devolve a beirada suave do contorno (os pontos meio transparentes), menos onde havia linha
linha=nd.binary_dilation(fora&op,iterations=1); beira=nd.binary_dilation(pes,iterations=1)&~pes&~linha&(a[...,3]>0); pes|=beira; l,n=nd.label(pes)
pequeno=np.bincount(l.ravel())<400; pequeno[0]=False; pes&=~pequeno[l]; l,n=nd.label(pes)
al=a.copy(); al[...,3]=np.where(pes,a[...,3],0); caixas=[(k,s) for k,s in enumerate(nd.find_objects(l),1) if (l==k).sum()>4000]
# as quatro em fila, no mesmo chão, cada uma olhando para o seu aparelho
caixas.sort(key=lambda t:(t[1][0].start>200,t[1][1].start)); pecas=[]
for k,s in caixas:
    p=al[s].copy(); p[...,3]=np.where(l[s]==k,p[...,3],0); pecas.append(Image.fromarray(p))
ordem=[pecas[i] for i in (0,2,1,3)]; vao=14; L=sum(p.width for p in ordem)+vao*3; A=max(p.height for p in ordem); t=Image.new('RGBA',(L+16,A+16)); x=8
for p in ordem: t.alpha_composite(p,(x,8+A-p.height)); x+=p.width+vao
# a beirada tinha serrilhado e uma franja azul ou laranja do fundo antigo: no quádruplo do tamanho, a silhueta é alisada e ganha o contorno
# marrom dos outros desenhos; depois volta ao dobro
K=4; g=np.array(t.resize((t.width*K,t.height*K),Image.LANCZOS)).astype(float); m=np.array(t.getchannel('A'))>90
s=nd.gaussian_filter(np.kron(m,np.ones((K,K))).astype(float),4.2); dentro=s>.5; dist=nd.distance_transform_edt(dentro); faixa=dentro&(dist<=5.2)
yy=np.arange(g.shape[0])[:,None]; sobra=dentro&(dist<=18)&(yy>g.shape[0]*.55)&(g[...,:3].sum(-1)>585); faixa|=nd.binary_dilation(sobra,iterations=3)&dentro
g[faixa,:3]=(43,39,34); g[...,3]=np.where(dentro,255,0); t=Image.fromarray(g.astype('uint8')).resize((t.width*2,t.height*2),Image.LANCZOS)
if t.height>420: t=t.resize((round(t.width*420/t.height),420),Image.LANCZOS)
t.save('novo-fs-d062.webp',quality=90,method=6); print(len(pecas),t.size)
