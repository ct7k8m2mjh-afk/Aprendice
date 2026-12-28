#!/usr/bin/env python3
"""Rodada 33 (28/12/2026): a folha fica; o camaleão em outras posições; o link de inscrição volta a ser link (sem carimbo).
Parte da tela da rodada 30 (inicio/pro30.html) e escreve inicio/pro33.html.
O CSS junta: o cartão e a folha da rodada 32 (r32.css), as posições novas do camaleão (cam.css) e as duas formas de link da rodada 31 (cupom e linha).
Uso: python3 r33.py <pasta da página>
No endereço: cont33=b|c1|c2|c3 (folha, camaleão com a folha, pela lateral, de perto) e ins33=c|a|o (linha, cupom, botão vazado)."""
import os, re, sys
PAG = sys.argv[1]
AQUI = os.path.dirname(os.path.abspath(__file__))
le = lambda *p: open(os.path.join(*p), encoding='utf-8').read()
s = le(PAG, 'inicio', 'pro30.html')

# ----- o cartão, a folha e o balão, da rodada 32 (sem o marca-página e sem o camaleão de antes)
r32 = le(AQUI, '..', 'r32', 'r32.css')
cont = r32[r32.index('/* ---------- CONTINUAR ---------- */'):r32.index('/* ---------- LINK DE INSCRIÇÃO')]
a = cont.index('/* a) MARCA-PÁGINA'); b = cont.index('/* b) FOLHA')
cont = cont[:a] + cont[b:]
a = cont.index('@media (max-width: 1360px)'); cont = cont[:a]
linhas = [l for l in cont.split('\n') if 'c32-cam' not in l and 'c32-passo' not in l and ':has(.c32-c)' not in l and 'button.c32-c ' not in l]
cont = '\n'.join(linhas).replace('r32', 'r33').replace('c32', 'c33').replace('cont32', 'cont33')
assert 'c33-balao' in cont and 'c33-papel' in cont and 'c33-fita' not in cont
# a folha vale também para o camaleão que chega nela
cont = cont.replace(':has(.c33-b)', ':has(.c33-b, .c33-c1)').replace('html.r33 button.c33-b {', 'html.r33 button.c33-b {')
assert cont.count(':has(.c33-b, .c33-c1)') >= 4

# ----- as duas formas de link da rodada 31: a) cupom, c) linha
r31 = le(AQUI, '..', 'r31', 'r31.css')
ini = r31.index('/* ---------- LINK DE INSCRIÇÃO ---------- */')
lk = r31[ini:r31.index('/* b) ', ini)] + r31[r31.index('/* c) LINHA'):r31.index('@media (prefers-reduced-motion')]
assert "data-ins31='a'" in lk and "data-ins31='c'" in lk and "data-ins31='b'" not in lk
lk = lk.replace('r31', 'r33').replace('ins31', 'ins33').replace('svg:not(.ins33-car)', 'svg')
lk = '\n'.join(l for l in lk.split('\n') if 'ins33-car' not in l)
assert lk.count('text-decoration-color: rgb(43 39 34 / .42)') == 1
lk = lk.replace('text-decoration-color: rgb(43 39 34 / .42)', 'text-decoration-color: rgb(43 39 34 / .72)')
mov = """
@media (prefers-reduced-motion: reduce) {
  html.r33 .c33, html.r33 .c33 *, html.r33 .c33-solto, html.r33 .c33-solto *, html.r33 .nv-cont-faixa, html.r33 .ins20, html.r33 .ins20 * { transition: none !important; animation: none !important; }
  html.r33 .nv-cont-faixa:hover:has(.c33) { transform: none; }
}
"""
cam = le(AQUI, 'cam.css'); corte = cam.index('/* o) link como BOTÃO VAZADO')
css = '\n/* ===================== rodada 33 (28/12/2026): a folha fica, o camaleão em outras posições, o link sem carimbo ===================== */\n' + cont + cam[:corte] + '\n' + lk + cam[corte:] + mov
open(os.path.join(AQUI, 'r33.css'), 'w', encoding='utf-8').write(css)
js = le(AQUI, 'r33.js')


def troca(velho, novo, n=1):
    global s
    assert s.count(velho) == n, (s.count(velho), velho[:90])
    s = s.replace(velho, novo)


troca('</style><div class="casca">', css + '</style><div class="casca">')
troca('</body>', '<script>' + js + '</script>\n</body>')
open(os.path.join(PAG, 'inicio', 'pro33.html'), 'w', encoding='utf-8').write(s)
print('pro33.html', len(s.encode('utf-8')), 'bytes; css', len(css))
