#!/usr/bin/env bash
# Nada que o aluno vê é feito sem referência buscada antes (dono, 29/12, 30/12/2026 e 01/01/2027: "Eu ja falei para buscar
# referencias de tudo que sera feito! Isso é Regra.").
#   ferramentas/coordenacao/referencia.sh [ramo ou commit]   (padrão: HEAD, contra o ramo do site)
# REPROVA (sai com 1): pacote de proposta (docs/coordenacao/em-espera/<id>/LEIA.md) ou desenho novo de flashcard
#   (app/conteudo-fonte/desenhos-flash/<id>.txt) sem uma linha "Referência: ... http...". No desenho reaproveitado basta "reaproveitado".
# AVISA: tela ou estilo mudou e nenhum commit nem documento do ramo traz "referência" com link (em conserto de erro é normal).
set -u
cd "$(git rev-parse --show-toplevel)" || exit 2
ALVO="${1:-HEAD}"; BASE="origin/${SITE:-app-prototipo-completo}"
git rev-parse -q --verify "$BASE" >/dev/null && git rev-parse -q --verify "$ALVO" >/dev/null || { echo "referência: não deu para comparar ($BASE, $ALVO)"; exit 2; }
LINK='refer(ê|e)ncia.*https?://'
falta=""
while IFS=$'\t' read -r est arq; do
  case "$arq" in
    docs/coordenacao/em-espera/*/LEIA.md)
      t="$(git show "$ALVO:$arq" 2>/dev/null)"
      grep -q '"id":' <<<"$t" || continue                       # só pacote que vai à página
      grep -qiE "$LINK" <<<"$t" || falta="$falta\n    $arq";;
    app/conteudo-fonte/desenhos-flash/*.txt)
      [ "$est" = "A" ] || continue
      git show "$ALVO:$arq" | grep -qiE "$LINK|^reaproveitado" || falta="$falta\n    $arq";;
  esac
done < <(git diff --name-status --no-renames --diff-filter=AM "$BASE...$ALVO")
if [ -n "$falta" ]; then
  printf 'SEM REFERÊNCIA (escreva a pergunta exata, procure em três lugares ou mais e ponha "Referência: <pergunta> · <lugares> · <o que tirou> <link>"):%b\n' "$falta"; exit 1
fi
if git diff --name-only "$BASE...$ALVO" | grep -qE '^app/src/(ui|telas|estilo)/' \
   && ! { git log --format=%B "$BASE..$ALVO"; git diff "$BASE...$ALVO" -- '*.md' | grep '^+'; } | grep -qiE "$LINK"; then
  echo 'AVISO: a tela mudou e nenhum commit nem documento traz "Referência: ... http...". Se não é conserto de erro, busque e escreva.'
else echo "referência: ok"; fi
