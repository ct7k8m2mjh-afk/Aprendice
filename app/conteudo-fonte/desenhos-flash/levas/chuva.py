# geo-d072: as gotas, azul-claras e sem contorno, sumiam no cartão claro; ficam de um azul mais forte, com o contorno do resto. No miolo das pedras entra uma rachadura fina, que vem da beirada, para se lerem como rocha.
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
r=np.array(Image.open('geo-d072.png').convert('RGB')).astype(float); H,W=r.shape[:2]; Y,X=np.mgrid[:H,:W]; f=np.median(r[:12].reshape(-1,3),0); fio=np.median(r[r.sum(2)<120],0); o=r.copy()
g=(r[...,2]>185)&(r[...,1]>165)&(r[...,0]<190)&(Y<330)&(Y>160); l,n=nd.label(g); t=np.bincount(l.ravel()); g=np.isin(l,[i for i in range(1,n+1) if 40<t[i]<600]); print('gotas',len(np.unique(l[g])))
d=nd.distance_transform_edt(~g); a=np.clip(4.6-d+.5,0,1)[...,None]; o=o*(1-a)+fio*a; b=np.clip(1.9-d+.5,0,1)[...,None]; o=o*(1-b)+np.array([92,184,232.])*b
c=(np.abs(r-np.array([118,118,117.])).sum(2)<36)&(Y>500)&(Y<760); l,n=nd.label(nd.binary_opening(c,iterations=3)); K=Image.new('L',(W*4,H*4)); D=ImageDraw.Draw(K); rng=[((-.12,-.97),(-.02,-.55),(-.2,-.12),(.0,.3)),((-.2,-.12),(-.52,.12))]; k=0
for i,s in enumerate(nd.find_objects(l),1):
    m=l[s]==i
    if m.sum()<1500 or m.sum()>30000: continue
    k+=1; cy,cx=(s[0].start+s[0].stop)/2,(s[1].start+s[1].stop)/2; ry,rx=(s[0].stop-s[0].start)/2,(s[1].stop-s[1].start)/2
    for q in rng: D.line([((cx+x*rx)*4,(cy+y*ry)*4) for x,y in q],fill=255,width=11,joint='curve')
print('miolos',k); w=(np.array(K.resize((W,H),Image.LANCZOS))/255.)[...,None]; o=o*(1-w)+fio*w
Image.fromarray(o.round().clip(0,255).astype('uint8')).save('geo-d072-c.png')
