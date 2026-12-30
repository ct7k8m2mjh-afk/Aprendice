# o camaleão que ANDA e MUDA DE COR: as mesmas peças de camaleao.py, tiradas da imagem sem pernas (as pernas são riscadas, para o pé prender na régua),
# e uma cópia azul e outra laranja de cada uma. Rodar de dentro desta pasta: python3 camaleao-anda.py
import re, colorsys
from PIL import Image
import numpy as np
from scipy import ndimage
a=np.asarray(Image.open('bruto-camaleao.webp').convert('RGB')).astype(int); b=np.asarray(Image.open('bruto-sem-pernas.webp').convert('RGB')).astype(int)
lum=lambda i:i@np.array([.3,.59,.11])
# a linha que o gerador pôs dentro da barriga sai: cada ponto dela pega a cor do vizinho mais perto
yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; mag=lambda i:(i[...,0]>200)&(i[...,1]<70)&(i[...,2]>170)
dentro=ndimage.binary_erosion(~mag(b),iterations=13); linha=ndimage.binary_dilation((lum(b)<112)&((lum(a)>lum(b)+14)|(xx>420)&(xx<1660)&(yy<1200)&(lum(b)<72))&dentro&(yy>800-(xx<700)*60),iterations=5)&dentro
i=ndimage.distance_transform_edt(linha,return_distances=False,return_indices=True); c=b[i[0],i[1]].astype(np.uint8); Image.fromarray(c).save('/tmp/anda.png')
s=open('camaleao.py').read().split('# 6. a caixa')[0].replace("'bruto-camaleao.webp'","'/tmp/anda.png'").replace("poe(pes,'pes',(600,645),False);",'').replace("f'out/{nome}.webp'","f'out/{nome}-anda.webp'").replace("f'out/{nome}-fio.webp'","f'out/{nome}-anda-fio.webp'").replace('ESC=4','ESC=3')
s=s.replace("pes=so(A,","pes=(lambda *_:0)(A,"); exec(s)
CORES={'azul':(70,122,226),'laranja':(232,122,50)}; BASE=lum(np.array([102.,168.,88.]))
for n in ('cauda','corpo','cabeca','mandibula'):
    q=np.asarray(Image.open(f'out/{n}-anda.webp').convert('RGBA')).astype(float); r,g,bl=q[...,0],q[...,1],q[...,2]; mx=q[...,:3].max(-1); mn=q[...,:3].min(-1)
    # verde de verdade (nem a listra lima, nem as manchas creme, nem o contorno marrom): quanto o verde passa do vermelho e do azul
    peso=np.clip((g-np.maximum(r,bl)-10)/22,0,1)*np.clip((g-r-14)/16,0,1)*np.clip((mx-45)/30,0,1); L=lum(q[...,:3])/BASE
    for nome,cor in CORES.items():
        t=np.array(cor,float); k=L[...,None]; novo=np.where(k<=1,t*k**1.05,t+(255-t)*np.clip((k-1)*1.1,0,1)); o=q.copy(); o[...,:3]=q[...,:3]*(1-peso[...,None])+novo*peso[...,None]
        Image.fromarray(o.round().clip(0,255).astype(np.uint8)).save(f'out/{n}-{nome}.webp',quality=86,method=6,alpha_quality=90)
