# Prova de montagem: o perfil (contorno + miolo) das barras, do aro e dos quadrados sai dos desenhos que já temos.
from PIL import Image
import numpy as np
from scipy import ndimage as nd
import os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','public','ilustracoes','flash2d','')
def abre(k): return np.array(Image.open(P+k+'.webp').convert('RGBA')).astype(float)
def perfil(im,c,n,L=14):
    "amostra perpendicular ao meio da barra, do centro para fora, com alfa pré-multiplicado"
    n=np.array(n,float); n/=np.hypot(*n); t=np.arange(-L,L+.01,.25)
    a=im.copy(); a[...,:3]*=a[...,3:]/255
    s=np.stack([nd.map_coordinates(a[...,k],[c[1]+n[1]*t,c[0]+n[0]*t],order=1) for k in range(4)],1)
    al=s[:,3]; m=al>128; cen=(t[m][0]+t[m][-1])/2
    d=np.arange(0,L,.25); f=lambda q:np.stack([np.interp(q,t,s[:,k]) for k in range(4)],1)
    r=(f(cen+d)+f(cen-d))/2; w=(t[m][-1]-t[m][0])/2
    r[d>w+2]=0
    return d,r,w
def dist(pts,H,W):
    yy,xx=np.mgrid[:H,:W].astype(float); D=np.full((H,W),1e9); pts=np.array(pts,float)
    for p,q in zip(pts[:-1],pts[1:]):
        v=q-p; L=max((v@v),1e-9); t=np.clip(((xx-p[0])*v[0]+(yy-p[1])*v[1])/L,0,1)
        D=np.minimum(D,np.hypot(xx-p[0]-t*v[0],yy-p[1]-t*v[1]))
    return D
class Tela:
    def __init__(s,W,H): s.W,s.H=W,H; s.a=np.zeros((H,W,4))
    def por(s,c): # c pré-multiplicado
        s.a=c+s.a*(1-c[...,3:]/255)
    def risco(s,pts,pf,esc=1.):
        d,r,w=pf; D=dist(pts,s.H,s.W)/esc; s.por(np.stack([np.interp(D,d,r[:,k],right=0) for k in range(4)],-1))
    def ponto(s,c,raio,cor,contorno=(43,39,34),e=2.6):
        yy,xx=np.mgrid[:s.H,:s.W]; D=np.hypot(xx-c[0],yy-c[1])
        for R,k in((raio,contorno),(raio-e,cor)):
            al=np.clip(R-D+.5,0,1)*255; s.por(np.dstack([np.full_like(al,v)*al/255 for v in k]+[al]))
    def pol(s,pts,cor,al=255):
        from PIL import ImageDraw
        m=Image.new('L',(s.W*4,s.H*4),0); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in pts],fill=al); m=np.array(m.resize((s.W,s.H),Image.LANCZOS)).astype(float)
        s.por(np.dstack([m*v/255 for v in cor]+[m]))
    def peca(s,im,x,y,w=None,h=None):
        q=im.copy(); q[...,:3]*=q[...,3:]/255; q=Image.merge('RGBA',[Image.fromarray(q[...,k].clip(0,255).astype('uint8')) for k in range(4)])
        if w: q=q.resize((round(w),round(h)),Image.LANCZOS)
        q=np.array(q).astype(float); c=np.zeros_like(s.a); H,W=q.shape[:2]; x,y=round(x),round(y); c[y:y+H,x:x+W]=q; s.por(c)
    def grava(s,f):
        a=s.a.copy(); al=np.maximum(a[...,3:],1e-3); a[...,:3]=a[...,:3]*255/al; im=Image.fromarray(a.clip(0,255).astype('uint8')); im=im.crop(im.getbbox()); im.save(f); return im
d31=abre('mat-d031'); d43=abre('mat-d043'); d07=abre('mat-d007'); d37=abre('mat-d037')
u=np.array([209-51,20-314.]); nb=(u[1],-u[0]); u2=np.array([373-209,314-20.]); ny=(u2[1],-u2[0])
AZ=perfil(d31,(130,167),nb); AM=perfil(d31,(291,167),ny); CO=perfil(d31,(210,316),(0,1)); EI=perfil(d43,(100,329),(0,1)); 
if __name__=='__main__':
    for n,p in(('AZ',AZ),('AM',AM),('CO',CO),('EI',EI)): print(n,'meia largura',round(p[2],2),'centro',p[1][0].round(),'contorno',p[1][np.searchsorted(p[0],p[2]-1)].round())
    # aro do d031
    a=d31[...,3]>128; r=[]
    for an in np.deg2rad([0,20,160,180,200,90-45+5]):
        t=np.arange(150,215,.25); v=nd.map_coordinates(d31[...,3],[210+np.sin(an)*t,209+np.cos(an)*t],order=1); m=v>128; print(round(np.degrees(an)),t[m][0],t[m][-1])
    ys,xs=np.where(a); print(xs.min(),xs.max(),ys.min(),ys.max())
