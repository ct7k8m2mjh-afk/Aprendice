# termina.py <id> <png/webp>...: 420 px de altura, WebP q86, em pronto/<id>.webp
import sys
from PIL import Image
for i,f in zip(sys.argv[1::2],sys.argv[2::2]):
    im=Image.open(f).convert('RGBA'); im=im.crop(im.getbbox()); g=round(.02*max(im.size)); q=Image.new('RGBA',(im.width+2*g,im.height+2*g)); q.paste(im,(g,g)); im=q; im=im.resize((round(im.width*420/im.height),420),Image.LANCZOS); im.save(f'pronto/{i}.webp','WEBP',quality=86,method=6,alpha_quality=100); print(i,im.size)
