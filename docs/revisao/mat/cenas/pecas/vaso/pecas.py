# monta as peças do vaso a partir das imagens geradas. Unidade = 1 px do desenho com o vaso no tamanho cheio (14 px por cm)
from chave import *
import json, os
from PIL import ImageDraw
UX,UY,CX,BY=1792/1536*7,1838/224,896.5,2262.5; ESC=3
info={}
def masc(p,sh):
    m=Image.new('L',(sh[1],sh[0]),0); ImageDraw.Draw(m).polygon([tuple(q) for q in p],fill=255); return np.asarray(m)>0
V=np.asarray(Image.open('vazio.png').convert('RGB')).astype(float); C=np.asarray(Image.open('cheio.png').convert('RGB')).astype(float); sh=V.shape[:2]
A=tira('vazio.png'); alfa=A[...,3]/255.; cor=A[...,:3].astype(float)
Li,Ld,Ei,Ed,y8,topo=437.5,1355,667.5,1125.5,1342.5,338
dentro=masc([(Ei,topo),(Ei,y8),(Li,y8),(Li,2262.5),(Ld,2262.5),(Ld,y8),(Ed,y8),(Ed,topo)],sh)
g=40; fora=masc([(Ei-g-6,topo-3),(Ei-g-6,y8-g-5),(Li-g-6,y8-g-5),(Li-g-6,2310),(Ld+g+7,2310),(Ld+g+7,y8-g-5),(Ed+g+7,y8-g-5),(Ed+g+7,topo-3)],sh)
nucleo=masc([(Ei+4,topo+7),(Ei+4,y8+4),(Li+4,y8+4),(Li+4,2258),(Ld-4,2258),(Ld-4,y8+4),(Ed-4,y8+4),(Ed-4,topo+7)],sh)
boca=masc([(620,topo-3),(690,290),(1270,290),(1170,topo-3)],sh)
luz=V.sum(-1); escuro=np.clip((430-luz)/230,0,1); escuro[(V[...,0]-V[...,1]>60)&(V[...,2]-V[...,1]>40)]=0   # quanto é contorno
VAZIO=np.array([200,230,245.])
# --- FUNDO: o de dentro do vidro (parede de trás) e a boca. O preenchimento é meio transparente: a folha aparece através
F=cor.copy(); a=np.zeros(sh); reg=nucleo|boca
brilho=np.clip((np.minimum(np.minimum(V[...,0],V[...,1]),V[...,2])-243)/9,0,1)*nucleo; brilho=ndimage.gaussian_filter(ndimage.binary_opening(brilho>.4,iterations=2).astype(float),1.0)*(ndimage.binary_dilation(brilho>.4,iterations=5))
br=ndimage.binary_dilation(brilho>.05,iterations=6)
fill=np.where((alfa<.5)[...,None]|br[...,None],VAZIO,cor)
# borda rosada das peças de dentro: onde o alfa é parcial, mistura com o claro
part=(alfa>=.5)&(alfa<.999); fill[part]=cor[part]*alfa[part,None]+VAZIO*(1-alfa[part,None])
e=np.where(br,0,escuro)
# por dentro, só dois tons: a parede de trás e o chão da caixa (sem as arestas de trás, que confundiam com outro vidro)
fill[nucleo]=VAZIO; chao=masc([(437,2262),(500+0,2120),(1355,2120),(1355,2262)],sh)&nucleo; fill[chao]=np.array([200,230,245.]); ln=np.zeros(sh,bool); ln[2117:2123,520:1355]=True; ln=ln&nucleo; fill[ln]=np.array([168,208,229.]); fill=ndimage.gaussian_filter(fill,(1,1,0)); a[reg]=.74; FU=np.dstack([fill,a*255])
# --- FRENTE: a moldura de vidro, o contorno, os brilhos e o lado (claro, meio transparente)
fr=fora&~nucleo; lado=(alfa>.02)&~fora&~boca&~nucleo; G=cor.copy(); b=np.zeros(sh)
b[fr]=np.maximum(alfa,0)[fr]; b[lado]=(alfa*(.74+.26*escuro))[lado]
b=np.where(nucleo,brilho*.62,b); G[nucleo]=255
# brilho: um risco curto e arredondado no alto de cada parte, à esquerda, como nos outros desenhos
im=Image.new('L',(sh[1],sh[0]),0); dd=ImageDraw.Draw(im)
for x,y,d,g in((742,470,95,18),(790,492,48,11),(520,1420,105,18),(572,1446,52,11)): dd.line([(x,y),(x-d*.62,y+d)],fill=255,width=g); [dd.ellipse([q[0]-g/2,q[1]-g/2,q[0]+g/2,q[1]+g/2],fill=255) for q in((x,y),(x-d*.62,y+d))]
b=np.where(nucleo,ndimage.gaussian_filter(np.asarray(im)/255.,1)*.85,b)
m=(escuro*~nucleo)[...,None]; G=G*(1-m)+np.array([58,44,36.])*m; claro=(fr&(escuro<.1))[...,None]; G=np.where(claro,G*.6+np.array([238,247,252.])*.4,G); bo=masc([(Ei+2,topo-12),(Ed-2,topo-12),(Ed-2,topo+22),(Ei+2,topo+22)],sh); b[bo]=0; im=Image.new('L',(sh[1],sh[0]),0); ImageDraw.Draw(im).line([(Ei-4,topo),(Ed+4,topo)],fill=255,width=7); ln=np.asarray(im)/255.; b=np.maximum(b,ln); G[ln>0]=np.array([58,44,36.]); FR=np.dstack([G,b*255])
# --- ÁGUA: o de dentro do vaso cheio
W=np.dstack([C,(dentro*255.)]); W[:426][...,3]=0
W[..., :3][masc([(462,440),(520,440),(520,2090),(462,2090)],sh)]=np.array([145,204,239.])
W[..., :3][masc([(680,440),(732,440),(732,1110),(680,1110)],sh)]=np.array([145,204,239.])
W[...,:3]=np.array([145,204,239.])
bx=(376,284,1512,2322)
FORA=None
def corta(M,nome,bx,q=88,fioext=False):
    M=M[bx[1]:bx[3],bx[0]:bx[2]].copy(); lw,lh=(bx[2]-bx[0])/UX,(bx[3]-bx[1])/UY; w,h=round(lw*ESC),round(lh*ESC)
    P=M.astype(float); P[...,:3]*=P[...,3:]/255; P=np.dstack([np.asarray(Image.fromarray(P[...,i].astype(np.float32)).resize((w,h),Image.LANCZOS)) for i in range(4)])
    al=np.clip(P[...,3:],0,255); P=np.dstack([np.clip(P[...,:3]/np.maximum(al/255,1e-3),0,255),al]).round().astype(np.uint8)
    if fioext: P=fio(P,1.1*ESC,so=FORA)
    Image.fromarray(P).save(f'out/{nome}.webp','WEBP',quality=q,method=6,alpha_quality=92)
    info[nome]=dict(x=round((bx[0]-CX)/UX,2),y=round((bx[1]-BY)/UY,2),w=round(lw,2),h=round(lh,2)); print(nome,info[nome],P.shape,os.path.getsize(f'out/{nome}.webp')//1024,'KB'); return P
# o fio claro não passa por dentro da boca do vaso
z=ndimage.binary_dilation(masc([(600,topo+6),(690,288),(1262,288),(1175,topo+6)],sh),iterations=2)[bx[1]:bx[3],bx[0]:bx[2]]; lw,lh=round((bx[2]-bx[0])/UX*ESC),round((bx[3]-bx[1])/UY*ESC); FORA=~(np.asarray(Image.fromarray((z*255).astype(np.uint8)).resize((lw,lh)))>90)
corta(FU,'fundo',bx); corta(W,'agua',(436,422,1358,2264)); corta(FR,'frente',bx,fioext=True)
# --- TORNEIRA
T=tira('torneira.png'); t=.14*1100/2400; m=int(T.shape[1]*.585)
def solta(R,nome,larg,ref):   # ref = (px,py) do ponto de apoio, em px do recorte
    P=salva(R,larg,ESC,f'out/{nome}.webp'); u=larg/R.shape[1]; info[nome]=dict(w=round(P.shape[1]/ESC,2),h=round(P.shape[0]/ESC,2),px=round((ref[0]*u*ESC+6)/P.shape[1],4),py=round((ref[1]*u*ESC+6)/P.shape[0],4)); print(nome,info[nome])
K=T[:,:m].copy(); b=caixa(K,0)
# a porca de cima sai: o cabo entra no lugar dela
K[:int(243/1100*2400)]=0; b=caixa(K,0); R=K[b[1]:b[3],b[0]:b[2]]; bocaX=563/1100*2400-b[0]; solta(R,'torneira',R.shape[1]*t,(bocaX,570/1100*2400-b[1])); info['torneira']['haste']=[round((369/1100*2400-b[0])*t,2),0]; info['torneira']['boca']=round(bocaX*t,2)
K=T[:,m:].copy(); b=caixa(K,0); R=K[b[1]:b[3],b[0]:b[2]]; solta(R,'cabo',R.shape[1]*t,((857/1100*2400-m)-b[0],R.shape[0]))
# --- ÁGUA QUE SE MEXE: respingos e bolha
S=tira('agua.png'); z=2400/1200; u=10/44/z   # o jato que vem desenhado no respingo tem 44 px e fica com 11 na tela
for i,(x0,y0,x1,y1) in enumerate([(895,40,1130,168),(895,196,1130,339),(865,380,1160,513),(895,545,1130,653)]):
    R=S[int(y0*z):int(y1*z),int(x0*z):int(x1*z)].copy(); cxs=(1014-x0)*z
    if i<3:   # tira o pedaço de jato que sobra em cima do respingo: o jato é outra peça
        pass
    if i==2:  # o risco da linha d'água embaixo sai; as pontas dela também
        pass
    im=R[:-8]
    solta_u=(x1-x0)*z*u; Q=salva(im,solta_u,ESC,f'out/respingo-{i+1}.webp',anel=False); info[f'respingo-{i+1}']=dict(w=round(Q.shape[1]/ESC,2),h=round(Q.shape[0]/ESC,2),px=round((cxs*u*ESC+6)/Q.shape[1],4),py=round((Q.shape[0]-6)/Q.shape[0],4))
R=S[int(700*z):int(848*z),int(943*z):int(1092*z)]; b=caixa(R,0); R=R[b[1]:b[3],b[0]:b[2]]; salva(R,8,ESC,'out/bolha.webp',anel=False); info['bolha']=dict(w=12,h=12)
N=tira('papel.png'); b=caixa(N,0); R=N[b[1]:b[3],b[0]:b[2]]; c=int(R.shape[0]*.22); lo=np.asarray(Image.fromarray(R[c:]).resize((R.shape[1],int((R.shape[0]-c)*.6)),Image.LANCZOS)); R=np.concatenate([R[:c],lo]); Q=salva(R,206,2.5,'out/papel.webp'); info['papel']=dict(w=round(Q.shape[1]/2.5,2),h=round(Q.shape[0]/2.5,2))
N=tira('papel.png'); b=caixa(N,0); R=N[b[1]:b[3],b[0]:b[2]]; c=int(R.shape[0]*.18); lo=np.asarray(Image.fromarray(R[c:]).resize((R.shape[1],int((R.shape[0]-c)*.27)),Image.LANCZOS)); R=np.concatenate([R[:c],lo])
w=R.shape[1]; a1,a2=int(w*.05),int(w*.34); b1,b2=int(w*.66),int(w*.80); alarga=lambda M,f: np.asarray(Image.fromarray(M).resize((int(M.shape[1]*f),M.shape[0]),Image.LANCZOS)); R=np.concatenate([R[:,:a1],alarga(R[:,a1:a2],3.8),alarga(R[:,b1:b2],4.6),R[:,b2:]],1); b=caixa(R,0); R=R[b[1]:b[3]]
Q=salva(R,390,2,'out/papel-fino.webp'); info['papel-fino']=dict(w=round(Q.shape[1]/2,2),h=round(Q.shape[0]/2,2))
json.dump(info,open('out/info.json','w'),indent=1); print(json.dumps(info)); print(sum(os.path.getsize('out/'+f) for f in os.listdir('out') if f.endswith('webp'))//1024,'KB')
