#!/bin/bash
# fecha.sh "mensagem" R... : para cada R (lote ou lote.leigoN): final, aplica, registra; depois um commit e push
cd /home/user/Aprendice; cp ferramentas/super-revisao/fluxo-fs/junta_anuladas.py /tmp/ja.py; T=docs/revisao-site/super-revisao/trabalho; M=$1; shift
for R in "$@"; do
  [ -f $T/$R.aplicado ] && { echo "$R JA APLICADO"; continue; }
  python3 ferramentas/resolucoes/sr3.py final $R | tail -2
  python3 ferramentas/resolucoes/sr3.py aplica $T/$R.final.json 2>&1 | tail -1 || exit 1
  python3 ferramentas/resolucoes/sr3.py registra $R 2>&1 | tail -1
  touch $T/$R.aplicado
done
python3 -c "import json;p='docs/revisao-site/super-revisao/fs-revisadas.json';d=json.load(open(p))
if isinstance(d,dict): d.pop('proibidas',None); open(p,'w').write(json.dumps(d,ensure_ascii=False,indent=1)+chr(10))"
git add app/conteudo-fonte/provas/*/resolucoes*.json app/conteudo-fonte/anuladas-aprendice.json docs/revisao-site/super-revisao/fs-achados.jsonl docs/revisao-site/super-revisao/fs-revisadas.json docs/revisao-site/super-revisao/fs.md ferramentas/super-revisao/fluxo-fs
git commit -q -m "$M

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Tq253VSZv2j66AZtsJD6G1"
for i in 1 2 3 4 5 6; do git pull -q --rebase origin app-prototipo-completo 2>/dev/null && git push -q -u origin app-prototipo-completo 2>/dev/null && { echo ENVIADO; break; }; [ -d .git/rebase-merge ] && { [ "$(git diff --name-only --diff-filter=U)" = "app/conteudo-fonte/anuladas-aprendice.json" ] && python3 /tmp/ja.py && GIT_EDITOR=true git rebase --continue >/dev/null && git push -q origin app-prototipo-completo && { echo ENVIADO; break; } || git rebase --abort; }; sleep $((2+i*3)); done
git log --oneline -1
