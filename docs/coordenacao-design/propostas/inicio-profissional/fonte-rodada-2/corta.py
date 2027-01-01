import sys
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as ndi
from rembg import remove, new_session
s=new_session('isnet-general-use')
for n in sys.argv[1:]:
    src=Image.open(n+'.png').convert('RGB')
    remove(src,session=s,post_process_mask=False).save(n+'-a.png')
    rgb8=np.asarray(src); rgb=rgb8.astype(np.float32)/255
    a0=np.asarray(Image.open(n+'-a.png').getchannel('A')).astype(np.float32)/255
    solid=a0>.5; filled=ndi.binary_fill_holes(solid); holes=filled&~solid
    lab,k=ndi.label(holes); keep=np.zeros_like(holes)
    for j in range(1,k+1):
        m=lab==j
        if rgb8[m].min(axis=1).mean()>252.5 and m.sum()>150: keep|=m
    al=np.where(filled&~keep,1.0,a0)
    aim=Image.fromarray((al*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))
    al=np.clip((np.asarray(aim).astype(np.float32)/255-.08)/.84,0,1); A=al[...,None]
    c=np.clip(np.where(A>0.02,(rgb-(1-A))/np.maximum(A,.02),rgb),0,1)
    im=Image.fromarray((np.dstack([c,al])*255).astype(np.uint8),'RGBA'); im=im.crop(im.getbbox())
    q=max(im.size)+24; o=Image.new('RGBA',(q,q),(0,0,0,0)); o.paste(im,((q-im.width)//2,(q-im.height)//2)); o.save(n+'-ok.png'); print(n,o.size)
