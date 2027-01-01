"""Rodada 20 do Início: o camaleão acenando, recortado com as mesmas funções do laço parado (anima_chao.py).

Sai, em <saida>:
  cm-aceno.mp4 / .webm    o aceno (uma vez), cor em cima e alfa embaixo, empilhados no mesmo quadro
  cm-parado.mp4 / .webm   o laço parado, no mesmo quadro
  cm-inicio.webp          o primeiro quadro, com fundo transparente (imagem parada e primeira pintura)
  cm20.json               medidas para o site (tamanho, quadros, onde fica o olho, alinhamento com a imagem antiga)

Uso: python3 aceno.py <pasta ferramentas com anima_chao.py> <pasta originais> <imagem antiga .webp> <saida>
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ferramentas, originais, antiga, saida = sys.argv[1:5]
sys.path.insert(0, ferramentas)
import anima_chao as ac  # noqa: E402
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mao import pinta_mao  # noqa: E402

ac.ORIG = originais
os.makedirs(saida, exist_ok=True)
ESCALA = 0.7588 * 640 / 1120          # a mesma do mascote que já está no banner (640 px de largura)
FPS = 24


def avisa(*t):
    print(*t, flush=True)


guarda = os.path.join(saida, 'recorte.npz')
if os.path.exists(guarda):
    z = np.load(guarda)
    cor_p, cor_w = z['p'], z['w']
    avisa('recorte lido de', guarda)
else:
    cor_p, _ = ac.recorta_video('parado', avisa)
    cor_w, _ = ac.recorta_video('aceno', avisa)
    np.savez_compressed(guarda, p=cor_p, w=cor_w)
alt, larg = cor_p.shape[1:3]

# quadro comum aos dois: tudo o que aparece, com folga; a saída tem lados múltiplos de 16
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
ya = (y1 + folga) - alt_q            # a folga fica embaixo; o que sobra, em cima
avisa('quadro comum: %.1f x %.1f a partir de (%.1f, %.1f); saída %d x %d' % (larg_q, alt_q, xa, ya, W, H))


def tira(quadro):
    return ac.janela(quadro, (xa, ya, xa + larg_q, ya + alt_q), (W, H))


parado = [tira(q) for q in cor_p]
aceno = [tira(q) for q in cor_w]
avisa('parado: %d quadros; aceno: %d quadros' % (len(parado), len(aceno)))
avisa('diferença aceno[0] x parado[0]: %.2f; aceno[fim] x aceno[0]: %.2f; parado[fim] x parado[0]: %.2f'
      % (np.abs(aceno[0] - parado[0]).mean(), np.abs(aceno[-1] - aceno[0]).mean(), np.abs(parado[-1] - parado[0]).mean()))
parado, meio_p, maior_p = ac.fecha_parado(parado, ESCALA)
# o aceno termina na pose em que o laço parado começa: os últimos quadros são levados ao primeiro quadro do parado
aceno_f, meio_w, maior_w = ac.fecha_parado([parado[0]] + aceno[1:], ESCALA)
aceno = [aceno[0]] + aceno_f[1:]
avisa('fecho do parado: %.2f px (máx %.2f); fecho do aceno no parado: %.2f px (máx %.2f)' % (meio_p, maior_p, meio_w, maior_w))
avisa('depois do fecho: aceno[fim] x parado[0]: %.2f' % np.abs(aceno[-1] - parado[0]).mean())


def empilha(pm, k=None):
    """Cor comum (sangrada para fora do corpo, para a borda não escurecer na compressão) em cima; alfa embaixo."""
    rgba = ac.reta(pm)
    a = rgba[..., 3]
    if k is not None:                 # só no aceno: a palma creme do vídeo gerado vira verde-oliva, como as patas
        rgba = np.concatenate([pinta_mao(rgba[..., :3], a, k), a[..., None]], -1)
    fora = a < 8
    if fora.any() and (~fora).any():
        _, (iy, ix) = ndi.distance_transform_edt(fora, return_indices=True)
        cor = rgba[..., :3][iy, ix]
    else:
        cor = rgba[..., :3]
    return np.concatenate([cor, np.repeat(a[..., None], 3, 2)], 0)


def grava(quadros, nome):
    bruto = b''.join(np.ascontiguousarray(q).tobytes() for q in quadros)
    base = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, 2 * H),
            '-framerate', str(FPS), '-i', '-', '-vf',
            'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
            '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-threads', '2']
    subprocess.run(base + ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '21', '-g', '999', '-keyint_min', '999', '-sc_threshold', '0',
                           '-movflags', '+faststart', os.path.join(saida, nome + '.mp4')], input=bruto, check=True)
    subprocess.run(base + ['-c:v', 'libvpx-vp9', '-crf', '31', '-b:v', '0', '-g', '999', '-keyint_min', '999', '-row-mt', '1',
                           os.path.join(saida, nome + '.webm')], input=bruto, check=True)
    for fim in ('.mp4', '.webm'):
        avisa('  %s%s: %.0f KB' % (nome, fim, os.path.getsize(os.path.join(saida, nome + fim)) / 1024))


avisa('gravando')
grava([empilha(q, k) for k, q in enumerate(aceno)], 'cm-aceno')   # um quadro-chave só: a textura não pulsa a cada meio segundo
grava([empilha(q) for q in parado], 'cm-parado')
primeiro = ac.reta(aceno[0])      # a imagem parada é o primeiro quadro do aceno: da imagem para o vídeo nada pula
Image.fromarray(primeiro).save(os.path.join(saida, 'cm-inicio.webp'), quality=90, method=6, alpha_quality=100)
Image.fromarray(primeiro).save(os.path.join(saida, 'cm-inicio.png'), optimize=True)

# alinhamento com a imagem que já está no banner: a caixa do corpo (sem a sombra) nas duas
def caixa(rgba):
    corpo = (rgba[..., 3] > 200)
    ys, xs = np.where(corpo)
    return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


velha = np.asarray(Image.open(antiga).convert('RGBA'))
medidas = dict(largura=W, altura=H, quadros_por_segundo=FPS, aceno=len(aceno), parado=len(parado),
               caixa_nova=caixa(primeiro), caixa_antiga=caixa(velha), antiga=[velha.shape[1], velha.shape[0]])
# a mão no ponto mais alto do aceno: até onde o corpo vai para a direita e para cima
dir_, cima = 0, H
for q in aceno:
    ys, xs = np.where(q[..., 3] > 200)
    dir_, cima = max(dir_, int(xs.max())), min(cima, int(ys.min()))
medidas['aceno_direita'], medidas['aceno_cima'] = dir_, cima
with open(os.path.join(saida, 'cm20.json'), 'w', encoding='utf-8') as f:
    json.dump(medidas, f, ensure_ascii=False, indent=1)
avisa(json.dumps(medidas))
