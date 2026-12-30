# tira do corpo o braço de trás (o que aponta passa a ser riscado por figuras/fala.mjs). Rodar de dentro desta pasta: python3 braco.py
from PIL import Image, ImageDraw
import numpy as np
P='../../../../../../app/public/ilustracoes/cenas/camaleao/'
def tira(nome, desce):
    i=np.asarray(Image.open(P+nome+'.webp').convert('RGBA')).copy(); h,w=i.shape[:2]; m=Image.new('L',(w*4,h*4),0)
    # a linha da barriga fica; sai o que está embaixo dela, à direita da mão de cá
    ImageDraw.Draw(m).polygon([(800+x,500+y+desce) for x,y in [(395,410),(440,398),(484,386),(560,366),(595,357),(700,340),(900,330)]]+[(1700,1330),(1340,1330),(1325,1180),(1325,1080),(1230,960)],fill=255)
    if desce: ImageDraw.Draw(m).rectangle((1212,932,1400,1022),fill=255) # sobra do fio, do lado de lá do braço
    i[...,3]=(i[...,3]*(1-np.asarray(m.resize((w,h),Image.LANCZOS))/255.)).round(); Image.fromarray(i).save(P+nome.replace('corpo','corpo-fala')+'.webp','WEBP',quality=90,method=6,alpha_quality=95)
tira('corpo',0); tira('corpo-fio',12)
