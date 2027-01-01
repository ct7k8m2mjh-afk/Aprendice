import sys,json,glob
sys.path.insert(0,'/home/user/Aprendice/ferramentas/fabrica')
import dicas_lote as d
d.CONT='/tmp/claude-0/s/669820735588/scratchpad/dicas/foto'
ids=set(sys.argv[1:])
for m in 'por his ing geo fs bio fis qui mat'.split():
    for q,r,p in d.questoes(m):
        if q['id'] in ids: print(json.dumps(dict(id=q['id'],materia=m,certa=q['gab'],dica=p,enun=q.get('enun'),alts=q.get('alts'),resposta=r.get('resposta'),erradas=r.get('erradas'),print='/home/user/Aprendice/app/conteudo-fonte/'+q['print'] if q.get('print') else f"/home/user/Aprendice/app/public/conteudo/{m}/prints/{q['id']}.webp"),ensure_ascii=False,indent=1)); ids.discard(q['id'])
    if not ids: break
