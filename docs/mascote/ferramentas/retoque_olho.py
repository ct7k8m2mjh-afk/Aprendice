"""Mascote do Aprendice: tira o branco do olho de uma imagem gerada.

Regra do personagem: camaleão não tem branco no olho. A pálpebra em cone cobre tudo e, pela abertura dela,
só se vê a íris. Quando o gerador desenha um globo branco de um lado da íris, este retoque faz a íris ocupar
a abertura inteira: em cada direção a partir da pupila, o anel âmbar é alongado até a beirada de fora do
branco. A pupila e os brilhos ficam exatamente como estavam, a pálpebra não é tocada, e onde não há branco
nada muda (a passagem é contínua, sem emenda). O olho fica maior, com a pupila um pouco fora do centro, do
lado para onde ele já olhava.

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
from cores import rgb2oklab, oklab2rgb, _disco

ANGULOS = 720
PASSO = 0.25        # passo do raio, em pixels, na leitura em volta da pupila


def _alisa_circular(v, sigma):
    return ndi.gaussian_filter1d(v, sigma, mode='wrap')


def tira_branco(rgb, caixa, Cmax=0.07, Lmin=0.45, matiz=None, alcance=2, relata=False):
    """rgb = imagem (altura, largura, 3) de 0 a 1, alterada no lugar. caixa = (x0, y0, x1, y1) em volta de um olho.
    Cmax, Lmin (e matiz=(mín, máx), se o "branco" for creme) dizem o que conta como branco do olho;
    alcance = distância máxima (px) entre o âmbar e o branco para ele contar como branco deste olho
    (maior quando há um contorno escuro entre os dois). Devolve quantos pixels de branco havia."""
    x0, y0, x1, y1 = caixa
    sub = rgb[y0:y1, x0:x1]
    orig = sub.copy()
    H, W = sub.shape[:2]
    lab = rgb2oklab(orig)
    L = lab[..., 0]
    C = np.hypot(lab[..., 1], lab[..., 2])
    h = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    # íris: o anel âmbar e tudo o que ele cerca (pupila e brilhos)
    ambar = ndi.binary_opening((C > 0.10) & (h > 45) & (h < 92) & (L > 0.45) & (L < 0.88), iterations=1)
    rot, n = ndi.label(ambar)
    if n == 0:
        raise ValueError('nenhuma íris na caixa %r' % (caixa,))
    tam = ndi.sum(ambar, rot, range(1, n+1))
    anel = np.isin(rot, 1 + np.flatnonzero(tam > 0.1*tam.max()))     # a sombra da pálpebra pode partir o anel em pedaços
    olho = convex_hull_image(anel)
    # pupila: a maior mancha preta dentro da íris; os brilhos (claros, sem cor) que encostam nela vão junto
    rot, n = ndi.label((L < 0.25) & olho)
    if n == 0:
        raise ValueError('nenhuma pupila na caixa %r' % (caixa,))
    pupila = rot == 1 + int(np.argmax(ndi.sum(np.ones_like(L), rot, range(1, n+1))))
    pupila = convex_hull_image(pupila)                               # o reflexo na beirada da pupila faz parte dela
    rot, n = ndi.label(((L > 0.60) & (C < 0.115) | (L > 0.85)) & ndi.binary_erosion(olho, iterations=1))
    junto = np.unique(rot[ndi.binary_dilation(pupila, iterations=3)])
    fixo = pupila | np.isin(rot, junto[junto > 0])
    fixo = ndi.binary_dilation(ndi.binary_closing(fixo, structure=_disco(2)), structure=_disco(1))
    cy, cx = ndi.center_of_mass(pupila)
    # branco = claro e sem cor, encostado na íris
    claro = (C < Cmax) & (L > Lmin) & ~olho
    if matiz is not None:
        claro &= (h > matiz[0]) & (h < matiz[1])
    rot, n = ndi.label(claro)
    toca = np.unique(rot[ndi.binary_dilation(olho, iterations=alcance) & claro])
    branco = np.isin(rot, toca[toca > 0])
    branco = ndi.binary_closing(branco, structure=_disco(2)) & ~olho
    branco = ndi.binary_dilation(branco, iterations=1) & ~olho      # o pixel misto da borda do branco vai junto
    if relata:
        print('   caixa', caixa, 'pupila em (%.1f, %.1f)' % (x0+cx, y0+cy), 'pixels de branco', int(branco.sum()))
    if not branco.any():
        return 0
    # em cada direção a partir da pupila: onde o que não se toca acaba (rp), onde o âmbar acaba (ri) e onde o
    # branco acaba (ra)
    ang = np.arange(ANGULOS)*2*np.pi/ANGULOS
    raios = np.arange(0, np.hypot(H, W), PASSO)
    fy = cy + raios[None]*np.sin(ang)[:, None]
    fx = cx + raios[None]*np.cos(ang)[:, None]
    dentro = (fy >= 0) & (fy <= H-1) & (fx >= 0) & (fx <= W-1)
    py, px = np.clip(np.rint(fy).astype(int), 0, H-1), np.clip(np.rint(fx).astype(int), 0, W-1)

    def ate(m):
        return np.where(m[py, px] & dentro, raios[None], 0).max(1) + 0.5

    rp = ate(fixo)
    rp = np.maximum(rp, _alisa_circular(rp, 4))
    ri = np.maximum(_alisa_circular(ate(olho), 3), rp + 1)
    w = np.maximum(_alisa_circular(np.maximum(ate(branco), ate(olho)), 3) - ri, 0)
    w[w < 0.6] = 0
    w = _alisa_circular(w, 5)                                        # contorno da íris nova sem degrau nas pontas do branco
    w[w < 0.05] = 0
    ra = ri + w
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.hypot(yy - cy, xx - cx)
    t = (np.arctan2(yy - cy, xx - cx) % (2*np.pi))*ANGULOS/(2*np.pi)
    # a íris nova não pode ter reentrância: o contorno dela é o contorno convexo de (íris + branco), sem passar
    # mais de 3 px do que já ia ser coberto
    ra_p = ndi.map_coordinates(ra, [t], order=1, mode='wrap')
    casco = convex_hull_image(olho | (r <= ra_p))
    ra = np.maximum(ra, np.minimum(_alisa_circular(ate(casco), 2), ra + 3))
    ra = np.where(ra - ri < 0.3, ri, ra)
    rp_p, ri_p, ra_p = (ndi.map_coordinates(v, [t], order=1, mode='wrap') for v in (rp, ri, ra))
    zona = (r > rp_p) & (r <= ra_p + 0.5) & (ra_p - ri_p > 0)
    ys, xs = np.nonzero(zona)
    rz, a_p, a_i, a_a = r[ys, xs], rp_p[ys, xs], ri_p[ys, xs], ra_p[ys, xs]
    fonte = a_p + np.clip((rz - a_p)/(a_a - a_p), 0, 1)*(a_i - a_p)      # o anel âmbar, alongado até a beirada do branco
    uy, ux = (ys - cy)/np.maximum(rz, 1e-6), (xs - cx)/np.maximum(rz, 1e-6)
    sy, sx = np.clip(cy + fonte*uy, 0, H-1), np.clip(cx + fonte*ux, 0, W-1)
    novo = np.stack([ndi.map_coordinates(orig[..., k], [sy, sx], order=1, mode='nearest') for k in range(3)], -1)
    # a sombra que a pálpebra fazia sobre o branco passa para a íris nova (o branco serve de medida da sombra)
    medida = ndi.binary_erosion(branco, iterations=2)
    if medida.sum() < 20:
        medida = branco
    ref = np.median(L[medida])                                       # o branco em plena luz
    luz = np.where(medida, np.clip(L/ref, 0.6, 1), 0.0)
    luz = ndi.gaussian_filter(luz, 2)/np.maximum(ndi.gaussian_filter(medida.astype(float), 2), 1e-3)
    luz = np.where(ndi.binary_dilation(medida, iterations=5), np.clip(luz, 0.6, 1), 1.0)[ys, xs]
    nl = rgb2oklab(novo[None])[0]
    nl *= luz[:, None]
    novo = oklab2rgb(nl[None])[0]
    # por baixo da íris nova, o branco recebe a cor da pálpebra encostada nele: assim a beirada suave da íris
    # (1 px) se mistura com pele, e o fiapo que sobra nas pontas, onde a íris nova afina, some
    pele = ~(branco | olho | fixo)
    iy, ix = ndi.distance_transform_edt(~pele, return_distances=False, return_indices=True)
    base = orig.copy()
    base[branco] = orig[iy[branco], ix[branco]]
    liso = np.stack([ndi.uniform_filter(base[..., k], 3) for k in range(3)], -1)
    base[branco] = liso[branco]
    sub[branco] = base[branco]
    peso = np.clip(a_a + 0.5 - rz, 0, 1)[:, None]
    sub[ys, xs] = base[ys, xs]*(1 - peso) + novo*peso
    return int(branco.sum())


if __name__ == '__main__':
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    entrada, saida = sys.argv[1:3]
    arr = np.asarray(Image.open(entrada).convert('RGBA')).astype(float)/255
    rgb = arr[..., :3].copy()
    for txt in sys.argv[3:]:
        tira_branco(rgb, tuple(int(v) for v in txt.split(',')), relata=True)
    Image.fromarray((np.dstack([rgb, arr[..., 3]])*255).round().astype(np.uint8), 'RGBA').save(saida)
    print('salvo em', saida)
