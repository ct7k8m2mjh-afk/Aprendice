# recorta as peças do muro (M02.2 p. 1). Unidade: px do desenho
import sys; sys.path.insert(0, "../vaso")  # rodar de dentro desta pasta
from chave import *
import json, os
os.makedirs('out/muro',exist_ok=True); info={}; ESC=3
def grossa(R,n):
    """engrossa o contorno em n px da imagem: a peça encolhe muito e o traço original sumiria"""
    a=R[...,3]; L=np.where(a>128,R[...,:3]@np.array([.3,.59,.11]),255); m=ndimage.minimum_filter(L,n); esc=ndimage.binary_erosion(a>128,iterations=1)
    peso=np.clip((95-m)/35,0,1)*(a>8); cor=np.array([48,28,22]); O=R.astype(float).copy()
    for i in range(3): O[...,i]=O[...,i]*(1-peso)+cor[i]*peso
    return np.clip(O,0,255).astype(R.dtype)
def poe(R,nome,larg,ref=None,anel=True,q=88):
    P=salva(R,larg,ESC,f'out/muro/{nome}.webp',q,anel=anel); u=larg/R.shape[1]*ESC; pad=(P.shape[1]-larg*ESC)/2; info[nome]=dict(w=round(P.shape[1]/ESC,2),h=round(P.shape[0]/ESC,2))
    if ref is not None: info[nome].update(px=round((ref*u+pad)/P.shape[1],4))
def gente(arq):
    A=tira(arq)
    if arq=='bruto-assenta.webp': c=int(992*2752/2576); A[:,c-2:c+2,3]=0   # a mão de um encosta no coque da outra
    r,n=ndimage.label(ndimage.binary_erosion(A[...,3]>140,iterations=2)); t=ndimage.sum(np.ones_like(r),r,range(1,n+1)); g=[i+1 for i in np.argsort(t)[::-1] if t[i]>60000]; sai=[]
    for i in g:
        m=ndimage.binary_dilation(r==i,iterations=4); R=A.copy(); R[...,3]=np.where(m,R[...,3],0); b=caixa(R,0); sai.append((b[0],R[b[1]:b[3],b[0]:b[2]]))
    return [x for x in sorted(sai,key=lambda s:s[0])]
ALT=100; K=2752/2576; u=ALT/(1230*K)   # o mais alto (capacete 122 a sola 1350) fica com 100 px
def meio(R): # o meio do corpo: o meio da faixa do quadril
    h=R.shape[0]; f=R[int(h*.60):int(h*.68),:,3]>128; x=np.where(f.any(0))[0]; return (x[0]+x[-1])/2
for arq,nome in (('bruto-seis.webp','tem'),('bruto-assenta.webp','poe')):
    G=gente(arq); print(arq,[(x,R.shape) for x,R in G])
    for i,(x,R) in enumerate(G): poe(grossa(R,7),f'{nome}{i+1}',R.shape[1]*u,meio(R))
G=gente('bruto-anda.webp'); print('anda',[(x,R.shape) for x,R in G])
for j,(i,nome) in enumerate(((0,'anda1a'),(1,'anda1b'),(2,'anda2a'),(4,'anda2b'))):
    x,R=G[i]
    if nome=='anda1b':
        F=R[...,:3].astype(float); h=R.shape[0]; Y=np.arange(h)[:,None]; r,g,b=F[...,0],F[...,1],F[...,2]
        v=(g>r*1.12)&(Y>h*.512); L=F@np.array([.3,.59,.11]); k=np.clip(L/122,0,1.05)[...,None]; F=np.where(v[...,None],k*np.array([163,111,65]),F)
        t=(r>190)&(g>120)&(b<130)&(Y>h*.78)&~v; F=np.where(t[...,None],F*np.array([.70,.64,.66]),F); s=(r>150)&(r<=190)&(g>90)&(b<110)&(Y>h*.78)&~v; F=np.where(s[...,None],F*np.array([.72,.66,.68]),F)
        R=R.copy(); R[...,:3]=np.clip(F,0,255).astype(R.dtype)
    poe(grossa(R,7),nome,R.shape[1]*u,meio(R))
json.dump(info,open('out/muro/info.json','w')); print(json.dumps(info))

# ---- muro.png: bloco, folhinha e chão
M=tira('bruto-muro.webp'); k=2400/2213
def rec(x0,y0,x1,y1): R=M[int(y0*k):int(y1*k),int(x0*k):int(x1*k)].copy(); b=caixa(R,0); return R[b[1]:b[3],b[0]:b[2]]
def cinza(R,cor=(0.98,0.975,0.97)):   # o bloco da mão é cinza; o do muro vinha bege
    F=R[...,:3].astype(float); L=F@np.array([.3,.59,.11]); esc=L<75; N=np.clip(L*1.03,0,255)[...,None]*np.array(cor); F=np.where(esc[...,None],F,N); O=R.copy(); O[...,:3]=np.clip(F,0,255); return O
for i,(x0,x1) in enumerate(((75,718),(787,1428),(1497,2140))):
    R=cinza(rec(x0,240,x1,605)); h=R.shape[0]; R=R[int(h*.17):int(h*.95)]; im=np.asarray(Image.fromarray(R).resize((676,364),Image.LANCZOS)).copy()
    im[:62,14:-14,:3]=np.clip(im[62:63,14:-14,:3].astype(int)+24,0,255); im[:12,:,:3]=(48,28,22); im[-12:,:,:3]=(48,28,22); im[...,3]=255; poe(grossa(im,13),f'bloco{i+1}',26,anel=False)
R=rec(135,840,660,1430); F=R[...,:3].astype(int); br=F.min(-1)>235; R[br,:3]=(250,246,236); poe(grossa(R,13),'folhinha',44)
R=rec(780,1075,2140,1262); h=R.shape[0]; print('chao',R.shape); fim=int(18*k); R=np.concatenate([R[:h-int(75*k)],R[h-fim:]]); R=R[:,int(14*k):-int(14*k)]; R=np.concatenate([R,R[:,::-1]],1); poe(grossa(R,3),'chao',780,anel=False)
json.dump(info,open('out/muro/info.json','w')); print(json.dumps(info))
