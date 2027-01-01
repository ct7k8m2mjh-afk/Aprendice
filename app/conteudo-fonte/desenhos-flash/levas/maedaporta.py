# por-d078: a ponta do polegar, atrás do punho, parecia um dedo a mais; volta o amarelo da blusa.
import numpy as np
from PIL import Image,ImageDraw
r=np.array(Image.open('por-d078.png').convert('RGB')).astype(float); H,W=r.shape[:2]; K=4; e=3.35; m=Image.new('L',(W*K,H*K)); ImageDraw.Draw(m).polygon([((300+x/e)*K,(440+y/e)*K) for x,y in((201,402),(228,392),(244,412),(236,452),(200,512),(182,540),(178,520),(190,470),(190,430))],fill=255); a=(np.array(m.resize((W,H),Image.LANCZOS))/255.)[...,None]; c=np.median(r[575:590,370:385].reshape(-1,3),0); Image.fromarray((r*(1-a)+c*a).round().astype('uint8')).save('por-d078-c.png')
