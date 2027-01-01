# grava.sh <matéria> <Nome>: junta o ramo do site, grava, confere que só a pista mudou e faz o commit
set -e
m=$1;B=/tmp/claude-0/s/669820735588/scratchpad/dicas;cd /home/user/Aprendice
test -z "$(git status --porcelain)"
git fetch -q origin app-prototipo-completo; git merge --no-edit -q FETCH_HEAD; git log --oneline -1
(cd app && python3 scripts/converte.py >/dev/null 2>&1)
python3 - $m <<'P'
import json,glob,sys
sys.path.insert(0,'ferramentas/fabrica')
import dicas_lote as d
m=sys.argv[1];B='/tmp/claude-0/s/669820735588/scratchpad/dicas/'
P={};[P.update({(x:=json.loads(l))['id']:x['dica']}) for f in glob.glob(B+m+'/*.jsonl') for l in open(f)]
A={q['id']:p for q,_,p in d.questoes(m)};N=json.load(open(B+f'final/{m}-novas.json'));l=set(json.load(open('docs/revisao-site/super-revisao/dicas-lidas.json')).get(m,[]))
print('mudou desde o pacote',[i for i in P if i in A and A[i]!=P[i]],'saiu do ar',[i for i in P if i not in A],'no ar sem ler',[i for i in A if i not in P and i not in l])
P
python3 ferramentas/fabrica/dicas_lote.py grava $m $B/final/$m-lidas.json $B/final/$m-novas.json | cut -c1-900
python3 $B/duv_md.py 2>/dev/null
git add app/conteudo-fonte docs/revisao-site/super-revisao
python3 - <<'P'
import subprocess
d=subprocess.run('git diff --cached -- app/conteudo-fonte',shell=True,capture_output=True,text=True).stdout
b=[l for l in d.split('\n') if l[:1] in '+-' and not l.startswith(('+++','---')) and '"pista"' not in l and l[1:].strip()]
print('linhas fora da pista:',len(b),[x[:150] for x in b[:6]])
P
git status --short | grep -v '^M ' || true
