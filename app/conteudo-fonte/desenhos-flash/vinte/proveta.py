# qui-d071: a água da segunda proveta subia 117 px; a peça (162 px de altura, 0,71 da largura do tubo) desloca 0,51 x 162 = 83. A superfície desce 34 px.
import numpy as np
from PIL import Image
a=np.array(Image.open('qui-d071.png').convert('RGB')); o=a.copy(); D=34
esc=o.astype(int).sum(-1)<230; y=430; xs=np.nonzero(esc[y,880:1120])[0]+880; L=xs[xs<960].max()+1; R=xs[xs>1040].min()-1; print('tubo por dentro',L,R)
T,B=318,364; lim=lambda y:(L,R+1)
ar=o[292:300,L:R+1].mean(0).round().astype('uint8')
for y in range(T,T+D): a[y,L:R+1]=ar
a[T+D:B+D,L:R+1]=o[T:B,L:R+1]
# o risquinho da graduação que cai sobre a superfície continua na frente
tr=esc[376:392,L:L+40]; z=a[376:392,L:L+40]; z[tr]=o[376:392,L:L+40][tr]
Image.fromarray(a).save('qui-d071-c.png'); Image.fromarray(a[80:820,540:1140]).save('z2.png')
