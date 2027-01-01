#!/usr/bin/env bash
# O que o dono já disse sobre uma peça? Rode antes de mexer em tamanho, cor, opacidade, espaço, texto ou posição.
#   ferramentas/coordenacao/ja-decidiu.sh <palavra> [outra palavra…]
#   ex.: ferramentas/coordenacao/ja-decidiu.sh alternativa apagada        (só as linhas com as duas palavras)
# Procura em CLAUDE.md, DESIGN.md e docs/pedidos-do-dono.md, na versão mais nova do ramo do site. Não liga para acento, maiúscula nem plural (basta o
# começo da palavra). As linhas com frase do dono entre aspas vêm com "DONO". As datas ajudam a ver qual vale: a mais nova desfaz a mais antiga.
# Sai com 1 se não achou nada: aí vale olhar também as respostas dele na página de aprovação.
# Por quê: em 31/12/2026 foi ao ar uma mudança contra um Recuso dele de 22/12 (as alternativas que não foram marcadas, a 45%).
set -u
[ $# -gt 0 ] || { echo "uso: ja-decidiu.sh <palavra> [outra palavra…]"; exit 2; }
cd "$(git rev-parse --show-toplevel)" || exit 2
SITE="${SITE:-app-prototipo-completo}"
timeout 60 git fetch -q origin "$SITE" 2>/dev/null || echo "AVISO: não deu para buscar o ramo do site; uso a última cópia"
SITE="$SITE" python3 - "$@" <<'P'
import os, re, subprocess, sys, unicodedata
def lisa(t): return ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if not unicodedata.combining(c))
palavras = [lisa(p) for p in sys.argv[1:]]
def tem(p, t): return re.search(r'(?<![a-z0-9])' + re.escape(p), lisa(t))
def linhas(n): return f'{n} linha' + ('s' if n != 1 else '')
achou = 0
for arq in ('CLAUDE.md', 'DESIGN.md', 'docs/pedidos-do-dono.md', 'docs/mascote/README.md'):
    r = subprocess.run(['git', 'show', f"origin/{os.environ['SITE']}:{arq}"], capture_output=True, text=True)
    texto = r.stdout if r.returncode == 0 else open(arq, encoding='utf-8').read()
    saidas = []
    for n, linha in enumerate(texto.split('\n'), 1):
        # frase a frase: as linhas desses arquivos são longas, e duas palavras em pontas opostas não falam da mesma coisa
        frases = re.split(r'(?<=[.;:!?)])\s+(?=[A-ZÀ-Ú"*(`])', linha.strip())
        faixas = []
        for i, f in enumerate(frases):
            if not tem(palavras[0], f): continue
            a, b = max(0, i - 1), min(len(frases), i + 2)
            if not all(tem(p, ' '.join(frases[a:b])) for p in palavras): continue
            if faixas and a <= faixas[-1][1]: faixas[-1][1] = b   # trechos vizinhos viram um só
            else: faixas.append([a, b])
        if faixas: saidas.append((n, [' '.join(frases[a:b]) for a, b in faixas]))
    if saidas: print(f'\n{arq}: {linhas(len(saidas))}')
    for n, ts in saidas:
        for t in ts[:3]:
            dono = 'DONO ' if re.search(r'(dono|aprov|recus|pe[cç]o mudan|palavras dele)', t, re.I) and re.search(r'["“][^"”]{6,}["”]', t) else '     '
            print(f'  {n:>5} {dono}{t if len(t) <= 600 else t[:597] + "…"}')
        if len(ts) > 3: print(f'        … mais {len(ts) - 3} trechos nesta linha')
    achou += len(saidas)
print(f'\n{linhas(achou)} com "{" ".join(sys.argv[1:])}".' if achou else f'Nada sobre "{" ".join(sys.argv[1:])}". Tente outro nome da peça e veja as respostas dele na página de aprovação.')
sys.exit(0 if achou else 1)
P
