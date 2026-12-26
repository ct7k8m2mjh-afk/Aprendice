# Grade 6x6 do espaço amostral de dois dados, desenhada por código no estilo das ilustrações
# (contorno fino #2B2722, cores chapadas). Linha = 1º dado, coluna = 2º dado.
# 18/12/2026 (revisão): dadinhos maiores (70 px), pintas maiores (raio 10,6% da face) e contornos mais grossos
# (face 5 px, casinha 6 px), para a grade ficar legível e com traço mais próximo do dos dados grandes.
from PIL import Image, ImageDraw
import json
S=4  # supersampling
TINTA=(0x2B,0x27,0x22,255); CREME=(0xFC,0xFA,0xF5,255); CASA=(0xF4,0xD8,0x8C,255)
CELL=156; GAP=12; N=6
W=N*CELL+(N-1)*GAP+16; H=W
img=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(img)
POS={1:[(1,1)],2:[(0,0),(2,2)],3:[(0,0),(1,1),(2,2)],4:[(0,0),(2,0),(0,2),(2,2)],
     5:[(0,0),(2,0),(1,1),(0,2),(2,2)],6:[(0,0),(0,1),(0,2),(2,0),(2,1),(2,2)]}
def face(x,y,s,v):
    d.rounded_rectangle([x*S,y*S,(x+s)*S,(y+s)*S],radius=int(s*0.2*S),fill=CREME,outline=TINTA,width=int(5*S))
    r=s*0.106; m=s*0.235
    for (c,l) in POS[v]:
        cx=x+m+c*(s-2*m)/2; cy=y+m+l*(s-2*m)/2
        d.ellipse([(cx-r)*S,(cy-r)*S,(cx+r)*S,(cy+r)*S],fill=TINTA)
pares=[]
for i in range(N):
    for j in range(N):
        x=8+j*(CELL+GAP); y=8+i*(CELL+GAP)
        d.rounded_rectangle([x*S,y*S,(x+CELL)*S,(y+CELL)*S],radius=int(22*S),fill=CASA,outline=TINTA,width=int(6*S))
        fs=70; pad=(CELL-2*fs)/3
        face(x+pad,y+(CELL-fs)/2,fs,i+1); face(x+2*pad+fs,y+(CELL-fs)/2,fs,j+1)
        pares.append((i+1,j+1))
img=img.convert('RGBa').resize((W,H),Image.LANCZOS).convert('RGBA')
img.save('grade.png')
assert len(pares)==36 and len(set(pares))==36 and all(1<=a<=6 and 1<=b<=6 for a,b in pares)
json.dump(pares,open('grade-pares.json','w'))
print('ok',img.size,'pares distintos:',len(set(pares)))
