#!/bin/bash
# grava.sh "mensagem" arquivos... : commit e push com a mesma trava do passo.sh
S=$(dirname $0); cd /home/user/Aprendice; M=$1; shift
( flock -w 900 9 || { echo TRAVA; exit 5; }
git add "$@" && git commit -q -m "$M

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Tq253VjRC77KLtdMgDR3UB"
for i in 1 2 3 4; do git pull -q --rebase origin app-prototipo-completo && git push -q -u origin app-prototipo-completo && break; sleep $((i*3)); done; git status -sb | head -2; git log --oneline -1 ) 9>$S/.trava
