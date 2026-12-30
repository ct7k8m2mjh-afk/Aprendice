# corta o camaleão em peças que se mexem (cauda, corpo, pés de cá, mandíbula, cabeça). Rodar de dentro desta pasta: python3 camaleao.py
# Medidas em "unidades" da folha vista com 1200 de largura (a imagem tem 2400: K = 2). ESC px por px do desenho; U = px do desenho por unidade.
import sys; sys.path.insert(0,'../vaso')
from chave import *
from PIL import ImageDraw
import json, os
K=2; U=.156; ESC=4; os.makedirs('out',exist_ok=True)
A=tira('bruto-camaleao.webp'); H,W=A.shape[:2]
VERDE=np.array(A[int(450*K),int(720*K),:3],float); FAIXA=np.array(A[int(400*K),int(545*K),:3],float); TINTA=(48,28,22)
def poli(p,ss=1):
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([(x*K,y*K) for x,y in p],fill=255); return np.asarray(m)>0
def curva(P,n=24):
    """Catmull-Rom pelos pontos"""
    P=[P[0]]+list(P)+[P[-1]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=[np.array(q,float) for q in P[i-1:i+3]]
        for k in range(n):
            t=k/n; o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o+[tuple(P[-1])]
def linha(R,p,w):
    m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m); q=[(x*K,y*K) for x,y in p]; d.line(q,fill=255,width=int(w*K),joint='curve')
    for x,y in q: r=w*K/2; d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    m=np.asarray(m.filter(ImageFilter.GaussianBlur(1)))/255.; O=R.astype(float); O[...,:3]=O[...,:3]*(1-m[...,None])+np.array(TINTA)*m[...,None]; O[...,3]=np.maximum(O[...,3],m*255); return O.round().astype(np.uint8)
def pinta(R,m,cor):
    m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)))/255.; O=R.astype(float); O[...,:3]=O[...,:3]*(1-m[...,None])+cor*m[...,None]; O[...,3]=np.maximum(O[...,3],m*255); return O.round().astype(np.uint8)
def so(R,m):
    O=R.copy(); O[...,3]=np.where(m,O[...,3],0); r,n=ndimage.label(O[...,3]>40); t=ndimage.sum(np.ones_like(r),r,range(1,n+1)) # sem as migalhas do corte
    O[...,3]=np.where(np.isin(r,[i+1 for i in range(n) if t[i]>2500])|(r==0),O[...,3],0); return O
def grossa(R,n):
    """o contorno fica mais grosso: em 150 px de largura, o da folha sumiria"""
    a=R[...,3]; L=np.where(a>128,R[...,:3]@np.array([.3,.59,.11]),255); m=ndimage.minimum_filter(L,footprint=np.hypot(*np.mgrid[-(n//2):n//2+1,-(n//2):n//2+1])<=n/2); peso=np.clip((66-m)/26,0,1)*(a>8); O=R.astype(float)
    for i,c in enumerate(TINTA): O[...,i]=O[...,i]*(1-peso)+c*peso
    return O.round().astype(np.uint8)
# 1. as faixas da cauda (o mascote tem a cauda listrada)
meio=curva([(262,452),(196,540),(158,650),(178,752),(248,818),(330,806),(372,742),(340,690),(290,694)])
D=[0]
for a,b in zip(meio,meio[1:]): D.append(D[-1]+np.hypot(b[0]-a[0],b[1]-a[1]))
T=A.copy(); claro=(A[...,:3]@np.array([.3,.59,.11]))
for ini,larg in ((44,34),(118,32),(190,30),(260,28),(328,26),(394,22),(452,20),(505,16)):
    P,Q=[],[]
    for s in np.linspace(ini,ini+larg,8):
        i=int(np.searchsorted(D,s)); i=min(max(i,1),len(meio)-2); a,b=np.array(meio[i-1]),np.array(meio[i+1]); d=(b-a)/np.hypot(*(b-a)); n=np.array([-d[1],d[0]]); g=62 if s<120 else 52 if s<240 else 44 if s<330 else 36; P.append(tuple(np.array(meio[i])+n*g)); Q.append(tuple(np.array(meio[i])-n*g*(1 if s<330 else .75)))
    m=poli(P+Q[::-1])&(claro>95)&(A[...,3]>200)&(np.mgrid[0:H,0:W][1]<405*K); m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)))/255.
    T[...,:3]=(T[...,:3]*(1-m[...,None])+np.clip(T[...,:3]*(FAIXA/VERDE),0,255)*m[...,None]).round().astype(np.uint8)
A=T
# 2. a boca: a linha é da cabeça; a mandíbula é o que fica embaixo dela
BOCA=curva([(846,398),(866,411),(900,419),(945,419),(1000,411),(1050,404),(1077,401)]); desce=lambda p,d:[(x,y+d) for x,y in p]
QUEIXO=[(1100,404),(1100,460),(1000,530),(905,540),(886,500)]
mand=poli(desce(BOCA,4)+QUEIXO)
cab=poli([(738,10),(738,60),(750,130),(758,200),(759,262),(752,280),(746,300),(750,338),(768,380),(786,430),(812,478),(822,530),(1110,560),(1110,10)])
olho=np.hypot(*(np.mgrid[0:H,0:W]/K-np.array([323.5,917.5])[:,None,None]))<61
C=pinta(A,olho,VERDE)
mand2=poli(desce(BOCA,4)+QUEIXO[:3]+[(925,540),(902,500)]) # a garganta entra um pouco por cima da mandíbula: sem fresta
cabeca=so(C,cab&~mand2); jaw=linha(so(C,mand),[p for p in desce(BOCA,4) if p[0]>852],4)
# 3. o pescoço, que aparece quando a cabeça abaixa
NUCA=curva([(716,236),(770,252),(826,280),(872,330),(890,390),(884,450),(858,492),(812,512)])
corpo=so(A,~cab|poli([(690,240),(760,250),(760,340),(800,440),(820,520),(690,520)])); corpo=linha(pinta(corpo,poli(NUCA+[(790,440),(762,380),(742,300)])&cab,VERDE),NUCA,4)
corpo=pinta(corpo,poli([(745,262),(768,262),(790,380),(786,430),(806,490),(790,500),(765,430),(746,340)]),VERDE)
# 4. a cauda, com sobra por baixo do corpo
corte=[(268,352),(300,440),(322,512),(352,548),(330,600),(300,640)]
cauda=so(A,poli([(0,300),(262,352),(318,400),(352,470),(362,545),(420,640),(420,896),(0,896)])&~poli([(345,535),(430,535),(480,700),(370,700),(366,600)])); corpo=so(corpo,~poli([(0,300)]+corte+[(366,600),(366,700),(410,720),(410,896),(0,896)]))
# 5. os pés de cá, por cima do galho
pes=so(A,poli([(366,570),(470,570),(476,700),(366,700)])|poli([(690,570),(792,570),(796,700),(690,700)]))
info={}
def suaviza_testa(R):
    """a ruga em cima do olho vira verde-escura: preta, ela o deixava bravo"""
    m=poli([(845,240),(925,226),(985,262),(1052,345),(1036,356),(975,300),(940,262),(862,272)])&(R[...,:3]@np.array([.3,.59,.11])<120)&(R[...,3]>200); m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5)))/255.
    O=R.astype(float); O[...,:3]=O[...,:3]*(1-m[...,None])+np.array([62,130,72])*m[...,None]; return O.round().astype(np.uint8)
def poe(R,nome,pivo,fio_=True):
    if nome=='cabeca': R=suaviza_testa(R)
    R=grossa(R,17); b=caixa(R,2); Q=R[b[1]:b[3],b[0]:b[2]]; larg=(b[2]-b[0])/K*U; P=salva(Q,larg,ESC,f'out/{nome}.webp',90,anel=False); pw,ph=P.shape[1]/ESC,P.shape[0]/ESC; e=(P.shape[1]-12)/(b[2]-b[0])
    if fio_: F=fio(P,1.1*ESC); d=ndimage.binary_fill_holes(F[...,3]>150); F[...,:3]=(252,250,245); F[...,3]=np.where(d,158,F[...,3]); Image.fromarray(F).save(f'out/{nome}-fio.webp','WEBP',quality=50,method=6,alpha_quality=80) # o fio claro, por trás de tudo
    info[nome]=dict(w=round(pw,2),h=round(ph,2),px=round(((pivo[0]*K-b[0])*e+6)/P.shape[1],4),py=round(((pivo[1]*K-b[1])*e+6)/P.shape[0],4))
poe(cauda,'cauda',(318,462)); poe(corpo,'corpo',(600,645)); poe(pes,'pes',(600,645),False); poe(cabeca,'cabeca',(800,440)); poe(jaw,'mandibula',(846,398))
print(json.dumps(info)); print(sum(os.path.getsize('out/'+f) for f in os.listdir('out') if f.endswith('webp'))//1024,'KB'); print(VERDE,FAIXA)

# 6. a caixa sem as abas dos lados: por ali passa a língua. Mesma medida de ../caixa/caixa.webp e ../caixa/frente.webp
P='../../../../../../app/public/ilustracoes/cenas/caixa/'
def sem(nome):
    i=np.asarray(Image.open('../caixa/'+nome+'.webp').convert('RGBA')).copy(); h,w=i.shape[:2]; m=Image.new('L',(w*4,h*4),0); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in [(222,0),(645,0),(660,74),(725,245),(725,403),(142,403),(142,245),(207,74)]],fill=255); m=np.asarray(m.resize((w,h),Image.LANCZOS))/255.
    i[...,3]=(i[...,3]*m).round(); i=i[:,136:732]; r=fio(i,3.3) if nome=='caixa' else i; Image.fromarray(r).save(f'out/{nome}-lisa.webp','WEBP',quality=88,method=6,alpha_quality=95); print(nome,i.shape,'px',(.5048*867-136)/596)
sem('caixa'); sem('frente')
# 7. a borda da frente da bandeja, que passa na frente da bola (medidas na imagem ampliada 3 vezes)
i=np.asarray(Image.open(P+'bandeja.webp').convert('RGBA')).copy(); h,w=i.shape[:2]; m=Image.new('L',(w*4,h*4),0)
ImageDraw.Draw(m).polygon([(x*4/3,y*4/3) for x,y in [(0,150)]+curva([(66,186),(110,208),(200,226),(340,238),(570,243),(800,238),(940,223),(1030,206),(1070,186)])+[(1134,150),(1134,417),(0,417)]],fill=255)
i[...,3]=(i[...,3]*(np.asarray(m.resize((w,h),Image.LANCZOS))/255.)).round(); Image.fromarray(i).save('out/bandeja-frente.webp','WEBP',quality=88,method=6,alpha_quality=95)
