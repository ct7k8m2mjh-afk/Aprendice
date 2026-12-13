"""Mascote do Aprendice: tira o branco do olho de uma imagem gerada.

Regra do personagem: camaleão não tem branco no olho. A pálpebra em cone cobre tudo e só deixa ver a íris.
Quando o gerador desenha um globo branco em volta da íris, este retoque fecha a pálpebra sobre o branco:
em cada direção a partir do centro da íris, a faixa de pálpebra que começa na beirada do branco é esticada
para dentro até encostar na íris. A textura de escamas continua (nada é pintado nem borrado) e a sombra da
beirada antiga da abertura vai parar junto da íris, onde a beirada nova fica. A íris, a pupila e os brilhos
não são tocados.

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


def _alisa_circular(v, sigma):
    return ndi.gaussian_filter1d(v, sigma, mode='wrap')


def tira_branco(rgb, caixa, Cmax=0.07, Lmin=0.45, matiz=None, estica=14, aro=0, sombra=0.12, relata=False):
    """rgb = imagem (altura, largura, 3) de 0 a 1, alterada no lugar. caixa = (x0, y0, x1, y1) em volta de um olho.
    Cmax, Lmin (e matiz=(mín, máx), se o "branco" for creme) dizem o que conta como branco do olho;
    estica = largura (px) da faixa de pálpebra que é esticada para cobrir o branco;
    aro = largura do aro escuro em volta do âmbar, quando a íris tem um (ele fica, como parte da íris);
    sombra = quanto a pele escurece a mais junto da íris."""
    x0, y0, x1, y1 = caixa
    sub = rgb[y0:y1, x0:x1]
    H, W = sub.shape[:2]
    lab = rgb2oklab(sub)
    L = lab[..., 0]
    C = np.hypot(lab[..., 1], lab[..., 2])
    h = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    # íris (âmbar) + pupila (preta) + brilhos dentro delas: o que não se toca
    iris = ndi.binary_opening((C > 0.10) & (h > 45) & (h < 92) & (L > 0.45) & (L < 0.88), iterations=1)
    rot, n = ndi.label(iris)
    if n == 0:
        raise ValueError('nenhuma íris na caixa %r' % (caixa,))
    tam = ndi.sum(iris, rot, range(1, n+1))
    anel = np.isin(rot, 1 + np.flatnonzero(tam > 0.1*tam.max()))     # a sombra da pálpebra pode partir o anel em pedaços
    # o contorno convexo do anel âmbar: pega a pupila e os brilhos de dentro mesmo quando a sombra da pálpebra
    # esconde um pedaço do anel (a pupila sozinha não serve de guia: a sombra da pálpebra é tão escura quanto ela)
    olho = convex_hull_image(anel)
    if aro:
        olho |= ndi.binary_dilation(olho, structure=_disco(aro)) & (L < 0.47)
        olho = ndi.binary_fill_holes(ndi.binary_closing(olho, structure=_disco(1)))
    cy, cx = ndi.center_of_mass(olho)
    # branco = claro e sem cor, encostado na íris
    claro = (C < Cmax) & (L > Lmin) & ~olho
    if matiz is not None:
        claro &= (h > matiz[0]) & (h < matiz[1])
    rot, n = ndi.label(claro)
    perto = ndi.binary_dilation(olho, iterations=2)
    toca = np.unique(rot[perto & claro])
    branco = np.isin(rot, toca[toca > 0])
    branco = ndi.binary_closing(branco, structure=_disco(2)) & ~olho
    branco = ndi.binary_dilation(branco, iterations=1) & ~olho      # o pixel misto da borda do branco vai junto
    if relata:
        print('   caixa', caixa, 'centro da íris (%.1f, %.1f)' % (x0+cx, y0+cy), 'pixels de branco', int(branco.sum()))
    if not branco.any():
        return 0
    # em cada direção: onde a íris acaba (ri) e onde o branco acaba (ra)
    ang = np.arange(ANGULOS)*2*np.pi/ANGULOS
    raios = np.arange(0, np.hypot(H, W), 0.25)
    py = np.rint(cy + raios[None]*np.sin(ang)[:, None]).astype(int)
    px = np.rint(cx + raios[None]*np.cos(ang)[:, None]).astype(int)
    dentro = (py >= 0) & (py < H) & (px >= 0) & (px < W)
    py, px = np.clip(py, 0, H-1), np.clip(px, 0, W-1)
    no_olho = olho[py, px] & dentro
    no_branco = branco[py, px] & dentro
    ri = np.where(no_olho, raios[None], 0).max(1) + 0.5
    ra = np.maximum(np.where(no_branco, raios[None], 0).max(1) + 0.5, ri)
    ri = _alisa_circular(ri, 3)
    ra = np.maximum(_alisa_circular(ra, 5), ri)
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.hypot(yy - cy, xx - cx)
    t = (np.arctan2(yy - cy, xx - cx) % (2*np.pi))*ANGULOS/(2*np.pi)
    ri_p = ndi.map_coordinates(ri, [t], order=1, mode='wrap')
    ra_p = ndi.map_coordinates(ra, [t], order=1, mode='wrap')
    zona = (r >= ri_p - 1) & (r <= ra_p + estica) & ~olho & (ra_p - ri_p > 0.3)
    ys, xs = np.nonzero(zona)
    rz, a_i, a_a = r[ys, xs], ri_p[ys, xs], ra_p[ys, xs]
    fonte = a_a + (np.maximum(rz - a_i, 0))*estica/(a_a + estica - a_i)      # rz = íris -> beirada do branco; rz = fim -> igual
    uy, ux = (ys - cy)/np.maximum(rz, 1e-6), (xs - cx)/np.maximum(rz, 1e-6)
    sy, sx = np.clip(cy + fonte*uy, 0, H-1), np.clip(cx + fonte*ux, 0, W-1)
    novo = np.stack([ndi.map_coordinates(sub[..., k], [sy, sx], order=1, mode='nearest') for k in range(3)], -1)
    if sombra:
        d = ndi.distance_transform_edt(~olho)[ys, xs]
        peso = np.clip((a_a - a_i)/4, 0, 1)                           # só onde havia branco
        nl = rgb2oklab(novo[None])[0]
        nl[:, 0] *= 1 - sombra*peso*np.exp(-d/2.0)
        novo = oklab2rgb(nl[None])[0]
    sub[ys, xs] = novo
    return int(branco.sum())


if __name__ == '__main__':
    entrada, saida = sys.argv[1:3]
    arr = np.asarray(Image.open(entrada).convert('RGBA')).astype(float)/255
    rgb = arr[..., :3].copy()
    for txt in sys.argv[3:]:
        tira_branco(rgb, tuple(int(v) for v in txt.split(',')), relata=True)
    Image.fromarray((np.dstack([rgb, arr[..., 3]])*255).round().astype(np.uint8), 'RGBA').save(saida)
    print('salvo em', saida)
