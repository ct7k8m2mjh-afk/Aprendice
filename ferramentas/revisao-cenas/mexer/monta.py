import re,base64,hashlib,json,os
AQUI=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(AQUI,'../../../')
DOCS=D+'docs/revisao/mat/'
h=open('dist/index.html',encoding='utf8').read(); H=set(json.load(open('H.json')))
tira=0
def f(m):
    global tira
    s=m.group(0)
    if len(s)<6000: return s
    b=base64.b64decode(m.group(2)+'===')
    if hashlib.md5(b).hexdigest() in H: return s
    tira+=len(s); return 'data:,'
h=re.sub(r'data:((?:image|font|application|audio|video)/[\w.+-]+(?:;charset=[\w-]+)?);base64,([A-Za-z0-9+/=]+)',f,h)
J=json.load(open('J.json'))
# as peças das cenas (public/ilustracoes/cenas) vão dentro do arquivo: PECAS='carros camaleao' python3 monta.py …
IM={}
for pasta in os.environ.get('PECAS','').split():
    q=D+'app/public/ilustracoes/cenas/'+pasta
    for a in sorted(os.listdir(q)):
        if a.endswith('.webp'): IM[f'ilustracoes/cenas/{pasta}/{a}']=base64.b64encode(open(q+'/'+a,'rb').read()).decode()
if IM:
    h,n1=re.subn(r'(\w+)=>`\$\{(\w+)\}\$\{\1\}\.webp`',r'\1=>window.__IM(`${\2}${\1}.webp`)',h)
    h,n2=re.subn(r'`ilustracoes/cenas/\$\{(\w+)\}\.webp`',r'window.__IM(`ilustracoes/cenas/${\1}.webp`)',h); assert n1 and n2,(n1,n2)
import subprocess
# folhas e índice com o conteúdo novo (docs/), o resto como está no site
for k in list(J):
    p=k.replace('mat/revisao/','')
    if p.startswith('folhas/') and os.path.exists(DOCS+p): J[k]=json.dumps(json.load(open(DOCS+p)),ensure_ascii=False,separators=(',',':'))
est=json.loads(json.load(open(AQUI+'/../aluno-exemplo.json'))['aprendice.v1'])
est['perfil'].update({'nome':'Aluno','email':'aluno@exemplo.com'}); print(est['pref'], list(est['perfil']))
def esc(o): return json.dumps(o,ensure_ascii=False).replace('<','\\u003c')
import sys
# python3 monta.py nome='rota' …  (sem nada: as três primeiras)
for nome,rota in [a.split('=',1) for a in sys.argv[1:]] or (('cubo','M11.1?p=2'),('parabola','M05.2?p=1'),('cone','M11.3?p=2')):
    ini=f'''<script>(()=>{{const I={json.dumps(IM)},U={{}};window.__IM=u=>U[u]||(U[u]=I[u]?URL.createObjectURL(new Blob([Uint8Array.from(atob(I[u]),c=>c.charCodeAt(0))],{{type:'image/webp'}})):u);const J={esc(J)},E={esc(json.dumps(est,ensure_ascii=False))};
try{{if(!localStorage.getItem('aprendice.v1'))localStorage.setItem('aprendice.v1',E)}}catch(e){{const M={{'aprendice.v1':E}},s={{getItem:k=>k in M?M[k]:null,setItem:(k,v)=>{{M[k]=String(v)}},removeItem:k=>{{delete M[k]}},clear(){{}},key:i=>Object.keys(M)[i]||null,get length(){{return Object.keys(M).length}}}};try{{Object.defineProperty(window,'localStorage',{{value:s}});Object.defineProperty(window,'sessionStorage',{{value:s}})}}catch(e){{}}}}
window.fetch=async u=>{{const m=/conteudo\\/([^?#]*)/.exec(String(u&&u.url||u)),k=m&&decodeURIComponent(m[1]);return k in J?new Response(J[k],{{headers:{{'content-type':'application/json'}}}}):new Response('null',{{status:404}})}};
if(!/geral\\/[A-Z]/.test(location.hash))try{{history.replaceState(null,'','#/m/mat/geral/{rota}')}}catch(e){{location.hash='#/m/mat/geral/{rota}'}}
if(parent!==window){{const n=setInterval(()=>{{const c=document.querySelector('.fo-cena>svg');if(c&&!document.querySelector('.abertura')){{clearInterval(n);parent.postMessage({{aprendice:'pronto'}},'*')}}}},120)}}}})()</script>'''
    m='<meta charset="UTF-8" />'; assert m in h[:400]; x=h.replace(m,m+ini,1)
    x=re.sub(r'<link[^>]+rel="(?:icon|manifest|apple-touch-icon|preload|modulepreload)"[^>]*>','',x)
    open(f'mov-{nome}.html','w',encoding='utf8').write(x); print(nome,len(x)/1e6,'MB; tirou',tira/1e6)
