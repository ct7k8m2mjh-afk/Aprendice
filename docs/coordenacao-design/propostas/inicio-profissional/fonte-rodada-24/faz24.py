"""Rodada 24 do Início, etapa 2: o camaleão a 60 quadros por segundo, com a entrada mais curta.

  aceno:  começa no quadro K0 do aceno da rodada 20 (o trecho parado do começo sai), toca VEL vezes mais depressa e
          ganha quadros intermediários até 60 por segundo;
  parado: o mesmo laço de 5 s, a 60 por segundo (a emenda do fim com o começo também ganha quadros intermediários).

Sai em <saida>: cm24-aceno.mp4/.webm, cm24-parado.mp4/.webm (cor em cima, transparência embaixo), cm24-inicio.webp/.png
(o primeiro quadro, para a imagem parada) e cm24.json (medidas para o site).
Uso: python3 faz24.py <quadros24.npz> <imagem antiga .webp> <saida>
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import inter24 as it  # noqa: E402

origem, antiga, saida = sys.argv[1:4]
os.makedirs(saida, exist_ok=True)
K0 = int(os.environ.get('K0', '10'))       # primeiro quadro do aceno que entra
VEL = float(os.environ.get('VEL', '1.15'))  # o aceno toca um pouco mais depressa
FPS = 60
FILTRO = 'mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=16:search_param=32:vsbmc=1:scd=none'


def avisa(*t):
    print(*t, flush=True)


z = np.load(origem)
ac, aa = z['aceno_cor'][K0:], z['aceno_a'][K0:]
pc, pa = z['parado_cor'], z['parado_a']
H, W = aa.shape[1:]
avisa('aceno: %d quadros a partir do %d; parado: %d quadros; %d x %d' % (len(aa), K0, len(pa), W, H))

# aceno: o último quadro repetido no fim dá ao filtro o que ele precisa para chegar até o último quadro de verdade
n_ac = int(round((len(aa) - 1) / (24.0 * VEL) * FPS)) + 1
rep = 3
c2, a2, _ = it.interpola(np.concatenate([ac, np.repeat(ac[-1:], rep, 0)]), np.concatenate([aa, np.repeat(aa[-1:], rep, 0)]),
                         '%.6f' % (24.0 * VEL), FPS, FILTRO, dobro=False)
avisa('aceno: %d quadros a 60 por segundo (uso %d = %.2f s)' % (len(c2), n_ac, n_ac / FPS))
assert len(c2) >= n_ac, (len(c2), n_ac)
c2, a2 = c2[:n_ac].copy(), a2[:n_ac].copy()
# o fim é exatamente o último quadro de verdade (é a pose em que o laço parado começa)
c2[-1], a2[-1] = ac[-1], aa[-1]
avisa('  primeiro quadro x entrada: %.3f; último x entrada: %.3f' % (np.abs(c2[0].astype(int) - ac[0]).mean(), np.abs(c2[-1].astype(int) - ac[-1]).mean()))

# parado: o laço dá a volta (os primeiros quadros entram de novo no fim) e saem 5 s exatos
n_pa = int(round(len(pa) / 24.0 * FPS))
volta = 4
pc2, pa2, _ = it.interpola(np.concatenate([pc, pc[:volta]]), np.concatenate([pa, pa[:volta]]), '24', FPS, FILTRO, dobro=False)
avisa('parado: %d quadros a 60 por segundo (uso %d = %.2f s)' % (len(pc2), n_pa, n_pa / FPS))
assert len(pc2) >= n_pa
pc2, pa2 = pc2[:n_pa].copy(), pa2[:n_pa].copy()
avisa('  primeiro quadro x entrada: %.3f; emenda (último x primeiro): %.3f; vizinhos no meio: %.3f'
      % (np.abs(pc2[0].astype(int) - pc[0]).mean(), np.abs(pc2[-1].astype(int) - pc2[0]).mean(), np.abs(pc2[150].astype(int) - pc2[151]).mean()))
avisa('  fim do aceno x começo do parado: %.3f' % np.abs(c2[-1].astype(int) - pc2[0]).mean())

np.savez(os.path.join(saida, 'q60.npz'), aceno_cor=c2, aceno_a=a2, parado_cor=pc2, parado_a=pa2)


def empilha(cor, a):
    return np.concatenate([cor, np.repeat(a[..., None], 3, 2)], 0)


def grava(cores, alfas, nome, crf_mp4, crf_webm):
    bruto = b''.join(np.ascontiguousarray(empilha(c, a)).tobytes() for c, a in zip(cores, alfas))
    base = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, 2 * H),
            '-framerate', str(FPS), '-i', '-', '-vf',
            'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
            '-color_trc', 'bt709', '-color_range', 'tv', '-an', '-threads', '4']
    # um quadro-chave só, como na rodada 20: a textura não pulsa
    subprocess.run(base + ['-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', str(crf_mp4), '-g', '999', '-keyint_min', '999',
                           '-sc_threshold', '0', '-movflags', '+faststart', os.path.join(saida, nome + '.mp4')], input=bruto, check=True)
    subprocess.run(base + ['-c:v', 'libvpx-vp9', '-crf', str(crf_webm), '-b:v', '0', '-g', '999', '-keyint_min', '999', '-row-mt', '1',
                           os.path.join(saida, nome + '.webm')], input=bruto, check=True)
    for fim in ('.mp4', '.webm'):
        avisa('  %s%s: %.0f KB' % (nome, fim, os.path.getsize(os.path.join(saida, nome + fim)) / 1024))


CRF = int(os.environ.get('CRF', '23'))
avisa('gravando')
grava(c2, a2, 'cm24-aceno', CRF, CRF + 10)
grava(pc2, pa2, 'cm24-parado', CRF, CRF + 10)
primeiro = np.concatenate([c2[0], a2[0][..., None]], -1)
primeiro[a2[0] < 8, :3] = 0
Image.fromarray(primeiro).save(os.path.join(saida, 'cm24-inicio.webp'), quality=90, method=6, alpha_quality=100)
Image.fromarray(primeiro).save(os.path.join(saida, 'cm24-inicio.png'), optimize=True)


def caixa(alfa):
    ys, xs = np.where(alfa > 200)
    return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]


velha = np.asarray(Image.open(antiga).convert('RGBA'))
medidas = dict(largura=W, altura=H, quadros_por_segundo=FPS, aceno=len(c2), parado=len(pc2), caixa_nova=caixa(a2[0]),
               caixa_antiga=caixa(velha[..., 3]), antiga=[velha.shape[1], velha.shape[0]], k0=K0, velocidade=VEL)
dir_, cima = 0, H
for a in a2:
    ys, xs = np.where(a > 200)
    dir_, cima = max(dir_, int(xs.max())), min(cima, int(ys.min()))
medidas['aceno_direita'], medidas['aceno_cima'] = dir_, cima
# quando a pata começa a subir (para o programa saber quanto esperar): primeiro quadro em que a mão sai do lugar
mov = [np.abs(a2[k + 1].astype(int) - a2[k])[:, 480:].mean() for k in range(len(a2) - 1)]
sobe = next(k for k, v in enumerate(mov) if v > 0.25)
medidas['pata_sobe_s'] = round(sobe / FPS, 3)
with open(os.path.join(saida, 'cm24.json'), 'w', encoding='utf-8') as f:
    json.dump(medidas, f, ensure_ascii=False, indent=1)
avisa(json.dumps(medidas))
