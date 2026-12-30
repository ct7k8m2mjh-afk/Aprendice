# o bloco: cor chapada, faixa clara em cima, sombra embaixo, contorno da mesma grossura do das pessoas (rodar de dentro desta pasta)
from PIL import Image, ImageDraw
W,H,M=26*8,14*8,2*8; im=Image.new('RGBA',(W+2*M,H+2*M),(0,0,0,0)); d=ImageDraw.Draw(im); T=(48,28,22,255); L=9
d.rounded_rectangle((M,M,M+W-1,M+H-1),6,fill=T); d.rectangle((M+L,M+L,M+W-1-L,M+H-1-L),fill=(176,174,171,255)); d.rectangle((M+L,M+L,M+W-1-L,M+L+16),fill=(203,201,197,255)); d.rectangle((M+L,M+H-L-20,M+W-1-L,M+H-1-L),fill=(149,146,143,255))
im.resize((90,54),Image.LANCZOS).save('../../../../../../app/public/ilustracoes/cenas/muro/bloco1.webp',lossless=True)
