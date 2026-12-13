"""Mascote do Aprendice: recorte de um busto pela cor do fundo.

O recorte automático (rembg) falha nos bustos cortados pela borda da imagem (come o pescoço e a boca).
Como o fundo do gerador é um cinza liso, aqui o recorte sai da cor: tudo que não é esse cinza, ligado à
borda da imagem, é personagem. Usado no retrato e nas expressões da nova cara (imagens/adulto-*.png).

Uso (na pasta docs/mascote/ferramentas):
    python3 recorte_por_cor.py ../originais/adulto-retrato.png saida.png

Precisa de: numpy, scipy, pillow.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from cores import rgb2oklab, oklab2rgb, salva


def recorta(rgb, tolL=0.045, tolC=0.03):
    """rgb = imagem (altura, largura, 3) de 0 a 1, sobre o cinza liso do gerador. Devolve RGBA de 0 a 1."""
    H, W = rgb.shape[:2]
    lab = rgb2oklab(rgb)
    L = lab[..., 0]
    C = np.hypot(lab[..., 1], lab[..., 2])
    yy, xx = np.mgrid[0:H, 0:W]
    u = xx/W - .5
    v = yy/H - .5
    A = np.stack([np.ones_like(u), u, v, u*u, v*v, u*v], -1)
    # o cinza do fundo tem um degradê suave: ajusta uma superfície de 2º grau à luminosidade dos pixels cinza
    cand = C < 0.02
    borda = np.zeros((H, W), bool)
    borda[:6] = borda[-6:] = True
    borda[:, :6] = borda[:, -6:] = True
    L0 = np.median(L[cand & borda])
    cand &= np.abs(L - L0) < 0.12
    for _ in range(4):
        coef, *_ = np.linalg.lstsq(A[cand], L[cand], rcond=None)
        Lf = A @ coef
        cand = (C < 0.02) & (np.abs(L - Lf) < 0.03)
    ab = np.array([np.median(lab[..., 1][cand]), np.median(lab[..., 2][cand])])
    # fundo = cinza ligado à borda da imagem (um brilho cinza dentro do corpo não é fundo)
    eh = (C < tolC) & (np.abs(L - Lf) < tolL)
    rot, n = ndi.label(eh)
    toca = np.unique(np.concatenate([rot[0], rot[-1], rot[:, 0], rot[:, -1]]))
    corpo = ~np.isin(rot, toca[toca > 0])
    rot, n = ndi.label(corpo)
    if n > 1:
        tam = ndi.sum(corpo, rot, range(1, n+1))
        corpo = np.isin(rot, 1 + np.flatnonzero(tam > 0.01*tam.max()))
    # transparência pela distância de cor até o fundo: o halo claro em volta (quase a cor do fundo) fica de fora,
    # o pixel misto da borda fica parcial e tudo que é claramente personagem fica opaco
    d = np.sqrt((L - Lf)**2 + (lab[..., 1] - ab[0])**2 + (lab[..., 2] - ab[1])**2)
    alfa = np.clip((d - 0.045)/(0.125 - 0.045), 0, 1)
    miolo = ndi.binary_erosion(corpo, iterations=5)
    alfa = np.where(miolo, 1.0, alfa) * ndi.binary_dilation(corpo, iterations=2)
    rot, n = ndi.label(alfa > 0.05)                      # ciscos soltos
    if n > 1:
        tam = ndi.sum(alfa > 0.05, rot, range(1, n+1))
        alfa = alfa * np.isin(rot, 1 + np.flatnonzero(tam > 0.01*tam.max()))
    # a borda recebe a cor do pixel sólido logo ali dentro, para não sobrar o cinza do fundo misturado
    solido = ndi.binary_erosion(alfa > 0.985, iterations=1)
    iy, ix = ndi.distance_transform_edt(~solido, return_distances=False, return_indices=True)
    cor = np.where((alfa < 0.985)[..., None] | ~solido[..., None], rgb[iy, ix], rgb)
    alfa = np.clip(ndi.gaussian_filter(alfa, 0.5), 0, 1)
    alfa[alfa < 0.012] = 0
    return np.dstack([cor, alfa])


if __name__ == '__main__':
    entrada, saida = sys.argv[1:3]
    arr = recorta(np.asarray(Image.open(entrada).convert('RGB')).astype(float)/255)
    salva(arr, saida)
    print('salvo em', saida, arr.shape)
