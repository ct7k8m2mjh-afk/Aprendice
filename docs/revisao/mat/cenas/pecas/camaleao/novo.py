# O CAMALEÃO NOVO (Rodada 7): das folhas bruto-novo-*.webp para as peças que se mexem, em cores chapadas e três peles. Rodar nesta pasta: python3 novo.py
# 1) cada ponto vira uma cor da paleta (o desenho fica limpo como vetor); 2) capacete, pescoço e barriga são completados; 3) corta e pinta.
# Medidas em unidades da folha com 1500 de largura (a imagem tem 2752).
import numpy as np, os, json
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
from scipy.spatial import cKDTree
K=2752/1500; TOPO=110; os.makedirs('out',exist_ok=True)
NOMES=['fundo','tinta','pele','luz','faixa','faixaluz','barriga','lima','creme','papo','boca','fundoboca','lingua','narina']
COR=np.array([(255,0,205),(62,34,24),(130,152,34),(165,190,95),(58,108,58),(98,152,98),(48,88,46),(196,234,44),(240,216,170),(200,208,142),(128,42,52),(82,26,36),(236,122,132),(104,118,40)],float); ID={n:i for i,n in enumerate(NOMES)}
def rotula(f):
    A=np.asarray(Image.open(f).convert('RGB')).astype(float); A=np.pad(A,((int(TOPO*K),40),(0,120),(0,0)),mode='edge'); A[:int(TOPO*K)+8]=(255,0,205)
    mg=(np.minimum(A[...,0],A[...,2])-A[...,1]>120)&(A[...,0]>190); L=cKDTree(COR).query(A.reshape(-1,3))[1].reshape(A.shape[:2]).astype(np.uint8); L[mg]=0; L[(L==0)&~mg]=ID['tinta']
    # a mistura fina entre duas cores não é uma cor: some
    for n in ('faixa','faixaluz','barriga','narina','luz','papo','boca','fundoboca','creme','pele'):
        m=L==ID[n]; fino=m&~ndimage.binary_opening(m,iterations=10 if n in ('boca','fundoboca') else 5 if n=='papo' else 3); i=ndimage.distance_transform_edt(fino,return_distances=False,return_indices=True); L[fino]=L[i[0],i[1]][fino]
    return L
Y=lambda y:(y+TOPO)*K
def masc(sh,p): m=Image.new('L',(sh[1],sh[0]),0); ImageDraw.Draw(m).polygon([(x*K,Y(y)) for x,y in p],fill=255); return np.asarray(m)>0
def curva(P,n=20):
    P=[P[0]]+list(P)+[P[-1]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=[np.array(q,float) for q in P[i-1:i+3]]
        for k in range(n): t=k/n; o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    return o+[tuple(P[-1])]
def traco(sh,p,w):
    m=Image.new('L',(sh[1],sh[0]),0); d=ImageDraw.Draw(m); q=[(x*K,Y(y)) for x,y in p]; d.line(q,fill=255,width=int(w*K),joint='curve'); r=w*K/2
    for x,y in q: d.ellipse((x-r,y-r,x+r,y+r),fill=255)
    return np.asarray(m)>0
def bola(L,x,y,r,cor,so=None,ry=None):
    m=Image.new('L',(L.shape[1],L.shape[0]),0); ry=ry or r; ImageDraw.Draw(m).ellipse(((x-r)*K,Y(y-ry),(x+r)*K,Y(y+ry)),fill=255); m=np.asarray(m)>0; L[m if so is None else m&np.isin(L,so)]=ID[cor]
# ---------- a cabeça: o mesmo corte nas quatro bocas
CORTE=[(996,-109),(996,45),(1000,119),(1006,187),(1010,238),(998,280),(990,320),(993,352),(1004,382),(1026,412),(1034,440),(1050,500),(1082,540),(1086,590),(1080,760),(1560,760),(1560,-109)]
OLHO=(1220,331); LONGE=(1388,310)
def cabeca(f):
    L=rotula(f); sh=L.shape
    b=masc(sh,[(1120,395),(1475,395),(1475,760),(1120,760)]); L[~b&np.isin(L,[ID['boca'],ID['fundoboca'],ID['lingua']])]=ID['tinta']
    for n in ('boca','fundoboca','lingua'):
        r,q=ndimage.label(L==ID[n]); t=ndimage.sum(np.ones_like(r),r,range(1,q+1)); L[np.isin(r,np.nonzero(np.array(t)<4000)[0]+1)]=ID['tinta']
    L[masc(sh,[(1050,500),(1475,455),(1475,760),(1050,760)])&(L==ID['faixa'])]=ID['barriga']
    # o olho de lá e o miolo do de cá são riscados na cena
    face=curva([(1352,240),(1374,272),(1394,312),(1414,350),(1432,388),(1441,404)]); fora=masc(sh,face+[(1475,404),(1475,225)]); L[fora]=0; L[traco(sh,face,12)]=ID['tinta']
    L[masc(sh,curva([(1129,331),(1156,266),(1220,239),(1284,266),(1312,331),(1284,396),(1220,423),(1156,396),(1129,331)]))]=ID['pele']
    # o capacete mais alto, com a ponta para trás: estica o que está acima da linha dos olhos
    y0,k=235,1.36; yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(float); y=yy/K-TOPO; x=xx/K; d=np.clip(y0-y,0,None); vy=np.where(y<y0,y0-d/k,y); vx=x+0.055*d*np.clip((1330-x)/200,0,1); vx=np.where(y<y0,vx,x)
    L=ndimage.map_coordinates(L,[np.clip((vy+TOPO)*K,0,sh[0]-1),np.clip(vx*K,0,sh[1]-1)],order=0)
    # as duas faixas escuras do capacete
    for p in ([(1085,18),(1102,40),(1112,120),(1122,190),(1112,246),(1092,250),(1088,190),(1078,100)],[(1130,38),(1160,72),(1186,150),(1200,205),(1176,214),(1152,150),(1135,90)]): L[masc(sh,curva(p+[p[0]]))&(L==ID['pele'])]=ID['faixa']
    # as escamas da bochecha
    for a,b,r in ((1090,318,13),(1112,346,13),(1086,352,13),(1108,378,11),(1084,384,11)): bola(L,a,b,r,'narina',[ID['pele']])
    L=sorri(L,'sem-pernas' in f); L=abre(L) if 'meia' in f else L; L=engrossa(L); L[~masc(sh,CORTE)]=0; return L
# ---------- o sorriso do retrato: o canto da boca sobe até embaixo do olho, o meio desce, a ponta sobe; nas quatro bocas
def sorri(L,fechada):
    yy,xx=np.mgrid[0:L.shape[0],0:L.shape[1]].astype(float); y=yy/K-TOPO; x=xx/K
    d=np.interp(x,[1040,1090,1135,1180,1250,1330,1400,1445,1500],[0,-26,-38,-14,14,14,-2,-12,-12]); d=ndimage.gaussian_filter1d(d,14*K,axis=1); v=np.clip((y-335)/70,0,1)*np.clip((620-y)/110,0,1)
    L=ndimage.map_coordinates(L,[np.clip(yy-d*v*K,0,L.shape[0]-1),xx],order=0)
    if fechada: # a boca fechada é só um risco: mais grosso, para o sorriso aparecer no tamanho real
        b=masc(L.shape,[(1100,360),(1200,400),(1330,428),(1448,415),(1448,480),(1180,520),(1100,430)]); t=ndimage.binary_dilation((L==ID['tinta'])&b,iterations=int(3.2*K)); L=L.copy(); L[t&b&(L!=0)]=ID['tinta']
    return L
# ---------- a boca "meia" mais aberta: no tamanho real a original virava um risco e o rosto parecia sério
def abre(L,mais=1.4):
    dentro=np.isin(L,[ID['boca'],ID['fundoboca'],ID['lingua']]); dentro[:int(Y(400))]=False; H,W=L.shape; xs=np.nonzero(dentro.sum(0)>6)[0]
    topo=np.interp(np.arange(W),xs,dentro[:,xs].argmax(0)); base=np.interp(np.arange(W),xs,H-1-dentro[::-1][:,xs].argmax(0)); v=np.where(np.arange(W)<xs[0],0,base-topo)
    topo=ndimage.gaussian_filter1d(topo,8*K); v=ndimage.gaussian_filter1d(v,12*K); v=np.maximum(v,1e-3); d=mais*np.maximum(v,.72*np.maximum.accumulate(v)); yy,xx=np.mgrid[0:H,0:W].astype(float); g=v+d # o queixo desce inteiro, até a ponta
    y=np.where(yy<topo,yy,np.where(yy<topo+g,topo+(yy-topo)*v/g,yy-d)); return ndimage.map_coordinates(L,[np.clip(y,0,H-1),xx],order=0)
# ---------- a cabeça virada para o aluno (rodada "mais movimentos", 31/12/2026): sem boca, porque a boca que fala é riscada na cena (bicho.mjs); o queixo é outra peça e desce
FC=lambda P:[((x+850)*1500/1376,y*1500/1376) for x,y in P]
def frente():
    L=rotula('bruto-novo-frente.webp'); sh=L.shape
    L[~masc(sh,FC([(60,-60),(74,150),(82,205),(72,235),(67,290),(73,330),(84,352),(102,378),(103,405),(109,436),(125,462),(150,481),(185,491),(172,512),(170,570),(420,570),(526,430),(526,-60)]))]=0
    L[np.isin(L,[ID['boca'],ID['fundoboca'],ID['lingua']])]=ID['tinta']; ox,oy=FC([(157,310)])[0]; bola(L,ox,oy,60,'pele'); # o olho de cá anda durante a virada
    # as contas da sobrancelha saem: a sobrancelha que se mexe é riscada na cena
    for p in ([(132,262),(136,225),(165,203),(200,212),(232,250),(252,300),(270,345),(256,352),(232,330),(205,270)],[(386,214),(372,214),(340,262),(322,310),(308,342),(322,352),(345,330),(372,270),(398,240)]):
        m=masc(sh,FC(p)); L[m&(L!=0)]=ID['pele']
    # o espaço da boca: o queixo desce
    yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(float); y=yy/K-TOPO; x=xx/K; a,b,k=425,520,1.42; c=a+(b-a)*k; vy=np.where(y<a,y,np.where(y<c,a+(y-a)/k,y-(c-b)))
    # o capacete tem a mesma altura do outro
    y0,e=225,1.36; vy=np.where(y<y0,y0-(y0-y)/e,vy); L=ndimage.map_coordinates(L,[np.clip((vy+TOPO)*K,0,sh[0]-1),xx],order=0)
    for p in ([(1072,-20),(1092,-24),(1108,60),(1122,150),(1136,214),(1112,218),(1098,150),(1084,60)],[(1130,-34),(1152,-30),(1174,50),(1190,130),(1206,206),(1184,214),(1168,140),(1150,50)]): L[masc(sh,curva(p+[p[0]]))&(L==ID['pele'])]=ID['faixa']
    L=engrossa(L); return L
QUEIXO=500 # daqui para baixo é queixo
def partes_da_frente():
    L=frente(); q=L.copy(); q[:int(Y(QUEIXO))]=0; return L,q
# ---------- o corpo e a cauda, sem a cabeça e sem os restos de perna
def corpo():
    L=rotula('bruto-novo-sem-pernas.webp'); sh=L.shape; T=ID
    L[masc(sh,[(1000,-100),(985,120),(990,215),(1008,250),(1000,330),(1025,420),(1030,540),(1090,560),(1090,700),(1600,700),(1600,-100)])]=0
    # o pescoço, que fica por baixo da cabeça
    L[masc(sh,curva([(960,212),(1040,245),(1120,300),(1170,400),(1165,500),(1120,556),(1040,572),(960,590),(930,400),(960,212)]))]=T['pele']
    baixo=curva([(300,477),(360,482),(420,498),(480,527),(545,562),(610,588),(700,606),(800,611),(900,604),(1000,583),(1090,562),(1130,548)])
    L[masc(sh,baixo+[(1130,900),(430,900),(430,560),(380,480)])&(np.arange(sh[1])[None]>430*K)]=0
    area=masc(sh,[(440,440),(1040,440)]+baixo[::-1][:-70]); L[area&~np.isin(L,[T['creme']])]=T['pele']
    for e,d in (([(545,430),(562,470),(585,520),(618,600)],[(655,620),(640,560),(618,490),(607,430)]),([(696,430),(704,490),(722,560),(735,620)],[(800,620),(788,560),(774,490),(768,430)]),([(850,430),(856,490),(866,540),(880,610)],[(935,600),(915,540),(907,490),(910,430)])): L[masc(sh,e+d)&area]=T['faixa']
    sob=[(x,y-(12+34*min(1,max(0,(x-430)/160)))) for x,y in baixo if x>430]; L[masc(sh,sob+[(1130,700),(440,700)])&area]=T['barriga']; L[traco(sh,baixo,12)]=T['tinta']
    for gx,gy in ((392,392),(960,330)):
        for a,b in ((0,0),(30,-8),(15,24),(44,20),(28,48),(-14,28)): bola(L,gx+a,gy+b,14,'narina',[T['pele']])
    return L
# ---------- contorno de fora mais grosso que o de dentro
def engrossa(L,r=9):
    d=ndimage.distance_transform_edt(L==0); L=L.copy(); L[(d>0)&(d<=r*K)]=ID['tinta']; return L
def beira(L,n=8,ate=196,passo=40):
    """8 contas na borda da frente do capacete, a partir da ponta, com o meio na beira do contorno"""
    s=[(np.nonzero(L[int(Y(y))])[0].max()/K,y) for y in range(-100,ate) if L[int(Y(y))].any()]; o=[]; falta=26
    for a,b in zip(s,s[1:]):
        falta-=np.hypot(b[0]-a[0],b[1]-a[1])
        if falta<=0 and len(o)<n: o.append((b[0]+1,b[1]-1)); falta=passo
    return o
def conta_atras(L,pts,r):
    O=L.copy(); N=np.zeros_like(L)
    for x,y in pts: bola(N,x,y,r,'tinta'); bola(N,x,y,r-9,'papo')
    O[(L==0)]=N[L==0]; return O
PELES={'verde':dict(pele='#77A52A',luz='#9CC24F',faixa='#35723B',faixaluz='#579359',barriga='#2B5C31',narina='#5F8A22'),
 'azul':dict(pele='#4078C0',luz='#74A2DC',faixa='#2A5594',faixaluz='#4C7AB8',barriga='#22467C',narina='#3263A4'),
 'laranja':dict(pele='#DE6E2E',luz='#F09A62',faixa='#A8431F',faixaluz='#C76539',barriga='#8C3617',narina='#C05820')}
FIXO=dict(tinta='#3A2C24',lima='#D8DA45',creme='#CFB88C',papo='#A9B677',boca='#8A3038',fundoboca='#5E1F28',lingua='#EE8F93')
hx=lambda s:[int(s[i:i+2],16) for i in (1,3,5)]
def salva(L,nome,box,px):
    """box em unidades; px = pontos do arquivo por unidade"""
    x0,y0,x1,y1=box; R=L[int(Y(y0)):int(Y(y1)),int(x0*K):int(x1*K)]; w,h=round((x1-x0)*px),round((y1-y0)*px)
    for p,c in PELES.items():
        C=np.zeros((len(NOMES),3)); 
        for n,i in ID.items():
            if n!='fundo': C[i]=hx({**FIXO,**c}[n])
        a=(R>0).astype(float); im=np.dstack([C[R]*a[...,None],a*255]).astype(np.float32); im=np.dstack([np.asarray(Image.fromarray(im[...,k]).resize((w,h),Image.LANCZOS)) for k in range(4)]); al=np.clip(im[...,3:],0,255)
        O=np.dstack([np.clip(im[...,:3]/np.maximum(al/255,1e-3),0,255),al]).round().astype(np.uint8); Image.fromarray(O).save(f'out/n-{nome}-{p}.webp',lossless=True,method=6)
    return {'x':x0,'y':y0,'w':x1-x0,'h':y1-y0}
def silhueta(L,folga=5.5):
    """a volta de fora da peça, em poucos pontos: é por ela que passa o fio claro do tema escuro"""
    m=ndimage.binary_closing(L>0,iterations=14); r,q=ndimage.label(m); m=r==1+int(np.argmax(ndimage.sum(m,r,range(1,q+1)))); m=ndimage.binary_fill_holes(m); y,x=np.nonzero(m); p=(int(y[0]),int(x[0])); C=[p]; d=6; V=[(0,1),(1,1),(1,0),(1,-1),(0,-1),(-1,-1),(-1,0),(-1,1)]; a=p
    for _ in range(60000):
        for k in range(8):
            j=(d+k)%8; b=(a[0]+V[j][0],a[1]+V[j][1])
            if 0<=b[0]<m.shape[0] and 0<=b[1]<m.shape[1] and m[b]: a=b; d=(j+6)%8; break
        if a==p: break
        C.append(a)
    P=[(c[1]/K,c[0]/K-TOPO) for c in C]; o=[]; pilha=[(0,len(P)-1)]; fica={0,len(P)-1}; Q=np.array(P)
    meio=len(P)//2; pilha=[(0,meio),(meio,len(P)-1)]; fica.add(meio)
    while pilha:
        i,j=pilha.pop()
        if j-i<2: continue
        u=Q[j]-Q[i]; n=np.hypot(*u) or 1; h=abs(u[0]*(Q[i:j,1]-Q[i,1])-u[1]*(Q[i:j,0]-Q[i,0]))/n; t=int(h.argmax())
        if h[t]>folga: fica.add(i+t); pilha+= [(i,i+t),(i+t,j)]
    return [[round(P[i][0]),round(P[i][1])] for i in sorted(fica)]
def caixa(L,m=6): y,x=np.nonzero(L); return (int(x.min()/K)-m,int(y.min()/K-TOPO)-m,int(x.max()/K)+m,int(y.max()/K-TOPO)+m)
if __name__=='__main__':
    M={}; C=corpo(); C=engrossa(C)
    # a cauda se solta do corpo atrás do quadril; o corpo passa um pouco por cima dela, e ela dobra a partir da emenda (x 330)
    sh=C.shape; cd=C.copy(); cd[~masc(sh,[(0,0),(350,250),(350,503),(425,536),(425,560),(420,900),(0,900)])]=0; co=C.copy(); co[masc(sh,[(0,-100),(330,-100),(330,502),(350,508),(418,536),(418,900),(0,900)])]=0
    M['cauda']=salva(cd,'cauda',caixa(cd),.30); M['corpo']=salva(co,'corpo',caixa(co),.30); F={'cauda':silhueta(cd),'corpo':silhueta(co)}
    H=[cabeca(f'bruto-novo-{n}.webp') for n in ('sem-pernas','boca-meia','boca-aberta','boca-festa')]; 
    H=[conta_atras(h,beira(h),25) for h in H]; b=[caixa(h) for h in H]; box=(min(q[0] for q in b),min(q[1] for q in b),max(q[2] for q in b),max(q[3] for q in b))
    for h,n in zip(H,('fechada','meia','aberta','festa')): M['cabeca-'+n]=salva(h,'cabeca-'+n,box,.36); F['cabeca-'+n]=silhueta(h)
    fr,qx=partes_da_frente(); fr=conta_atras(fr,[],25); bx=caixa(fr); M['frente']=salva(fr,'frente',bx,.36); M['queixo']=salva(qx,'queixo',(lambda b:(b[0],QUEIXO+1,b[2],b[3]))(caixa(qx)),.36); F['frente']=silhueta(fr); F['queixo']=silhueta(qx)
    open('/tmp/claude-0/s/423840727008/scratchpad/fio.json','w').write(json.dumps(F,separators=(',',':'))); print({k:len(v) for k,v in F.items()})
    json.dump(M,open('out/n-medidas.json','w'),indent=1); print(M)
