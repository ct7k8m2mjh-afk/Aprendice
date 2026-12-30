#!/bin/bash
# uso: aplica.sh LOTE[.leigoN] "mensagem do commit" [TT ids...]  -> final, aplica, registra, prepara leigo TT, commit e push
set -e -o pipefail
cd /home/user/Aprendice; T=docs/revisao-site/super-revisao/trabalho; S=$(dirname $0); R=$1; M=$2; shift 2; B=${R%%.leigo*}
python3 ferramentas/resolucoes/sr3.py final $R
python3 ferramentas/resolucoes/sr3.py aplica $T/$R.final.json 2>&1 | tail -1
python3 ferramentas/resolucoes/sr3.py registra $R 2>&1 | tail -1
[[ $R == *.leigo* ]] && cp $T/$R.correcoes.json $T/$B.leigo${R##*.leigo}-correcoes.json
if [ $# -gt 1 ]; then t=$1; shift; python3 ferramentas/resolucoes/leigo.py prepara $B $t "$@" | tail -1; sed "s/LOTE/$B/g; s/TT/$t/g" $S/p_leigo.txt > $S/leigo${t}_$B.txt; fi
python3 -c "import json;p='docs/revisao-site/super-revisao/geo-revisadas.json';t=open(p).read();d=json.loads(t);d.pop('enxuto',None) and open(p,'w').write(json.dumps(d,ensure_ascii=False,indent=1)+chr(10))"
espera(){ for k in $(seq 60); do [ -e .git/index.lock ] || return 0; sleep 1; done; }
tenta(){ for k in $(seq 15); do "$@" && return 0; sleep 2; done; return 1; }
espera; tenta git add app/conteudo-fonte/provas/*/resolucoes*.json docs/revisao-site/super-revisao/geo-achados.jsonl docs/revisao-site/super-revisao/geo-revisadas.json
espera; tenta git commit -q -m "$M

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Tq253VjRC77KLtdMgDR3UB"
set +e
for i in 1 2 3 4 5 6 7 8 9 10; do git pull -q --rebase origin app-prototipo-completo 2>/dev/null && git push -q -u origin app-prototipo-completo 2>/dev/null && { echo ENVIADO; break; }; [ -d .git/rebase-merge ] && git rebase --abort 2>/dev/null; sleep $((1+i*2)); done
git status -sb | head -3; git log --oneline -1
