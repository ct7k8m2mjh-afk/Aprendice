# por-d082: no cartão pequeno só se via uma poça amarela; duas meias cascas (peça gerada para por-d074) ao lado dela dizem que é ovo quebrado.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from borda import fecha_borda
c=np.array(Image.open('por-d074-c.png').convert('RGB')).astype(float)[762:842,350:424]; esc=c.sum(2)<330; l,n=nd.label(~esc); b=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); m=~np.isin(l,b[b>0]); l,n=nd.label(nd.binary_opening(m,iterations=2)); m=nd.binary_dilation(l==np.argmax(np.bincount(l.ravel())[1:])+1,iterations=2)&m; m=nd.binary_fill_holes(m)
mx=c.max(2); sat=mx-c.min(2); fora=(mx>228)&(sat<22); dentro_=(mx>150)&~fora; q=c/255; c=np.where(fora[...,None],q*np.array([232,166,124.]),np.where(dentro_[...,None],np.clip(c*1.1+14,0,255),c))
a=np.clip(nd.gaussian_filter(m.astype(float),.7)*1.0,0,1); P=Image.fromarray(np.dstack([c,a*255]).round().astype('uint8')); P=P.crop(P.getbbox()); print('casca',P.size)
im=Image.open('por-d082-c.png').convert('RGBA')
for x,y,g,z,esp in((668,934,-18,.78,0),(704,962,24,.72,1)):
    q=P.transpose(Image.FLIP_LEFT_RIGHT) if esp else P; q=q.resize((round(q.width*z),round(q.height*z)),Image.LANCZOS).rotate(g,Image.BICUBIC,expand=True); im.alpha_composite(q,(x-q.width//2,y-q.height//2))
im.convert('RGB').save('por-d082-d.png')
