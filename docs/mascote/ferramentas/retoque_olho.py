"""Mascote do Aprendice: tira o branco do olho de uma imagem gerada.

Regra do personagem: camaleão não tem branco no olho. A pálpebra em cone cobre tudo e, pela abertura dela,
só se vê a íris. Quando o gerador desenha um globo branco de um lado da íris, a pálpebra é fechada em volta
da íris: cada pixel do branco recebe a pele da pálpebra que está do outro lado da beirada, espelhada (o
pixel a 3 px para dentro do branco copia o que está a 3 px para fora, mais a largura da sombra da beirada).
A pele entra no tamanho original, sem esticar, com as escamas dela. A sombra que a pálpebra fazia sobre o
branco continua no lugar, agora sobre a pele nova. Os pixels mistos da borda (branco com o contorno da íris,
branco com a sombra da beirada) trocam só a parte de branco que têm.

A íris, a pupila e os brilhos não são tocados: o olho continua redondo, do tamanho em que foi desenhado.
A beirada antiga da abertura fica como uma dobra a mais da pálpebra.

Serve para o olho de frente (o branco é uma meia-lua ao lado da íris) e para o olho do lado de lá do rosto,
visto de perfil (o branco é uma lasca fina entre o âmbar e o contorno do olho).

Uso (na pasta docs/mascote/ferramentas):
    python3 retoque_olho.py imagem.png saida.png x0,y0,x1,y1 [x0,y0,x1,y1 ...]
        cada caixa cerca um olho (a íris inteira e a pálpebra em volta)

Precisa de: numpy, scipy, scikit-image, pillow.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.morphology import convex_hull_image
from cores import rgb2oklab, oklab2rgb


def fecha_palpebra(rgb, caixa, solido=None, Cmax=0.07, Lmin=0.45, alcance=2, salto=2, relata=False):
    """rgb = imagem (altura, largura, 3) de 0 a 1, alterada no lugar. caixa = (x0, y0, x1, y1) em volta de um olho.
    solido = máscara do personagem (onde o recorte é opaco); sem ela, a caixa inteira conta.
    Cmax e Lmin dizem o que conta como branco do olho; alcance = distância máxima (px) entre o âmbar e o
    branco para ele contar como branco deste olho (maior quando há um contorno escuro entre os dois);
    salto = largura (px) da sombra da beirada da pálpebra, que a cópia espelhada pula.
    Devolve quantos pixels de branco havia."""
    x0, y0, x1, y1 = caixa
    sub = rgb[y0:y1, x0:x1]
    orig = sub.copy()
    H, W = sub.shape[:2]
    corpo = np.ones((H, W), bool) if solido is None else solido[y0:y1, x0:x1]
    lab = rgb2oklab(orig)
    L = lab[..., 0]
    C = np.hypot(lab[..., 1], lab[..., 2])
    h = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    # íris: o anel âmbar e tudo o que ele cerca (pupila e brilhos)
    ambar = ndi.binary_opening((C > 0.10) & (h > 45) & (h < 92) & (L > 0.45) & (L < 0.88), iterations=1) & corpo
    rot, n = ndi.label(ambar)
    if n == 0:
        raise ValueError('nenhuma íris na caixa %r' % (caixa,))
    tam = ndi.sum(ambar, rot, range(1, n+1))
    anel = np.isin(rot, 1 + np.flatnonzero(tam > 0.1*tam.max()))     # a sombra da pálpebra pode partir o anel em pedaços
    olho = convex_hull_image(anel)
    # branco = claro e sem cor, fora da íris e encostado nela; o fiapo creme das pontas vai junto
    claro = (C < Cmax) & (L > Lmin) & ~olho & corpo
    rot, n = ndi.label(claro)
    toca = np.unique(rot[ndi.binary_dilation(olho, iterations=alcance) & claro])
    branco = np.isin(rot, toca[toca > 0])
    quase = (C < Cmax + 0.045) & (L > Lmin + 0.1) & ~olho & corpo
    branco |= ndi.binary_dilation(branco, iterations=3, mask=quase)
    if relata:
        print('   caixa', caixa, 'pixels de branco', int(branco.sum()))
    if not branco.any():
        return 0
    zona = ndi.binary_dilation(branco, iterations=2) & corpo         # o branco e os pixels mistos da borda dele
    pele = corpo & ~zona & ~ndi.binary_dilation(olho, iterations=1)
    # para cada pixel da zona: o pixel de pele mais próximo (na beirada da abertura) e, a partir dele, o pixel
    # espelhado do outro lado, pulando a sombra da beirada. Se o espelhado cair fora da pele, vale o da beirada
    iy, ix = ndi.distance_transform_edt(~pele, return_distances=False, return_indices=True)
    yy, xx = np.mgrid[0:H, 0:W]
    dy, dx = iy - yy, ix - xx
    d = np.maximum(np.hypot(dy, dx), 1e-6)
    sy = np.clip(np.rint(iy + dy + salto*dy/d).astype(int), 0, H-1)
    sx = np.clip(np.rint(ix + dx + salto*dx/d).astype(int), 0, W-1)
    cai_na_pele = pele[sy, sx]
    sy, sx = np.where(cai_na_pele, sy, iy), np.where(cai_na_pele, sx, ix)
    alvo = lab[sy, sx].copy()
    # o branco de cada ponto (ele tem sombra própria): média local do branco puro, estendida aos vizinhos
    puro = ndi.binary_erosion(branco, iterations=1)
    if puro.sum() < 10:
        puro = branco
    peso = np.maximum(ndi.gaussian_filter(puro.astype(float), 1.5), 1e-3)
    branco_local = np.stack([ndi.gaussian_filter(lab[..., k]*puro, 1.5)/peso for k in range(3)], -1)
    jy, jx = ndi.distance_transform_edt(~puro, return_distances=False, return_indices=True)
    branco_local = branco_local[jy, jx]
    em_plena_luz = np.percentile(L[puro], 90)
    alvo[..., 0] *= np.clip(branco_local[..., 0]/em_plena_luz, 0.72, 1.0)   # a sombra sobre o branco passa para a pele
    # quanto de branco há em cada pixel: 1 no branco puro; menos onde ele se mistura com o âmbar (medido pela
    # cor) ou com a sombra da beirada (medido pela luz)
    cor_iris, cor_branco = np.median(C[anel]), np.median(C[puro])
    t_cor = np.clip((cor_iris - C)/(cor_iris - cor_branco), 0, 1)
    t_luz = np.clip((L - 0.35)/np.maximum(branco_local[..., 0] - 0.35, 1e-3), 0, 1)
    t = np.minimum(t_cor, t_luz)*zona
    sub[...] = np.where(zona[..., None], oklab2rgb(lab + t[..., None]*(alvo - branco_local)), orig)
    return int(branco.sum())


if __name__ == '__main__':
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    entrada, saida = sys.argv[1:3]
    arr = np.asarray(Image.open(entrada).convert('RGBA')).astype(float)/255
    rgb = arr[..., :3].copy()
    for txt in sys.argv[3:]:
        fecha_palpebra(rgb, tuple(int(v) for v in txt.split(',')), solido=arr[..., 3] > 0.5, relata=True)
    Image.fromarray((np.dstack([rgb, arr[..., 3]])*255).round().astype(np.uint8), 'RGBA').save(saida)
    print('salvo em', saida)
