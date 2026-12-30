# corta as peças dos carros e da média (python3 pecas.py, com chave.py da pasta vaso ao lado e as imagens brutas em png). Unidade = 1 px do desenho; o arquivo sai com ESC vezes isso; margem de 6 px do arquivo para o fio claro
from chave import *
import json, os
ESC=3; info={}; [os.makedirs('out/'+d,exist_ok=True) for d in ('carros','media')]
def corta(A,b): return A[b[1]:b[3],b[0]:b[2]].copy()
def poe(R,nome,larg,px=0.,py=1.,esc=ESC):
    """larg = largura do desenho sem a margem; px,py = o apoio, em fração do desenho sem a margem"""
    b=caixa(R,0); R=corta(R,b); Q=salva(R,larg,esc,f'out/{nome}.webp'); h,w=Q.shape[:2]; g=w-12,h-12
    info[nome]=dict(w=round(w/esc,2),h=round(h/esc,2),px=round((px*g[0]+6)/w,4),py=round((py*g[1]+6)/h,4),alto=round(g[1]/esc,2)); print(info[nome])
C=tira('carros.png'); poe(C[270:760,60:1280],'carros/azul',86,1.); poe(C[228:760,1350:2305],'carros/laranja',86*936/1200,0.)
def roda(b): # onde está a roda: as colunas escuras embaixo
    M=C[b[1]:b[3],b[0]:b[2]]; e=(M[...,:3].max(-1)<70)&(M[...,3]>200); l,n=ndimage.label(ndimage.binary_opening(e,iterations=6)); return [(round((s[1].start+s[1].stop)/2),round((s[0].start+s[0].stop)/2),s[1].stop-s[1].start) for s in ndimage.find_objects(l) if s[1].stop-s[1].start>120]
print('rodas azul',roda((76,282,1264,747)),'laranja',roda((1366,241,2290,747)))
W=C[920:1664,828:1572].copy(); f=ndimage.binary_fill_holes(W[...,3]>100); v=f&(W[...,3]<250); a=W[...,3:]/255.; W[...,:3]=np.where(v[...,None],W[...,:3]*a+np.array([58,56,60])*(1-a),W[...,:3]); W[...,3]=np.where(f,255,W[...,3]); b=caixa(W,0); im=salva(corta(W,b),14.4,4,'out/carros/roda.webp',margem=2,anel=False); info['carros/roda']=dict(w=im.shape[1]/4,h=im.shape[0]/4)
D=tira('cidade.png'); poe(D[420:842,107:1243],'carros/casas',112); poe(D[114:842,1380:2267],'carros/predios',88); poe(D[1036:1639,164:641],'carros/arvore',26,.5); poe(D[1207:1639,756:2287],'carros/morro',176)
R=tira('relogio.png'); poe(R,'carros/relogio',46,.5)
L=tira('livros2.png')
for n,(x,y) in dict(azul=(92,138),laranja=(1254,138),verde=(92,686),mostarda=(1254,686),vinho=(92,1232),turquesa=(1253,1232)).items(): poe(L[y-6:y+430,x-6:x+1066],'media/livro-'+n,78)
M=tira('mesa.png'); g=M[172:442,120:3050]
p=276.5 # distância de dois riscos grandes
def larga(M,c,n): c0,c1=c; return np.concatenate([M[:,:c1]]+[M[:,c0:c1]]*n+[M[:,c1:]],1)
G=larga(g,(500,500+round(276.8*5)),2); poe(G,'media/regua',470); print('regua',G.shape)
T=M[683:1190,118:3050]; print([int(T[y,1400,0]) for y in range(0,300,10)])
json.dump(info,open('out/info.json','w'),indent=1)
T=np.concatenate([T[4:38],T[112:184]]); poe(T,'media/mesa',500,.5,0.); json.dump(info,open('out/info.json','w'),indent=1)
