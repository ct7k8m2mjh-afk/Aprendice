"""ver.py nome            -> nome.png (2x) e nome-ver.png: claro e escuro grandes, mais o tamanho real (290 px)
   ver.py nome x0 y0 x1 y1 [escuro] -> nome-zoom.png: recorte ampliado, em coordenadas do desenho
Cada desenhista usa o proprio nome; nada se mistura."""
import sys, subprocess, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); n=sys.argv[1]; C=(253,230,226); E=(38,30,34)
subprocess.run(['node','rende.cjs',n+'.svg'],check=True); im=Image.open(n+'.png').convert('RGBA')
def fundo(i,c): b=Image.new('RGBA',i.size,c+(255,)); b.alpha_composite(i); return b.convert('RGB')
if len(sys.argv)>2:
    q=[int(float(v)*2) for v in sys.argv[2:6]]; r=fundo(im,E if len(sys.argv)>6 else C).crop(q); r.resize((1200,int(r.height*1200/r.width)),Image.LANCZOS).save(n+'-zoom.png'); print(n+'-zoom.png')
else:
    g=im.resize((int(im.width*840/im.height),840),Image.LANCZOS); p=im.resize((int(im.width*290/im.height),290),Image.LANCZOS); F=Image.new('RGB',(2*g.width+p.width+40,840),C)
    F.paste(fundo(g,C),(0,0)); F.paste(fundo(g,E),(g.width,0)); x=2*g.width; F.paste(E,(x,420,F.width,840)); F.paste(fundo(p,C),(x+20,65)); F.paste(fundo(p,E),(x+20,485)); F.save(n+'-ver.png'); print(n+'-ver.png')
