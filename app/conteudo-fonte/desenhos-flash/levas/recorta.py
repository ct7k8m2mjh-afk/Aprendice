# recorta.py <id> <original ou consertado.png> [inteiro]: ('inteiro' = há no desenho uma cor parecida com a do fundo, como a mochila de por-d078: não procura vão escurecido)
# tira o fundo liso e grava <id>-limpo.webp. Substitui chave.py + fecha.py nas levas 3 em diante:
# o que está na linha de cor entre o fundo e o fio escuro é borda ou vão de verdade (vira fio com transparência, sem sobra da cor do fundo);
# vão fechado e minúsculo é pintado de fio; o resto do desenho fica opaco, mesmo quando a cor lembra a do fundo.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def recorta(r,mini=9,log='',escuro=True):
    r=r.astype(float); H,W=r.shape[:2]; e=np.concatenate([r[:8].reshape(-1,3),r[:,:8].reshape(-1,3),r[:,-8:].reshape(-1,3)]); bg=np.median(e,0)
    esc=r[r.sum(2)<130]; fio=np.median(esc,0) if len(esc)>200 else np.array([43,36,32.]); fio=np.array([43,36,32.]) if fio[1]>fio[0]-6 and fio[2]<fio[1]-15 else fio; v=bg-fio; t=((r-fio)@v)/(v@v); res=np.linalg.norm(r-(fio+t[...,None]*v),axis=2); dist=np.linalg.norm(r-bg,axis=2)
    nucleo=(dist<34)|((t>.92)&(dist<48)); l,n=nd.label(nucleo); lb=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); fora=np.isin(l,lb[lb>0])
    linha=(res<34)&(t>.12)
    # clara: borda entre o fundo e uma cor do desenho sem fio no meio; usa a distância ao fundo, só colada no vazio
    tam=np.bincount(l.ravel()); vao=nucleo&~fora&(tam[l]>=mini)&escuro; peq=nucleo&~fora&(tam[l]<mini)&escuro&~nd.binary_dilation(fora,iterations=6); vazio=fora|vao
    perto=nd.binary_dilation(vazio,iterations=4); a=np.ones((H,W)); c=r.copy()
    m=perto&linha; a[m]=np.clip(1-np.clip(t[m],0,1),0,1); c[m]=fio
    m2=perto&~linha&(dist<75)&nd.binary_dilation(vazio,iterations=2); q=np.clip((dist-20)/55,0,1); a[m2]=q[m2]; s=np.maximum(q,.25)[...,None]; c[m2]=np.clip((r-(1-s)*bg)/s,0,255)[m2]
    a[vazio]=0
    # vão fechado em que o gerador escureceu a cor do fundo: também é vão (transparente), ou fio quando é só um risco
    z=escuro&(res<46)&(t>.3)&~perto&~fora&~vao; pf=nd.binary_dilation(fora,iterations=3); lz,nz=nd.label(nd.binary_dilation(z,iterations=1)&(res<60)&(t>.18)); 
    for j,sl in enumerate(nd.find_objects(lz),1):
        q_=lz[sl]==j; tt=t[sl][q_]; 
        if ((tt>.5)&(res[sl][q_]<46)).sum()<4 or q_.sum()>1500: continue
        mx=np.percentile(tt,95); nuc=(tt>.6*mx).sum()
        if nuc>=12 or (pf[sl]&q_).any(): aa=np.clip(1-tt/(mx if nuc>=12 else 1),0,1); a[sl][q_]=aa; c[sl][q_]=fio
        else: c[sl][q_]=fio; a[sl][q_]=1
    # vãos minúsculos e pontas de vão: fio opaco
    k=nd.binary_dilation(peq,iterations=3)&(linha|peq); a[k]=1; c[k]=fio
    resto=linha&(t>.22)&~perto&~k&(nd.binary_dilation(nucleo,iterations=5)); a[resto]=1; c[resto]=fio
    a[a<.03]=0; lab,n=nd.label(a>0); z=np.bincount(lab.ravel()); a[(z[lab]<14)]=0; c[a==0]=0
    if log: print(log,'fundo',bg.round(),'fio',fio.round(),'vãos',len(np.unique(l[vao])),'minúsculos',len(np.unique(l[peq])),'vazio por dentro',int(vao.sum()))
    o=Image.fromarray(np.dstack([c,a*255]).round().clip(0,255).astype('uint8')); return o.crop(o.getbbox())
if __name__=='__main__':
    i,f=sys.argv[1:3]; recorta(np.array(Image.open(f).convert('RGB')),log=i,escuro='inteiro' not in sys.argv[3:]).save(i+'-limpo.webp',lossless=True)
