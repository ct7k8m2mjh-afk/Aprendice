# uso: limpa-fundo.py recorte.png original.png #cor saida.png saida.webp sobre.jpg
# Limpeza: tira resto de fundo (cor do fundo liso) colado na borda, descontamina a cor das bordas
# semitransparentes (tira a cor do fundo misturada), alfa<8 ->0, alfa>=245 ->255, recorta com 2%, max 1400 px, WebP q88.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
cut=Image.open(sys.argv[1]).convert('RGBA'); orig=Image.open(sys.argv[2]).convert('RGB')
if cut.size!=orig.size: cut=cut.resize(orig.size,Image.LANCZOS)
o=np.asarray(orig).astype(float); a=np.asarray(cut)[...,3].astype(float)
borda=np.concatenate([o[:6].reshape(-1,3),o[-6:].reshape(-1,3),o[:,:6].reshape(-1,3),o[:,-6:].reshape(-1,3)])
bg=np.median(borda,0)  # cor real do fundo liso gerado (medida na borda da imagem)
print('fundo medido',bg)
dist=np.sqrt(((o-bg)**2).sum(-1))
transp=a<8
perto=ndimage.binary_dilation(transp,iterations=6)
resto=(a>0)&(dist<40)
lab,n=ndimage.label(resto|transp)   # só some o resto de fundo ligado à área transparente
lig=np.isin(lab,np.unique(lab[transp]))
a[resto&lig]=0
a[a<8]=0; a[a>=245]=255
al=a/255.0
F=o.copy(); m=(al>0)&(al<1)
F[m]=(o[m]-(1-al[m,None])*bg)/al[m,None]
F=np.clip(F,0,255); F[al==0]=0
rgba=np.dstack([F,a]).astype(np.uint8)
im=Image.fromarray(rgba,'RGBA')
ys,xs=np.nonzero(a)
x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
mg=int(round(0.02*max(x1-x0,y1-y0)))
out=Image.new('RGBA',(x1-x0+2*mg,y1-y0+2*mg),(0,0,0,0)); out.paste(im.crop((x0,y0,x1,y1)),(mg,mg))
if out.width>1400: out=out.resize((1400,round(out.height*1400/out.width)),Image.LANCZOS)
out.save(sys.argv[4]); out.save(sys.argv[5],'WEBP',quality=88,method=6)
w=Image.open(sys.argv[5]).convert('RGBA')
for cor,nome in ((sys.argv[3],sys.argv[6]),('#1E1E1E',sys.argv[6].replace('.jpg','-escuro.jpg'))):
    b=Image.new('RGBA',(w.width+120,w.height+120),cor); b.alpha_composite(w,(60,60)); b.convert('RGB').save(nome,quality=90)
A=np.asarray(w)[...,3]
print(sys.argv[5],w.size,'alfa semitransp:',int(((A>0)&(A<255)).sum()),'removidos resto fundo:',int((resto&lig).sum()))
