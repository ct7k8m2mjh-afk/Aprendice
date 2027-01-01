set -e
B=/tmp/claude-0/s/669820735588/scratchpad/dicas
bash $B/grava.sh qui
cd /home/user/Aprendice
python3 - <<'P'
import json
p='docs/revisao-site/super-revisao/dicas-reler.json';s=open(p).read();d=json.loads(s);l=set(json.load(open('/tmp/claude-0/s/669820735588/scratchpad/dicas/final/qui-lidas.json')))
d['qui']=[i for i in d['qui'] if i not in l];print('reler qui',len(d['qui']))
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1 if '\n ' in s else None)
P
git add docs/revisao-site/super-revisao; git diff --cached --shortstat; echo FIM
