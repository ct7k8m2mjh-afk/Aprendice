#!/usr/bin/env python3
"""Super revisão de Inglês (SR-8): monta o lote com as resoluções do "lote fraco" primeiro (ing.md, seção "O lote
fraco"): passo com porque "é a única que confere" ou com faz "Ligue (a ideia|o tema) à letra". Depois delas, as demais
do conteúdo, na ordem de sempre. Mesmo uso do `sr3.py lote`:

  python3 ferramentas/resolucoes/sr3_fraco.py <m> <sub> <k> [N]
"""
import re
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sr3  # noqa: E402

FRACO = re.compile(r'^Ligue (a ideia |o tema )?à letra')


def fraco(r):
    for p in (r or {}).get('passos', []) or []:
        if 'é a única que confere' in (p.get('porque') or '') or FRACO.match(p.get('faz') or ''):
            return True
    return False


_por_sub = sr3.por_sub


def por_sub(m):
    d, res = _por_sub(m)
    for sub, v in d.items():
        v.sort(key=lambda q: 0 if fraco(res.get(q['id'])) else 1)  # estável: mantém a ordem dentro de cada grupo
    return d, res


sr3.por_sub = por_sub

if __name__ == '__main__':
    a = sys.argv[1:]
    sr3.cmd_lote(a[0], a[1], int(a[2]), int(a[3]) if len(a) > 3 else 15)
