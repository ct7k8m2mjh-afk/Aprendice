#!/usr/bin/env bash
# Conferência antes de juntar ou publicar, num comando só.
#   ferramentas/coordenacao/confere.sh [pasta de saída do site montado]
# O que faz, nesta ordem:
#   1. converte o conteúdo (app/scripts/converte.py), só se alguma fonte do conteúdo mudou desde a última conversão;
#   2. ao mesmo tempo: confere os tipos (tsc), roda todos os testes (vitest) e monta o site (vite build).
# Sai com 0 só se tudo passou; a última linha diz "CONFERE: OK" ou "CONFERE: FALHOU" com a etapa.
# Registros de cada etapa: pasta $LOGS (padrão: app/.confere/, fora do git).
# FORCA_CONVERTE=1 converte sempre.
set -u
RAIZ="$(git rev-parse --show-toplevel)"
APP="$RAIZ/app"
SAIDA="${1:-$APP/dist}"
# A montagem esvazia a pasta de saída: nunca pode ser a pasta do projeto, uma pasta de fora que a contenha, nem uma do git dentro dela.
SAIDA="$(realpath -m "$SAIDA")"
case "$RAIZ/" in "$SAIDA"/*) echo "CONFERE: FALHOU (a pasta de saída $SAIDA contém o projeto; dê uma pasta só para o site montado)"; exit 2;; esac
if [ -n "$(git -C "$RAIZ" ls-files -- "$SAIDA" 2>/dev/null | head -1)" ]; then echo "CONFERE: FALHOU ($SAIDA tem arquivos do git; dê outra pasta de saída)"; exit 2; fi
LOGS="${LOGS:-$APP/.confere}"
mkdir -p "$LOGS"
cd "$APP" || exit 2

if [ ! -e node_modules ]; then
  echo "instalando dependências (npm ci)…"
  npm ci >"$LOGS/npm.log" 2>&1 || { echo "CONFERE: FALHOU (npm ci, veja $LOGS/npm.log)"; exit 1; }
fi
python3 -c "import PIL, numpy, scipy" 2>/dev/null || python3 -m pip install -q --break-system-packages pillow numpy scipy >"$LOGS/pip.log" 2>&1

# 1. Conversão do conteúdo: só quando mudou o que o converte.py lê.
#    Fontes: app-atual/, app/conteudo-fonte/, app/scripts/ e as pastas de docs/ que os scripts leem (nada de .md): capas, ícones,
#    imagens, provas e revisão. O resto de docs/ (propostas de design, registros) não muda o conteúdo do site.
FONTES='^(app-atual/|app/conteudo-fonte/|app/scripts/|docs/(capas|icones|imagens|provas|revisao)/)'
MARCA="$APP/public/conteudo/.convertido"
AGORA="$(git rev-parse HEAD)"
precisa=1
if [ "${FORCA_CONVERTE:-0}" != "1" ] && [ -f "$MARCA" ]; then
  ANTES="$(cat "$MARCA")"
  if git cat-file -e "$ANTES^{commit}" 2>/dev/null; then
    mudou="$( { git diff --name-only "$ANTES" "$AGORA"; git status --porcelain | cut -c4-; } | grep -E "$FONTES" | grep -vE '^docs/.*\.md$' | head -5)"
    [ -z "$mudou" ] && precisa=0
  fi
fi
t0=$(date +%s)
if [ "$precisa" = "1" ]; then
  rm -f "$MARCA"
  python3 scripts/converte.py >"$LOGS/converte.log" 2>&1 || { echo "CONFERE: FALHOU (conversão do conteúdo, veja $LOGS/converte.log)"; exit 1; }
  echo "$AGORA" >"$MARCA"
  echo "conversão: feita em $(( $(date +%s) - t0 )) s"
else
  echo "conversão: pulada (nenhuma fonte do conteúdo mudou desde $(cut -c1-9 "$MARCA"))"
fi

# 2. Tipos, testes e montagem, ao mesmo tempo.
t1=$(date +%s)
( npx tsc --noEmit -p . >"$LOGS/tsc.log" 2>&1; echo $? >"$LOGS/tsc.rc" ) &
( npx vitest run --testTimeout=20000 >"$LOGS/vitest.log" 2>&1; echo $? >"$LOGS/vitest.rc" ) &
( npx vite build --outDir "$SAIDA" --emptyOutDir >"$LOGS/build.log" 2>&1; echo $? >"$LOGS/build.rc" ) &
wait
falhou=""
for e in tsc vitest build; do
  rc="$(cat "$LOGS/$e.rc" 2>/dev/null || echo 1)"
  [ "$rc" = "0" ] || falhou="$falhou $e"
done
echo "tipos, testes e montagem: $(( $(date +%s) - t1 )) s"
grep -E "Test Files|Tests " "$LOGS/vitest.log" | sed 's/^ *//'
if [ -n "$falhou" ]; then
  echo "CONFERE: FALHOU ($falhou ), veja $LOGS/"
  grep -E "FAIL|error TS|Error:" "$LOGS"/tsc.log "$LOGS"/vitest.log "$LOGS"/build.log 2>/dev/null | head -20
  exit 1
fi
echo "CONFERE: OK — commit $(cut -c1-9 <<<"$AGORA"), site montado em $SAIDA"
