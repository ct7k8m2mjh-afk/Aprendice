# mat-d067: dois copos do mesmo formato, com xarope até o mesmo terço. O copo é o da esquerda de qui-d072, gerado no mesmo dia em tamanho grande (o antigo saía
# serrilhado). Saem o comprimido e as bolhas; entra a camada de xarope, com a mesma luz e sombra da água. O pequeno é o mesmo copo a 62%, com o traço engrossado
# antes de reduzir, para ficar da mesma grossura.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
r=np.array(Image.open('qui-d072.png').convert('RGB')).astype(float)[100:790,110:580]; H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]; yy=yy+100.; xx=xx+110.; bg=np.median(r[:12].reshape(-1,3),0); TR=np.array([66,42,24.])
L=lambda y:173.5+(y-340)*30.4/360; D=lambda y:514.2-(y-340)*31/360; lis=r[int(400-100)]; n=600; u=np.linspace(0,1,n); x0=np.linspace(L(400)+1,D(400)-1,n)-110; faixa=np.stack([np.interp(x0,np.arange(W),lis[:,k]) for k in range(3)],1); base=np.median(faixa[200:430],0); print('água',base,'brilho',faixa[100:110].mean(0),'sombra',faixa[560:580].mean(0))
lum=faixa.sum(1)-base.sum(); hb=np.clip(lum/55,0,1)[:,None]; hs=np.clip(-lum/45,0,1)[:,None]; COR=np.array([244,121,96.]); cor=COR*(1-.42*hb)+np.array([255,214,200.])*.42*hb; cor=cor*(1-.13*hs)
U=np.clip((xx-L(yy))/(D(yy)-L(yy)),0,1)*(n-1); fx=lambda f:np.stack([np.interp(U,np.arange(n),f[:,k]) for k in range(3)],-1)
fundo=np.where(yy<=703,(xx>L(yy)+1)&(xx<D(yy)-1),(((xx-343.6)/141.6)**2+((yy-703)/31.3)**2)<1)
yc=570.; a,b=(D(yc)-L(yc))/2+.5,28.5; xc=(D(yc)+L(yc))/2; e=np.sqrt(np.clip(1-((xx-xc)/a)**2,0,1)); frente,tras=yc+b*e,yc-b*e
o=r.copy(); ag=fundo&(yy>436); o[ag]=fx(faixa)[ag]
m=np.clip(yy-tras+.5,0,1)*fundo; topo=np.array([249,148,124.]); c=np.where((yy<frente)[...,None],topo*(1-.1*(U>n*.86)[...,None])+0,fx(cor)); o=o*(1-m[...,None])+c*m[...,None]
q=np.hypot((xx-xc)/a,(yy-yc)/b); gr=np.hypot((xx-xc)/a**2,(yy-yc)/b**2)/np.maximum(q,1e-6); t=(np.clip(2.2-np.abs(q-1)/np.maximum(gr,1e-6)+.5,0,1)*((xx>L(yy)-3)&(xx<D(yy)+3)))[...,None]; o=o*(1-t)+TR*t
d=np.sqrt(((o-bg)**2).sum(-1)); al=np.clip((d-22)/48,0,1); al[nd.binary_erosion(nd.binary_fill_holes(al>.9),iterations=3)]=1
bd=nd.distance_transform_edt(al>.5); F=np.where(((bd<3.2)|(al<1))[...,None],TR,o)
def red(im,k):
    q=im.copy(); q[...,:3]*=q[...,3:]/255; h,w=round(im.shape[0]*k),round(im.shape[1]*k); q=np.stack([np.array(Image.fromarray(q[...,i].astype('float32')).resize((w,h),Image.LANCZOS)) for i in range(4)],-1).clip(0,255); q[...,:3]=np.where(q[...,3:]>1,q[...,:3]*255/np.maximum(q[...,3:],1),0); return Image.fromarray(q.clip(0,255).round().astype('uint8'))
big=np.dstack([F,al*255]); disc=np.hypot(*np.mgrid[-2:3,-2:3])<2.4; esc=np.clip((360-F.sum(-1))/160,0,1)*al; g=nd.maximum_filter(esc,footprint=disc)[...,None]; gb=np.pad(big,((4,4),(4,4),(0,0))); peq=np.dstack([F*(1-g)+TR*g,np.maximum(al,nd.maximum_filter(al,footprint=disc))*255])
K=.66; G,P=red(big,K),red(peq,K*.62); G=G.crop(G.getbbox()); P=P.crop(P.getbbox()); T=Image.new('RGBA',(G.width+P.width+44,G.height)); T.paste(P,(0,G.height-P.height)); T.paste(G,(P.width+44,0)); T.save('mat-d067-c.png'); print(T.size,'pequeno/grande',P.height/G.height)
v=Image.new('RGB',(T.width*2+10,T.height+10),(220,232,250)); v.paste((16,44,82),(T.width+5,0,T.width*2+10,T.height+10)); v.paste(T,(0,5),T); v.paste(T,(T.width+8,5),T); v.resize((v.width*3//2,v.height*3//2)).save('v2.jpg',quality=90)
