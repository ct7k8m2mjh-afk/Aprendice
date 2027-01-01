# borda.py <entrada.png> <saida.png> [folga] [raio]: cena que o gerador deixou encostar na borda da imagem. Recorta com folga e cantos redondos e fecha o
# contorno só onde o corte passa pelo desenho (o fundo liso continua fundo). Traço de 5 px, da cor do contorno que o gerador usa.
import sys,numpy as np
from PIL import Image
def fecha_borda(r,f=14,raio=70,w=5.,lados='cdbe'):
    H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]+.5; bg=np.median(np.concatenate([r[200:800,:6].reshape(-1,3),r[200:800,-6:].reshape(-1,3)]),0); big=9999
    x0,x1=(f if 'e' in lados else -big),(W-f if 'd' in lados else W+big); y0,y1=(f if 'c' in lados else -big),(H-f if 'b' in lados else H+big)
    dx=np.maximum(np.maximum(x0+raio-xx,xx-(x1-raio)),0); dy=np.maximum(np.maximum(y0+raio-yy,yy-(y1-raio)),0); s=np.hypot(dx,dy)-raio; s=np.where((dx>0)&(dy>0),s,np.maximum.reduce([x0-xx,xx-x1,y0-yy,yy-y1]))
    den=np.sqrt(((r-bg)**2).sum(-1))>60; a=np.clip(.5-s,0,1)[...,None]; o=r*a+bg*(1-a); t=(np.clip(w/2-np.abs(s+w/2)+.5,0,1)*den)[...,None]; return o*(1-t)+np.array([43,33,26.])*t
if __name__=='__main__':
    a=sys.argv; r=np.array(Image.open(a[1]).convert('RGB')).astype(float); Image.fromarray(fecha_borda(r,*[float(v) for v in a[3:5]]).clip(0,255).round().astype('uint8')).save(a[2])
