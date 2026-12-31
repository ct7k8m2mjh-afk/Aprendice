# Gloria Hallelujah (OFL) -> "Letra de Caderno": 3 desenhos por letra, alternados; 1 com bandeira; expoentes legíveis
import math,random,copy
from fontTools.ttLib import TTFont,newTable
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
B='npm/node_modules/@fontsource/'
f=TTFont(B+'gloria-hallelujah/files/gloria-hallelujah-latin-400-normal.woff2');p=TTFont(B+'patrick-hand/files/patrick-hand-latin-400-normal.woff2')
f['glyf'].ensureDecompiled() if hasattr(f['glyf'],'ensureDecompiled') else None
gs,ps=f.getGlyphSet(),p.getGlyphSet();cm,pm=f.getBestCmap(),p.getBestCmap();U=f['head'].unitsPerEm
def bd(s,g): b=BoundsPen(s);s[g].draw(b);return b.bounds
def rec(s,g): r=DecomposingRecordingPen(s);s[g].draw(r);return r.value
def poe(nome,val,fn,adv):
    pen=TTGlyphPen(None)
    for op,a in val: getattr(pen,op)(*[None if q is None else fn(*q) for q in a])
    G=pen.glyph();G.recalcBounds(f['glyf']);f['glyf'][nome]=G;f['hmtx'][nome]=(round(adv),getattr(G,'xMin',0))
g1=cm[ord('1')];a=bd(gs,cm[ord('4')]);h=bd(ps,pm[ord('1')]);s=(a[3]-a[1])/(h[3]-h[1])*1.02
poe(g1,rec(ps,pm[ord('1')]),lambda x,y:(round((x-h[0])*s*.8+(y*s)*.04+40),round((y-h[1])*s+a[1]+2)),(h[2]-h[0])*s*.8+118)
sb=TTFont(B+'schoolbell/files/schoolbell-latin-400-normal.woff2');ss=sb.getGlyphSet();sm=sb.getBestCmap()
for ch in 'y6ý':
    if ord(ch) not in sm or ord(ch) not in cm: continue
    g=cm[ord(ch)];o=bd(gs,g);n=bd(ss,sm[ord(ch)]);r=cm[ord('4' if ch=='6' else 'v')];h0=bd(gs,r)[3]*(1.04 if ch=='6' else 1.0);nx=bd(ss,sm[ord('4' if ch=='6' else 'v')])[3];k=h0/nx
    poe(g,rec(ss,sm[ord(ch)]),lambda x,y:(round((x-n[0])*k+40),round(y*k)),(n[2]-n[0])*k+(105 if ch=='6' else 80))
gs=f.getGlyphSet();z0=cm[ord('0')];z=bd(gs,z0);poe(z0,rec(gs,z0),lambda x,y:(round(45+(x-z[0])*.8),y),(z[2]-z[0])*.8+100)
pr=cm[ord(')')];f['hmtx'][pr]=(f['hmtx'][pr][0]+30,f['hmtx'][pr][1]);
gs=f.getGlyphSet();t=bd(gs,cm[ord('2')])[3]
for u,c in((0xB9,'1'),(0xB2,'2'),(0xB3,'3')):
    g=cm[ord(c)];E=.78;poe(cm[u],rec(gs,g),lambda x,y:(round(x*E),round(y*E+t*1.22-t*E)),f['hmtx'][g][0]*E+16)
gs=f.getGlyphSet()
alvo=[cm[c] for c in cm if c<0x250 and chr(c).isalnum() and chr(c) not in '¹²³ªº'];alvo=list(dict.fromkeys(alvo));orden=list(f.getGlyphOrder());A=[[],[]]
for g in alvo:
    b=bd(gs,g)
    if not b: continue
    cx,cy=(b[0]+b[2])/2,0
    for v in (0,1):
        R=random.Random(f'{g}{v}');k=(1 if v else -1);an=math.radians(k*R.uniform(1.8,3.8));sc=1+R.uniform(-.055,.05);dy=R.uniform(-20,24);am=R.uniform(13,20);f1,f2=R.uniform(0,6),R.uniform(0,6);L=U*.17
        def fn(x,y,an=an,sc=sc,dy=dy,am=am,f1=f1,f2=f2):
            X,Y=(x-cx)*sc,(y-cy)*sc;X,Y=X*math.cos(an)-Y*math.sin(an),X*math.sin(an)+Y*math.cos(an)
            return (round(X+cx+am*math.sin(y/L+f1)),round(Y+cy+dy+am*math.sin(x/L+f2)))
        n=f'{g}.v{v+1}';orden.append(n);val=rec(gs,g);f.setGlyphOrder(orden);poe(n,val,fn,f['hmtx'][g][0]+R.uniform(-8,8));A[v].append(n)
sp=cm[32]
for v in(0,1): n=f'space.v{v+1}';orden.append(n);f.setGlyphOrder(orden);f['glyf'][n]=copy.deepcopy(f['glyf'][sp]);f['hmtx'][n]=(f['hmtx'][sp][0]+(-14,18)[v],0);A[v].append(n)
base=[g for g in alvo if bd(gs,g)]+[sp];f['maxp'].numGlyphs=len(orden)
c=lambda L:'['+' '.join(L)+']'
addOpenTypeFeaturesFromString(f,f"""languagesystem DFLT dflt;languagesystem latn dflt;
@b={c(base)};@x={c(A[0])};@y={c(A[1])};
feature calt {{ lookup r {{ sub @b @b' by @x; sub @x @b' by @y; }} r; }} calt;""")
for n in f['name'].names:
    if n.nameID in(1,4,16): n.string='Letra de Caderno'
    if n.nameID==6: n.string='LetraDeCaderno-Regular'
f.flavor='woff2';f.save('f/gloria-hallelujah-exp.woff2')
