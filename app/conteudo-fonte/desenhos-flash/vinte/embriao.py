# bio-d077: o cordão dava a volta por trás e aparecia saindo do traseiro; nos esquemas ele sai da barriga. O embrião (peça gerada) gira dentro da bolsa até a
# barriga ficar virada para a gema, as costas para cima, como no embrião de galinha de 5 dias; o pedaço reto do cordão, que já era assim, sobe até a barriga.
import numpy as np,sys
from PIL import Image,ImageDraw
from scipy import ndimage as nd
ANG=float(sys.argv[1]) if len(sys.argv)>1 else 72.; r=np.array(Image.open('bio-d077b.png').convert('RGB')).astype(float); H,W=r.shape[:2]; yy,xx=np.mgrid[:H,:W]; K=4
def pol(p): m=Image.new('L',(W*K,H*K)); ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in p],fill=255); return np.array(m.resize((W,H),Image.LANCZOS))/255.
agua=np.median(r[465:485,680:700].reshape(-1,3),0); esc=r.sum(-1)<250
# bolsa: o maior pedaço de água, com os buracos tapados
ag=np.abs(r-agua).sum(-1)<24; l,n=nd.label(ag); t=np.bincount(l.ravel()); t[0]=0; bolsa=l==t.argmax(); q=np.argwhere(nd.binary_opening(bolsa,iterations=4)); (y0,x0),(y1,x1)=q.min(0),q.max(0); cx,cy,R=(x0+x1)/2,(y0+y1)/2,(x1-x0+y1-y0)/4; print('bolsa',cx,cy,R,'água',agua)
bolsa=np.hypot(xx-cx,yy-cy)<R-3; cordao=(yy>608)&(np.abs(xx-512)<22); branco=(r.min(-1)>212)&bolsa&(np.abs(r-agua).sum(-1)>24); l,n=nd.label(bolsa&~ag&~branco&~cordao); t=np.bincount(l.ravel()); t[0]=0; emb=nd.binary_fill_holes(l==t.argmax()); print('embrião',emb.sum(),np.argwhere(emb).min(0),np.argwhere(emb).max(0))
PELE=np.median(r[520:540,540:580].reshape(-1,3),0); TR=np.array([58,28,18.])
aE=np.clip((nd.gaussian_filter(emb.astype(float),1.8)-.56)*3+.5,0,1); P=r.copy()
# a volta do cordão por trás da perna sai; a linha da barriga, que ela interrompia, é ligada
laco=pol([(485,469),(478,461),(460,456),(440,459),(426,478),(426,502),(437,508.5),(447,525.5),(455,519.5),(461,515.5),(465,500),(473,482)]); aE=aE*(1-laco)
for c_,q_ in(((489,469),6.5),((478,489),6)): m=np.clip(q_-np.hypot(xx-c_[0],yy-c_[1])+.5,0,1)[...,None]; P=P*(1-m)+PELE*m
b_=[(499,455),(489,463),(480,474),(472,488),(466.5,502),(463,517)]; m=Image.new('L',(W*K,H*K)); g=ImageDraw.Draw(m); g.line([(x*K,y*K) for x,y in b_],fill=255,width=17,joint='curve'); l_=np.array(m.resize((W,H),Image.LANCZOS))/255.; P=P*(1-l_[...,None])+TR*l_[...,None]; aE=np.maximum(aE,l_)
c_=[(466,608.3),(480,609.4),(494,609),(508,607),(522,603.4),(536,598.4)]; m=Image.new('L',(W*K,H*K)); g=ImageDraw.Draw(m); g.polygon([(x*K,y*K) for x,y in c_+[(536,570),(466,570)]],fill=255); aE=np.maximum(aE,np.array(m.resize((W,H),Image.LANCZOS))/255.); m=Image.new('L',(W*K,H*K)); g=ImageDraw.Draw(m); g.line([(x*K,y*K) for x,y in c_],fill=255,width=19,joint='curve'); l_=np.array(m.resize((W,H),Image.LANCZOS))/255.; P=P*(1-l_[...,None])+TR*l_[...,None]; aE=np.maximum(aE,l_)
# contorno de fora limpo, sem azul
fora=(aE>.001)&(nd.distance_transform_edt(aE>.5)<2.2); P[fora]=TR; P[aE<=.5]=TR
ESC=float(sys.argv[2]) if len(sys.argv)>2 else .8; OX,OY=(float(v) for v in(sys.argv[3:5] if len(sys.argv)>4 else (481,424)))
q=np.dstack([P*aE[...,None],aE*255]); g_=np.radians(ANG); e0=np.array([500.,415.])
X,Y=(xx-OX)/ESC,(yy-OY)/ESC; sx=e0[0]+X*np.cos(g_)-Y*np.sin(g_); sy=e0[1]+X*np.sin(g_)+Y*np.cos(g_)
pre=nd.gaussian_filter(q,(.35,.35,0)); E=np.stack([nd.map_coordinates(pre[...,k],[sy,sx],order=1) for k in range(4)],-1); aR=E[...,3:]/255; cR=E[...,:3]
# bolsa: água limpa por baixo, com os brilhos que já tinha
o=r.copy(); disco=bolsa&(np.hypot(xx-cx,yy-cy)<R-1); brilho=np.zeros((H,W),bool); l,n=nd.label(nd.binary_opening((r.min(-1)>205)&(np.hypot(xx-cx,yy-cy)>R*.72)&disco&~emb)); t=np.bincount(l.ravel()); t[0]=0; brilho=(t>350)[l]; brilho=nd.binary_dilation(brilho,iterations=2)
lim=disco&~brilho&(nd.binary_dilation(emb,iterations=5)|cordao|(np.abs(xx-512)<24)&(yy>600)); o[lim]=agua
# o cordão sai do meio da barriga, entre a asa e a perna, faz uma curva sem tocar no pé nem na cauda e desce até a gema; cor e grossura do trecho que já existia
lin=r[641:645,486:536].mean(0); ac=(np.abs(lin-np.median(r[641:645,470:480].reshape(-1,3),0)).sum(-1)>50); i_=np.nonzero(ac)[0]; hw=(i_[-1]-i_[0]+1)/2; c0=486+(i_[0]+i_[-1])/2; CP=np.median(lin[int(c0-486)-2:int(c0-486)+3],0); print('cordão',c0,hw,CP)
from scipy.interpolate import CubicSpline
pts=np.array([(543,456),(521,473),(500,500),(493.5,535),(498,575),(c0-1.5,615),(c0,640),(c0,654.)]); u=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]; cs=CubicSpline(u,pts)(np.linspace(0,u[-1],1500))
from scipy.spatial import cKDTree
z=(slice(440,655),slice(470,560)); DD=np.full((H,W),99.); DD[z]=cKDTree(cs).query(np.stack([xx[z].ravel(),yy[z].ravel()],1))[0].reshape(DD[z].shape)
for w_,c_ in((hw,TR),(hw-4.4,CP)): m=np.clip(w_-DD+.5,0,1)[...,None]; o=o*(1-m)+c_*m
o=o*(1-aR)+cR; Image.fromarray(o.clip(0,255).round().astype('uint8')).save('bio-d077-c.png'); Image.fromarray(o[180:940,180:850].clip(0,255).round().astype('uint8')).save('z8.png')
