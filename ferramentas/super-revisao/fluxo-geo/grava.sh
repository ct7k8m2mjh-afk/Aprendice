#!/bin/bash
# grava.sh "mensagem" arquivos... : commit e push com a mesma trava do passo.sh
S=$(dirname $0); cd /home/user/Aprendice; M=$1; shift
( flock -w 900 9 || { echo TRAVA; exit 5; }
for k in 1 2 3 4 5 6; do git add "$@" && break; sleep 2; done; git commit -q -m "$M

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01Tq253VjRC77KLtdMgDR3UB"
for i in 1 2 3 4 5 6 7 8 9 10; do git pull -q --rebase origin app-prototipo-completo 2>/dev/null && git push -q -u origin app-prototipo-completo 2>/dev/null && { echo ENVIADO; break; }; [ -d .git/rebase-merge ] && git rebase --abort 2>/dev/null; sleep $((1+i*2)); done; git status -sb | head -2; git log --oneline -1 ) 9>$S/.trava
