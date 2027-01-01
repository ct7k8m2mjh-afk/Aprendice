# mix.py <nome> <m>:<arq conf>,... [ids a mais m:id]: junta os "muda" desses arquivos numa segunda leitura única
import json,sys,re,pal
sys.path.insert(0,'/home/user/Aprendice/ferramentas/fabrica');import dicas_lote as d
nome=sys.argv[1];L=[]
if __import__('os').environ.get('FOTO'):d.CONT='/tmp/claude-0/s/669820735588/scratchpad/dicas/foto'
for a in sys.argv[2:]:
    m,fs,*ex=a.split(':');T={}
    for f in fs.split(','):
        T.update({i:v['dica'] for i,v in json.load(open(f'conf/{f}.json')).items() if v['voto']=='muda'})
    ex=(ex[0].split(',') if ex else [])
    for q,r,p in d.questoes(m):
        i=q['id']
        if i not in T and i not in ex:continue
        t=T.get(i,p) if i in T else json.load(open(f'final/{m}-novas.json')).get(i,p)
        o=dict(id=i,materia=m,certa=q['gab'],antiga=t,resposta=d.corta(r.get('resposta'),300),questao=re.sub(r'\s+',' ',q.get('enun') or '').strip()[-2500:])
        al={k:v for k,v in (q.get('alts') or {}).items() if v}
        if al:o['alternativas']=al
        if r.get('erradas'):o['erradas']={k:d.corta(v,110) for k,v in r['erradas'].items()}
        w=pal.so(m,i,t)
        if w:o['palavras_so_da_certa']=w
        o['print']='/home/user/Aprendice/app/conteudo-fonte/'+q['print'] if q.get('print') else f"/home/user/Aprendice/app/public/conteudo/{m}/prints/{i}.webp"
        L.append(o)
open(f'conf/{nome}.jsonl','w').write('\n'.join(json.dumps(x,ensure_ascii=False) for x in L)+'\n');print(nome,len(L))
