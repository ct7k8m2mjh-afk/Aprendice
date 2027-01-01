# molde exato do vaso: caixa de vidro de frente. 1 px do desenho = 7 px aqui. Larga 112x112, estreita 56x112, vidro de 5
from PIL import Image, ImageDraw
K=7; W,H=1536,2048; cx=W//2; base=1930; BG=(255,0,200); L,E,A,g=56*K,28*K,112*K,5*K; O=(43,39,34); V=(214,236,246)
y8=base-A; y16=y8-A; topo=y16-10*K; px,py=8*K,6*K   # px, py: o fio de profundidade (para a direita e para cima)
im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
fora=[(cx-E-g,topo),(cx-E-g,y8-g),(cx-L-g,y8-g),(cx-L-g,base+g),(cx+L+g,base+g),(cx+L+g,y8-g),(cx+E+g,y8-g),(cx+E+g,topo)]
dentro=[(cx-E,topo),(cx-E,y8),(cx-L,y8),(cx-L,base),(cx+L,base),(cx+L,y8),(cx+E,y8),(cx+E,topo)]
d.polygon([(cx-E-g,topo),(cx-E-g+px,topo-py),(cx+E+g,topo-py),(cx+E+g,topo)],fill=(232,246,252),outline=O,width=7)
d.polygon(fora,fill=V); d.polygon(dentro,fill=(232,246,252))
d.rectangle([cx-L,y8,cx+L,base],fill=(143,208,242)); d.rectangle([cx-E,y16,cx+E,y8+1],fill=(143,208,242)); d.rectangle([cx-E,y16-py,cx+E,y16],fill=(200,234,250))
d.line([(cx-E,y16),(cx+E,y16)],fill=O,width=6)
d.line(fora,fill=O,width=9,joint='curve'); d.line(dentro,fill=O,width=6,joint='curve')
im.save('molde2.png'); print('topo',topo,'y16',y16,'y8',y8,'base',base,'cx',cx)
