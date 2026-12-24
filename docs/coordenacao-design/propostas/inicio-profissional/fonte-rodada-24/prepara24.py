"""Rodada 24 do Início, etapa 1: refaz os quadros do camaleão (aceno e laço parado) exatamente como a rodada 20
(mesmo recorte, mesmo fecho do laço, mesma mão recolorida) e guarda em .npy, sem comprimir em vídeo, para a
etapa 2 criar os quadros intermediários.

Sai em <saida>: quadros24.npz com
  aceno_cor  (n, H, W, 3) uint8   cor sem pré-multiplicar, sangrada para fora do corpo
  aceno_a    (n, H, W)    uint8   transparência
  parado_cor, parado_a            idem para o laço
Uso: python3 prepara24.py <ferramentas> <originais> <pasta com mao.py> <recorte.npz> <saida>
"""
import os
import sys

import numpy as np
from scipy import ndimage as ndi

ferramentas, originais, meu20, guarda, saida = sys.argv[1:6]
sys.path.insert(0, ferramentas)
import anima_chao as ac  # noqa: E402
sys.path.insert(0, meu20)
from mao import pinta_mao  # noqa: E402

ac.ORIG = originais
os.makedirs(saida, exist_ok=True)
ESCALA = 0.7588 * 640 / 1120


def avisa(*t):
    print(*t, flush=True)


z = np.load(guarda)
cor_p, cor_w = z['p'], z['w']
avisa('recorte lido', cor_p.shape, cor_w.shape)
alt, larg = cor_p.shape[1:3]
x0, y0, x1, y1 = larg, alt, 0, 0
for quadros in (cor_p, cor_w):
    for quadro in quadros:
        ys, xs = np.where(quadro[..., 3] > 2)
        x0, x1 = min(x0, xs.min()), max(x1, xs.max())
        y0, y1 = min(y0, ys.min()), max(y1, ys.max())
folga = 22
W = int(np.ceil((x1 - x0 + 2 * folga) * ESCALA / 16.0)) * 16
H = int(np.ceil((y1 - y0 + 2 * folga) * ESCALA / 16.0)) * 16
larg_q, alt_q = W / ESCALA, H / ESCALA
cx = (x0 + x1) / 2.0
xa = cx - larg_q / 2.0
ya = (y1 + folga) - alt_q
avisa('quadro comum: %.1f x %.1f a partir de (%.1f, %.1f); saída %d x %d' % (larg_q, alt_q, xa, ya, W, H))


def tira(quadro):
    return ac.janela(quadro, (xa, ya, xa + larg_q, ya + alt_q), (W, H))


parado = [tira(q) for q in cor_p]
aceno = [tira(q) for q in cor_w]
del cor_p, cor_w, z
parado, meio_p, maior_p = ac.fecha_parado(parado, ESCALA)
aceno_f, meio_w, maior_w = ac.fecha_parado([parado[0]] + aceno[1:], ESCALA)
aceno = [aceno[0]] + aceno_f[1:]
avisa('fecho do parado: %.2f px (máx %.2f); fecho do aceno no parado: %.2f px (máx %.2f)' % (meio_p, maior_p, meio_w, maior_w))
avisa('parado: %d quadros; aceno: %d quadros' % (len(parado), len(aceno)))


def separa(pm, k=None):
    rgba = ac.reta(pm)
    a = rgba[..., 3]
    cor = rgba[..., :3]
    if k is not None:
        cor = pinta_mao(cor, a, k)
    fora = a < 8
    if fora.any() and (~fora).any():
        _, (iy, ix) = ndi.distance_transform_edt(fora, return_indices=True)
        cor = cor[iy, ix]
    return np.ascontiguousarray(cor), np.ascontiguousarray(a)


pa = [separa(q) for q in parado]
ac_ = [separa(q, k) for k, q in enumerate(aceno)]
np.savez(os.path.join(saida, 'quadros24.npz'),
         aceno_cor=np.stack([c for c, _ in ac_]), aceno_a=np.stack([a for _, a in ac_]),
         parado_cor=np.stack([c for c, _ in pa]), parado_a=np.stack([a for _, a in pa]))
avisa('guardado', os.path.join(saida, 'quadros24.npz'))
