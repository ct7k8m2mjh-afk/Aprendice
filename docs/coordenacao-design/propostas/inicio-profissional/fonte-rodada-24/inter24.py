"""Rodada 24 do Início: cria quadros intermediários do camaleão por programa (nada gerado por IA).

O ffmpeg (filtro minterpolate) acha o movimento num plano-guia (o camaleão sobre um fundo liso) e leva junto, com os
mesmos vetores, a cor e a transparência. Para isso os quadros entram como yuva444p com os planos trocados de papel:
Y = guia, U e V = dois canais da cor, A = transparência; duas passadas (R e G; depois B) usam o mesmo guia, então os
vetores são os mesmos.
"""
import subprocess

import numpy as np

FUNDO = np.array([214, 232, 120], np.float32)   # o lima do banner, só para o guia


def guia(cor, a):
    af = a.astype(np.float32)[..., None] / 255.0
    comp = cor.astype(np.float32) * af + FUNDO * (1 - af)
    y = comp[..., 0] * 0.299 + comp[..., 1] * 0.587 + comp[..., 2] * 0.114
    return np.clip(y + 0.5, 0, 255).astype(np.uint8)


def _passa(planos, W, H, fps_in, fps_out, filtro, dobro):
    """planos: lista de (Y, U, V, A) por quadro; devolve array (n, 4, H, W)."""
    bruto = b''.join(b''.join(np.ascontiguousarray(p).tobytes() for p in q) for q in planos)
    vf = []
    if dobro:
        vf.append('scale=%d:%d:flags=lanczos+accurate_rnd+full_chroma_int' % (2 * W, 2 * H))
    vf.append('minterpolate=fps=%s:%s' % (fps_out, filtro))
    if dobro:
        vf.append('scale=%d:%d:flags=area+accurate_rnd+full_chroma_int' % (W, H))
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuva444p', '-s', '%dx%d' % (W, H),
                        '-framerate', str(fps_in), '-i', '-', '-vf', ','.join(vf), '-f', 'rawvideo', '-pix_fmt', 'yuva444p', '-'],
                       input=bruto, stdout=subprocess.PIPE, check=True)
    n = len(r.stdout) // (4 * W * H)
    return np.frombuffer(r.stdout, np.uint8, n * 4 * W * H).reshape(n, 4, H, W)


FILTRO = 'mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=16:search_param=48:vsbmc=1:scd=none'


def interpola(cor, a, fps_in, fps_out=60, filtro=FILTRO, dobro=True):
    """cor (n, H, W, 3) e a (n, H, W) em uint8 -> (cor2, a2) com os quadros intermediários, a fps_out."""
    n, H, W = a.shape
    g = [guia(cor[k], a[k]) for k in range(n)]
    p1 = _passa([(g[k], cor[k][..., 0], cor[k][..., 1], a[k]) for k in range(n)], W, H, fps_in, fps_out, filtro, dobro)
    p2 = _passa([(g[k], cor[k][..., 2], g[k], a[k]) for k in range(n)], W, H, fps_in, fps_out, filtro, dobro)
    m = min(len(p1), len(p2))
    cor2 = np.stack([p1[:m, 1], p1[:m, 2], p2[:m, 1]], -1)
    return cor2, p1[:m, 3].copy(), p1[:m, 0].copy()
