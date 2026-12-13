"""Mascote do Aprendice: troca de cor por matéria e camuflagem, a partir de uma imagem recortada.

Uso (na pasta docs/mascote/ferramentas):
    python3 cores.py                      # refaz as variações do herói em ../imagens/
    python3 cores.py ../imagens/pose-1.png '#D31A8D' saida.png          # pinta uma imagem
    python3 cores.py ../imagens/pose-1.png '#FBE4EE' saida.png camufla  # camufla no fundo dado

Também guarda a limpeza do recorte (função limpa): tira sobras do fundo cinza, fecha os furos
do brilho do olho, deixa o lápis inteiro opaco e remove a franja cinza da borda.

Como funciona: a pele é separada do resto pela cor (espaço OKLCH). Só a pele muda:
troca-se o matiz, escala-se o croma e desloca-se a luminosidade, mantendo sombras, escamas e
faixas. Olhos âmbar, as três manchas creme, garras e lápis não mudam em nenhuma matéria.
As garras das duas imagens finais têm o contorno marcado à mão (GARRAS), porque a cor delas
é quase a da almofada do dedo.

Precisa de: numpy, scipy, pillow.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

AQUI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(AQUI, '..', 'imagens')

# cor principal de cada matéria (paleta aprovada pelo dono: docs/cores/paleta.json, na branch do site, app-prototipo-completo)
CORES = dict(bio='#3FA535', qui='#D31A8D', mat='#1F3FA6', por='#8A3FD1', fis='#F27700',
             geo='#0F6E7A', his='#75451D', ing='#AC002A', fs='#E8B616')
VERDE = dict(L=0.645, C=0.130, h=123.0)   # o verde dele fora das matérias (OKLCH)

# Contorno de cada garra nas duas imagens finais, marcado à mão sobre a imagem ampliada (x, y em pixels da
# imagem em ../imagens). A garra tem quase a mesma cor da almofada do dedo e da barriga amarelada, então a cor
# sozinha não separa garra de pele; com o contorno marcado, garra nunca é pintada como pele.
GARRAS = {
    'heroi': [
        [(757, 569), (768, 569), (768, 574), (765, 581), (762, 586), (759, 589), (755, 589), (756, 582), (758, 575)],   # mão, de baixo
        [(772, 560), (778, 558), (783, 556), (787, 557), (786, 562), (781, 564), (774, 565), (772, 563)],               # mão, a pequena
        [(792, 547), (799, 547), (800, 552), (797, 558), (793, 563), (789, 568), (784, 568), (784, 565), (788, 559), (790, 552)],   # mão, a comprida
        [(432, 654), (440, 654), (440, 661), (438, 668), (436, 673), (433, 673), (432, 666)],                           # pé do meio
        [(445, 655), (452, 655), (452, 662), (449, 669), (447, 675), (443, 675), (443, 668), (444, 660)],
    ],
    'pose-4': [
        [(819, 181), (826, 179), (836, 178), (843, 180), (847, 184), (848, 187), (844, 188), (838, 186), (832, 188), (827, 191), (823, 189), (820, 186)],
        [(843, 197), (848, 198), (852, 202), (854, 208), (854, 214), (852, 218), (848, 218), (845, 214), (845, 208), (846, 203), (844, 200)],
        [(832, 322), (840, 321), (850, 322), (857, 326), (861, 331), (861, 334), (857, 333), (851, 330), (845, 331), (841, 334), (836, 331), (833, 327)],
        [(858, 347), (862, 347), (866, 352), (867, 360), (866, 367), (863, 372), (856, 372), (853, 366), (856, 361), (859, 356), (859, 351)],
        [(307, 872), (321, 872), (321, 880), (319, 886), (311, 887), (308, 884)],
        [(323, 873), (338, 872), (338, 880), (334, 886), (328, 890), (321, 890), (320, 884), (322, 878)],
        [(478, 853), (490, 853), (490, 860), (489, 866), (486, 870), (480, 871), (478, 867)],
        [(492, 853), (506, 853), (506, 860), (503, 866), (498, 871), (492, 873), (490, 871), (491, 864)],
    ],
}


# ---------- cor: sRGB <-> OKLab ----------
def srgb2lin(c): return np.where(c <= 0.04045, c/12.92, ((c+0.055)/1.055)**2.4)
def lin2srgb(c): return np.where(c <= 0.0031308, c*12.92, 1.055*np.maximum(c, 0)**(1/2.4) - 0.055)

_M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
_M2 = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])


def rgb2oklab(rgb): return np.cbrt(srgb2lin(rgb) @ _M1.T) @ _M2.T
def oklab2rgb(lab): return np.clip(lin2srgb(((lab @ np.linalg.inv(_M2).T)**3) @ np.linalg.inv(_M1).T), 0, 1)
def hex2rgb(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)])/255
def sstep(x, a, b): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def borra(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def salva(arr, caminho): Image.fromarray((np.clip(arr, 0, 1)*255).round().astype(np.uint8), 'RGBA').save(caminho)


def _lch(rgb):
    lab = rgb2oklab(rgb)
    return lab[..., 0], np.hypot(lab[..., 1], lab[..., 2]), np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360


def banda_lapis(rgb, a, folga=2.0):
    """Máscara (0..1) da faixa ocupada pelo lápis: acha o amarelo, ajusta uma reta e mede a espessura."""
    L, C, h = _lch(rgb)
    am = (a > 0.5) & (C > 0.09) & (h > 55) & (h < 95) & (L > 0.55)       # amarelo do lápis, luz e sombra
    rot, n = ndi.label(ndi.binary_opening(am, iterations=2))
    if n == 0:
        return np.zeros(a.shape)
    tam = ndi.sum(am, rot, range(1, n+1))
    am = np.isin(rot, 1 + np.flatnonzero(tam > 0.2*tam.max()))        # tira a íris âmbar, fica o corpo do lápis
    ys, xs = np.nonzero(am)
    if len(xs) < 400:
        return np.zeros(a.shape)
    p = np.stack([xs, ys], 1).astype(float); c = p.mean(0)
    d = np.linalg.svd(p - c, full_matrices=False)[2][0]
    t = (p - c) @ d; lado = (p - c) @ np.array([-d[1], d[0]])
    meia = np.percentile(np.abs(lado), 99) + folga
    t0, t1 = t.min(), t.max(); sobra = 0.30*(t1 - t0)                  # anel, borracha, madeira e grafite
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    tt = (xx - c[0])*d[0] + (yy - c[1])*d[1]; ll = np.abs(-(xx - c[0])*d[1] + (yy - c[1])*d[0])
    return ((tt > t0 - sobra) & (tt < t1 + sobra)).astype(float) * (1 - sstep(ll, meia, meia + 2))


def _disco(r):
    yy, xx = np.mgrid[-r:r+1, -r:r+1]
    return (xx*xx + yy*yy) <= r*r + 0.5


def limpa(arr, fundo, tol=0.05, premultiplicado=True, suaviza=0.6):
    """Limpa um recorte RGBA feito sobre o fundo cinza liso do gerador.

    fundo = cor do fundo da imagem original, (r, g, b) de 0 a 1.
    premultiplicado: o recorte automático (rembg) guarda a cor já multiplicada pela transparência,
    o que escurece toda a borda; aqui a cor verdadeira é recuperada antes de qualquer outra coisa.
    suaviza: desfoque (em px) da transparência no fim, para a borda não ficar serrilhada.
    """
    rgb, a = arr[..., :3].copy(), arr[..., 3].copy()
    fundo = np.asarray(fundo, float)
    if premultiplicado:
        rgb = np.where(a[..., None] > 0.004, np.clip(rgb/np.maximum(a, 1/255)[..., None], 0, 1), 0)
    a0 = a.copy()
    fundoL = rgb2oklab(fundo[None, :])[0, 0]
    L, C, h = _lch(rgb)
    lapis = banda_lapis(rgb, a) > 0.5
    eh_fundo = (C < 0.03) & (np.abs(L - fundoL) < tol) & (a > 0.02)
    fundo_largo = (C < 0.045) & (np.abs(L - fundoL) < tol + 0.035) & (a > 0.02)
    cheio = ndi.binary_fill_holes(a > 0.5)
    # olhos: o brilho reflete o estúdio cinza e o recorte automático o deixa vazado; os olhos ficam inteiros
    olhos = ndi.binary_fill_holes(ndi.binary_dilation(Bicho(np.dstack([rgb, a])).olhos > 0.5, iterations=3)) & cheio
    # candidatos a sobra do fundo cinza (vãos da cauda, entre as pinças, sob a barriga, fios na borda)
    cand = ndi.binary_dilation(eh_fundo & ~lapis & ~olhos, iterations=2, mask=fundo_largo & ~lapis & ~olhos)
    sombra = (C < 0.03) & (L > 0.35) & (L < fundoL - tol) & ~lapis & ~olhos & (a > 0.5)   # fundo na sombra, entre duas dobras
    # fio claro entre duas voltas da cauda: o fundo aparece numa linha de 1 a 2 px, já misturado com a pele
    fio = (C < 0.09) & (L > 0.60) & ndi.binary_erosion(cheio, iterations=3) & ~lapis & ~olhos & (a > 0.02)
    # numa pele pálida (o sono), a regra do fio pegaria a própria pele (medido: 14% do corpo, contra 3 a 5% nas outras); lá ela não vale
    if fio.sum() > 0.08*cheio.sum():
        fio[:] = False
    uniao = cand | sombra | fio
    corpo = (a > 0.5) & ~uniao
    pele = corpo & (((h > 91) & (h < 165) & (C > 0.05)) | ((L < 0.45) & ~lapis & ~olhos))   # pele, na luz e na sombra da dobra
    # parte larga (vão de verdade) e parte fina (linha de 1 a 4 px): cada uma tem um destino
    grosso = ndi.binary_dilation(ndi.binary_opening(uniao, structure=_disco(2)), iterations=1, mask=uniao)
    sobra = grosso & cand
    fresta = np.zeros_like(cand)
    rot, n = ndi.label(uniao & ~grosso, structure=np.ones((3, 3)))
    for i, sl in enumerate(ndi.find_objects(rot)):
        sl = tuple(slice(max(q.start-3, 0), q.stop+3) for q in sl)
        comp = rot[sl] == i+1
        anel = ndi.binary_dilation(comp, iterations=2) & ~uniao[sl]
        if anel.sum() == 0:
            sobra[sl] |= comp & cand[sl]
            continue
        cercado = corpo[sl][anel].mean()             # quanto do entorno é personagem
        de_pele = pele[sl][anel].mean()
        so_fio = not (comp & (cand[sl] | sombra[sl])).any()
        curto = max(q.stop - q.start for q in ndi.find_objects(comp.astype(int))[0]) < 6     # brilho de um grânulo, não um fio
        na_dobra = L[sl][anel].mean() < 0.60        # um fio de fundo fica no escuro da dobra; brilho de conta ou de mancha, não
        if de_pele > 0.85 and na_dobra and not (so_fio and curto):
            fresta[sl] |= comp           # linha fina entre duas dobras do corpo: fecha com a cor da pele ao lado
        elif cercado > 0.85 or so_fio:
            pass                         # linha fina dentro de outra peça (anel de metal, garra): é da peça, fica como está
        else:
            sobra[sl] |= comp & cand[sl]
    # os vizinhos do fio que ainda são pixel misto (pele + fundo) entram junto
    dentro3 = ndi.binary_erosion(cheio, iterations=3)
    for _ in range(2):
        fresta |= ndi.binary_dilation(fresta) & (C < 0.10) & (L > 0.5) & dentro3 & ~lapis & ~olhos & ~sobra
    a[sobra] = 0
    # o que o recorte automático deixou translúcido e é do personagem: olhos, anel do lápis, miolo do corpo
    dentro = ndi.binary_erosion(cheio, iterations=2)
    a[dentro & ~sobra & (a > 0.15)] = 1
    a[olhos] = 1
    fech = ndi.binary_closing(lapis & (a > 0.2), iterations=5) & lapis
    a[fech & (dentro | ndi.binary_erosion(fech, iterations=2))] = 1     # só o miolo: a borda do lápis fica macia
    a[fresta] = 1
    # furos fechados: os pequenos (brilho do olho, entre garras) e os que ficam dentro do metal do lápis voltam
    op = a > 0.5
    furos = ndi.binary_fill_holes(op) & ~op
    rot, n = ndi.label(furos)
    metal = op & (C < 0.045)
    tapado = np.zeros_like(cand)
    for i, sl in enumerate(ndi.find_objects(rot)):
        sl = tuple(slice(max(q.start-3, 0), q.stop+3) for q in sl)
        comp = rot[sl] == i+1
        anel = ndi.binary_dilation(comp, iterations=2) & op[sl]
        no_metal = metal[sl][anel].mean() > 0.6
        if comp.sum() <= 80 or (comp.sum() <= 1500 and no_metal):
            a[sl][comp] = 1
            if not no_metal:
                tapado[sl] |= comp & (fundo_largo[sl] | (a0[sl] < 0.12))     # era fundo: pega a cor de quem está em volta
            sobra[sl][comp] = False
    # franja: pixel da borda com a cor exata do fundo, colado numa peça de outra cor, é fundo (ponta do lápis, grafite)
    op = a > 0.5
    miolo = ndi.binary_erosion(op, iterations=3)
    dist, (my, mx) = ndi.distance_transform_edt(~miolo, return_indices=True)
    cinza = (C < 0.035) & ((np.abs(L - fundoL) < 0.09) | (a0 < 0.06))
    Lm, Cm = L[my, mx], C[my, mx]                           # a peça logo ali dentro
    outra_cor = (dist <= 5) & ((Cm > 0.035) | (np.abs(Lm - fundoL) > 0.2))
    a[~miolo & (a > 0) & cinza & outra_cor & ~olhos] = 0
    # grafite (peça cinza-escura sobre fundo cinza): a transparência da borda sai da própria cor do pixel
    neutro = ~miolo & (a > 0) & (a0 < 0.97) & (C < 0.035) & (dist <= 5) & (Cm < 0.035) & (Lm < fundoL - 0.25) & ~olhos
    a[neutro] = np.minimum(a[neutro], np.clip((L[neutro] - fundoL)/(Lm[neutro] - fundoL), 0, 1))
    rgb[neutro] = rgb[my[neutro], mx[neutro]]
    # ciscos soltos, longe do personagem
    rot, n = ndi.label(a > 0.05, structure=np.ones((3, 3)))
    if n > 1:
        tam = ndi.sum(a > 0.05, rot, range(1, n+1))
        a[np.isin(rot, 1 + np.flatnonzero(tam < 60))] = 0
    a = np.clip((a - 0.03)/0.94, 0, 1)
    # cor: fresta e pixels promovidos que quase não tinham cor herdam a do vizinho sólido
    solido = (a > 0.99) & (a0 > 0.5) & ~fresta & ~tapado
    iy, ix = ndi.distance_transform_edt(~solido, return_distances=False, return_indices=True)
    sem_cor = fresta | tapado | ((a > 0.99) & (a0 < 0.12))
    rgb[sem_cor] = rgb[iy[sem_cor], ix[sem_cor]]
    remendo = ndi.binary_dilation(fresta | tapado) & (a > 0.99)
    if remendo.any():                    # a cor copiada do vizinho fica em degraus; um desfoque leve, só ali, desfaz
        macio = np.dstack([ndi.gaussian_filter(rgb[..., i], 0.8) for i in range(3)])
        rgb[remendo] = macio[remendo]
    # borda: tira o cinza do fundo que vem misturado no pixel (decontaminação) ...
    semi = (a > 0.02) & (a < 0.98) & ~neutro
    rgb[semi] = np.clip((rgb[semi] - (1 - a[semi])[:, None]*fundo)/a[semi][:, None], 0, 1)
    # ... e onde quase não há cobertura (e no lado de fora), vale a cor do pixel sólido mais próximo
    ralo = a < 0.35
    rgb[ralo] = rgb[iy[ralo], ix[ralo]]
    # a borda inteira: o pixel meio transparente ainda traz um resto do cinza do fundo (fio claro em fundo escuro);
    # ele recebe a cor do pixel sólido logo ali dentro. O primeiro anel sólido, quando está acinzentado, também.
    miolo1 = ndi.binary_erosion(a > 0.99, iterations=1)
    d1, (jy, jx) = ndi.distance_transform_edt(~miolo1, return_indices=True)
    L2, C2, _ = _lch(rgb)
    lavado = (C2 < 0.8*C2[jy, jx]) & (np.abs(L2 - fundoL) < np.abs(L2[jy, jx] - fundoL))
    troca = ~miolo1 & (d1 <= 4) & ~neutro & ~olhos & ((a < 0.98) | lavado)
    rgb[troca] = rgb[jy[troca], jx[troca]]
    # olho que encosta na silhueta (o de trás): a córnea traz na borda um fio claro do fundo, que só aparece em fundo
    # escuro; esses pixels recebem a cor de 3 px para dentro. O brilho do olho fica longe da borda e não é tocado.
    miolo3 = ndi.binary_erosion(a > 0.99, iterations=3)
    d3, (ky, kx) = ndi.distance_transform_edt(~miolo3, return_indices=True)
    claro = np.abs(L2 - fundoL) < np.abs(L2[ky, kx] - fundoL) - 0.06
    troca = olhos & ~miolo3 & (d3 <= 5) & ~neutro & ((a < 0.98) | claro)
    rgb[troca] = rgb[ky[troca], kx[troca]]
    if suaviza:
        a = np.clip(ndi.gaussian_filter(a, suaviza), 0, 1)       # borda sem serrilhado, nos dois lados da linha
        a[a < 0.012] = 0
    return np.dstack([rgb, a])


def _casco(m):
    """Preenche o casco convexo de uma máscara pequena (um olho): forma fechada, sem entalhes."""
    from scipy.spatial import ConvexHull
    from PIL import ImageDraw
    ys, xs = np.nonzero(m)
    if len(xs) < 12:
        return m.astype(float)
    try:
        v = ConvexHull(np.stack([xs, ys], 1)).vertices
    except Exception:
        return m.astype(float)
    im = Image.new('L', (m.shape[1], m.shape[0]), 0)
    ImageDraw.Draw(im).polygon([(int(xs[k]), int(ys[k])) for k in v], fill=255, outline=255)
    return (np.asarray(im) > 0).astype(float)


class Bicho:
    """Lê uma imagem recortada (RGBA) do mascote e separa: pele, manchas creme e olhos."""

    def __init__(self, caminho, garras=None):
        """garras = lista de contornos [(x, y), ...] das garras (ver GARRAS); sem ela, as garras são achadas pela forma."""
        if garras is None and isinstance(caminho, str):
            garras = GARRAS.get(os.path.splitext(os.path.basename(caminho))[0])
        arr = caminho if isinstance(caminho, np.ndarray) else np.asarray(Image.open(caminho).convert('RGBA')).astype(float)/255
        self.rgb, self.a = arr[..., :3], arr[..., 3]
        lab = rgb2oklab(self.rgb)
        self.L = lab[..., 0]
        self.C = np.hypot(lab[..., 1], lab[..., 2])
        self.h = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
        corpo = self.a > 0.5
        # pele: todo o verde, do amarelo-esverdeado do papo ao verde fundo das faixas
        w = sstep(self.h, 91, 98) * (1 - sstep(self.h, 150, 165)) * sstep(self.C, 0.03, 0.06)
        # manchas creme: bem mais claras que a pele em volta, em bolhas de tamanho médio
        Lb = ndi.gaussian_filter(np.where(corpo, self.L, self.L[corpo].mean()), 18)
        cand = ndi.binary_opening(((self.L - Lb) > 0.075) & (self.L > 0.74) & (self.a > 0.9), iterations=2)
        rot, _ = ndi.label(cand)
        man = np.zeros_like(self.L)
        for i, sl in enumerate(ndi.find_objects(rot)):
            comp = rot[sl] == i+1
            ar = comp.sum(); hh, ww = comp.shape
            if 0.0012*corpo.sum() < ar < 0.02*corpo.sum() and 0.5 < ww/hh < 2.2 and ar > 0.55*ww*hh:
                man[sl][comp] = 1
        # a mancha vai só até a própria borda; em volta dela tudo é pele, mesmo onde o matiz engana
        self.manchas = borra(ndi.binary_dilation(man > 0, iterations=1).astype(float), 1.0)
        w = np.maximum(w, borra(ndi.binary_dilation(man > 0, iterations=7).astype(float), 1.5) * (self.a > 0.5))
        self.manchas_larga = borra(ndi.binary_dilation(man > 0, iterations=5).astype(float), 1.5)   # mancha + a borda dela
        # reflexo esverdeado no lápis (borda da borracha e do anel) não é pele
        self.lapis = banda_lapis(self.rgb, self.a)
        self.lapis_larga = banda_lapis(self.rgb, self.a, folga=8.0)
        if self.lapis.max() > 0:
            # o brilho da quina do lápis é um amarelo claro de matiz vizinho ao da pele: na faixa do lápis, o que é claro
            # e amarelado não é pele (a almofada do dedo, também amarelada, é mais escura e continua pele)
            w = np.where(self.lapis_larga > 0.5, w*(1 - sstep(self.L, 0.74, 0.80)*(1 - sstep(self.h, 100, 106))), w)
            # e o que parece pele mas fica inteiro dentro do lápis (brilho da quina) não é pele
            rot, n = ndi.label(w > 0.12)
            if n:
                fora_da_faixa = ndi.minimum(self.lapis_larga, rot, range(1, n+1)) < 0.5
                w = w * np.isin(rot, 1 + np.flatnonzero(fora_da_faixa))
            # sombra esverdeada fina no lápis (a linha entre o anel de metal e o corpo amarelo, colada na cauda) não é
            # pele; dedo, pé e cauda que passam na frente do lápis são largos e continuam pele
            bin_ = ndi.binary_fill_holes(ndi.binary_closing((w > 0.12) & (self.a > 0.3), structure=_disco(2)))
            largo = ndi.binary_dilation(ndi.binary_opening(bin_, structure=_disco(4)), iterations=2)
            w = np.where((self.lapis_larga > 0.5) & ~largo, 0.0, w)
        # garras: marcadas pelo contorno, quando ele existe; senão, pela forma
        self._garras_duras = self._acha_garras(garras, corpo, man > 0)
        w = w * ~self._garras_duras
        # olhos: não são pele, são redondos, têm pupila escura e íris âmbar
        rot, _ = ndi.label((borra(w * (1 - self.manchas), 0.7) < 0.5) & corpo)
        o = np.zeros_like(w)
        for i, sl in enumerate(ndi.find_objects(rot)):
            comp = rot[sl] == i+1
            ar = comp.sum(); hh, ww = comp.shape
            if ar < 60 or ar > 0.05*corpo.sum() or not (0.4 < ww/hh < 2.2) or ar < 0.45*ww*hh:
                continue
            if (self.L[sl][comp] < 0.25).mean() < 0.15:
                continue
            if ((self.h[sl][comp] > 55) & (self.h[sl][comp] < 95) & (self.C[sl][comp] > 0.07)).mean() < 0.08:
                continue
            o[sl][comp] = 1
        self.olhos = borra(ndi.binary_dilation(o > 0, iterations=2).astype(float), 1.0)
        # janela do olho: íris, pupila e brilho, numa forma fechada por olho (é o que continua visível na camuflagem)
        jan = np.zeros_like(w)
        rot, n = ndi.label(o > 0)
        for i, sl in enumerate(ndi.find_objects(rot)):
            jan[sl] = np.maximum(jan[sl], _casco(rot[sl] == i+1))
        # a janela não leva pálpebra (pele que entra na forma fechada) nem o aro claro de 1 px da borda da pálpebra
        jan = ndi.binary_erosion((jan > 0.5) & (w < 0.5), iterations=1).astype(float)
        self.janela = sstep(ndi.gaussian_filter(jan, 1.0), 0.30, 0.70)
        # na camuflagem a borda da janela fica à vista (o olho de um lado, a pálpebra na cor do fundo do outro):
        # ali o contorno é alisado, para não sair em degraus
        self.janela_lisa = sstep(ndi.gaussian_filter((ndi.gaussian_filter(jan, 2.0) > 0.55).astype(float), 1.3), 0.15, 0.85)
        # fora do lápis e dos olhos, o amarelado da barriga, do papo e dos dedos também é pele
        if self.lapis.max() > 0:
            solto = sstep(self.h, 76, 84) * (1 - sstep(self.h, 150, 165)) * sstep(self.C, 0.06, 0.08)
            w = np.maximum(w, solto * (self.lapis_larga < 0.01) * (self.olhos < 0.05) * ~self._garras_duras)
        # grânulo amarelado ou ponto escuro (narina, sulco) cercado de pele por todos os lados: é pele
        rot, n = ndi.label((w < 0.5) & corpo & (self.manchas < 0.5) & (self.olhos < 0.3) & ~self._garras_duras)
        for i, sl in enumerate(ndi.find_objects(rot)):
            sl = tuple(slice(max(q.start-2, 0), q.stop+2) for q in sl)
            comp = rot[sl] == i+1
            anel = ndi.binary_dilation(comp, iterations=2) & ~comp
            if comp.sum() < 80 and (w[sl][anel] > 0.5).mean() > 0.9:
                w[sl][comp] = 1
        self.w = borra(w * (1 - self.manchas), 0.7)
        m = (self.w > 0.9) & (self.a > 0.9)
        self.Lm, self.Cm, self.hm = np.median(self.L[m]), np.median(self.C[m]), np.median(self.h[m])
        self.garras = borra(self._garras_duras.astype(float), 0.8)

    def _acha_garras(self, contornos, corpo, manchas):
        """Máscara (booleana) das garras."""
        osso = corpo & (self.C < 0.115) & (self.L > 0.42) & ((self.h < 96) | (self.C < 0.05)) & ~manchas
        if contornos:
            from PIL import ImageDraw
            im = Image.new('L', (corpo.shape[1], corpo.shape[0]), 0)
            for c in contornos:
                ImageDraw.Draw(im).polygon([(float(x), float(y)) for x, y in c], fill=255, outline=255)
            return ndi.binary_dilation(np.asarray(im) > 0) & corpo & (self.C < 0.115) & (self.L > 0.42) & ~manchas
        g = np.zeros_like(corpo)
        # fora do lápis: saliência fina e comprida na silhueta, lisa e em tom de osso (a crista também é fina, mas curta e mais verde)
        cheio = ndi.binary_fill_holes(corpo)
        fino = cheio & ~ndi.binary_opening(cheio, structure=_disco(9))
        rot, _ = ndi.label(fino & osso & (self.h > 60) & (self.h < 92) & (self.L > 0.5) & (self.lapis_larga < 0.01))
        for i, sl in enumerate(ndi.find_objects(rot)):
            comp = rot[sl] == i+1
            if comp.sum() >= 40 and max(comp.shape) >= 13 and self.h[sl][comp].mean() < 88:
                g[sl] |= comp
        # por cima do lápis: peça em tom de osso, nem pele nem amarelo do lápis, com corpo de garra (não um fio de brilho)
        rot, _ = ndi.label((self.lapis >= 0.5) & osso & (self.h > 55) & (self.C > 0.025) & (self.C < 0.085))
        for i, sl in enumerate(ndi.find_objects(rot)):
            comp = rot[sl] == i+1
            if comp.sum() >= 40 and min(comp.shape) >= 5:
                g[sl] |= comp
        return g

    def _pele(self, hexcor, relevo=1.0, L=None, C=None):
        """A cor nova de cada pixel, como se tudo fosse pele: matiz e croma da cor dada, relevo da imagem."""
        L = self.L if L is None else L
        C = self.C if C is None else C
        t = rgb2oklab(hex2rgb(hexcor)[None, :])[0]
        Lt, Ct, ht = t[0], np.hypot(t[1], t[2]), np.arctan2(t[2], t[1])
        L2 = np.clip(Lt + (L - self.Lm)*relevo, 0.05, 0.985)
        C2 = C*(Ct/self.Cm) * (1 - 0.5*sstep(L2, 0.88, 0.98))
        return oklab2rgb(np.stack([L2, C2*np.cos(ht), C2*np.sin(ht)], -1))

    def pinta(self, hexcor, relevo=1.0):
        """Pele na cor dada. relevo < 1 achata sombras e faixas (usado na camuflagem)."""
        w = self.w[..., None]
        return np.dstack([self.rgb*(1-w) + self._pele(hexcor, relevo)*w, self.a])     # manchas, olhos, garras e lápis não são tocados

    def creme(self):
        """As três manchas em creme (sem o reflexo verde da pele). Feito uma vez, na imagem-base."""
        hb = np.radians(88.0)
        c = oklab2rgb(np.stack([np.clip(self.L+0.015, 0, 0.985), self.C*0.72*np.cos(hb), self.C*0.72*np.sin(hb)], -1))
        m = self.manchas[..., None]
        return np.dstack([self.rgb*(1-m) + c*m, self.a])

    def osso(self):
        """Garras em tom de osso: a base delas vinha tingida do verde da pele e destoava nas outras cores.
        Feito uma vez, na imagem-base."""
        hb = np.radians(78.0)
        C2 = np.minimum(self.C, 0.055)
        c = oklab2rgb(np.stack([self.L, C2*np.cos(hb), C2*np.sin(hb)], -1))
        m = self.garras[..., None]
        return np.dstack([self.rgb*(1-m) + c*m, self.a])

    def estado(self, clareia=0.0, matiz=0.0, relevo=1.0, croma=1.0):
        """A pele também fala: mesma cor-base, mais clara/amarelada (contente), com faixas mais fundas (alerta) ou pálida (sono)."""
        h2 = np.radians(self.h + matiz)
        L2 = np.clip(self.Lm + clareia + (self.L - self.Lm)*relevo, 0.05, 0.985)
        C2 = self.C*croma*(1 - 0.4*sstep(L2, 0.9, 0.98))
        novo = oklab2rgb(np.stack([L2, C2*np.cos(h2), C2*np.sin(h2)], -1))
        w = self.w[..., None]
        return np.dstack([self.rgb*(1-w) + novo*w, self.a])

    def iris(self, croma=0.84, clareia=0.03):
        """Leva a íris para o âmbar suave do herói (algumas imagens saíram com laranja forte)."""
        m = (self.janela * ((self.h > 48) & (self.h < 92) & (self.C > 0.055)))[..., None]
        hr = np.radians(self.h)
        novo = oklab2rgb(np.stack([np.clip(self.L+clareia, 0, 1), self.C*croma*np.cos(hr), self.C*croma*np.sin(hr)], -1))
        return np.dstack([self.rgb*(1-m) + novo*m, self.a])

    def iguala(self, ref=None, forca=0.7):
        """Leva a pele para o verde oficial (VERDE). ref = (L, C, h) medidos na imagem de referência da mesma folha."""
        Lm, Cm, hm = ref or (self.Lm, self.Cm, self.hm)
        h2 = np.radians(self.h + VERDE['h'] - hm)
        L2 = np.clip(self.L + (VERDE['L'] - Lm)*forca, 0, 0.985)
        C2 = self.C*(VERDE['C']/Cm) * (1 - 0.4*sstep(L2, 0.9, 0.98))
        novo = oklab2rgb(np.stack([L2, C2*np.cos(h2), C2*np.sin(h2)], -1))
        w = self.w[..., None]
        return np.dstack([self.rgb*(1-w) + novo*w, self.a])

    def camufla(self, fundo, relevo=0.4, fica=None):
        """Corpo quase some na cor do fundo; manchas e garras somem junto (viram pele lisa, na mesma cor);
        os olhos ficam inteiros; `fica` = máscara (0..1) do que mais não some (por padrão, o lápis)."""
        # mancha: recebe a pele que teria ali (as faixas em volta continuam por dentro dela, com o grão da própria mancha)
        m = self.manchas_larga
        fora = (self.w > 0.5) & (m < 0.05)
        Lviz = ndi.gaussian_filter(np.where(fora, self.L, 0.0), 9) / np.maximum(ndi.gaussian_filter(fora.astype(float), 9), 1e-3)
        Lfalso = Lviz + (self.L - ndi.gaussian_filter(self.L, 3))
        liso = np.full_like(self.L, self.Cm)
        pele = self._pele(fundo, relevo)*(1 - m[..., None]) + self._pele(fundo, relevo, L=Lfalso, C=liso)*m[..., None]
        w = np.clip(self.w*(1 - m) + m*(self.a > 0.5), 0, 1)[..., None]
        corpo = pele*w + hex2rgb(fundo)*(1 - w)                    # o que não é pele nem mancha vira a cor lisa (borda, boca)
        # garra: vira pele lisa do corpo camuflado, dentro e fora do lápis (o pé inteiro é uma silhueta só)
        # (com o vão escuro entre duas garras vizinhas e a linha da base, para não sobrar um ponto solto)
        junto = ndi.binary_closing(ndi.binary_dilation(self._garras_duras, iterations=1), structure=_disco(3)) & (self.a > 0.5)
        gm = np.maximum(self.garras, borra(junto.astype(float), 1.2))
        g = gm[..., None]
        # a garra guarda o próprio volume (a luz dela, recentrada na luz da pele), para não virar uma placa lisa
        jf = junto.astype(float)
        Lmed = ndi.gaussian_filter(self.L*jf, 5)/np.maximum(ndi.gaussian_filter(jf, 5), 1e-3)
        Lg = self.Lm + np.clip(self.L - Lmed, -0.10, 0.10)
        corpo = corpo*(1 - g) + self._pele(fundo, relevo, L=Lg, C=liso)*g
        if fica is None:
            fica = self.lapis_larga * (1 - self.w) * (1 - gm)
        p = np.clip(np.maximum(self.janela_lisa, fica), 0, 1)[..., None]
        return np.dstack([corpo*(1 - p) + self.rgb*p, self.a])


def webp(arr, caminho):
    Image.fromarray((np.clip(arr, 0, 1)*255).round().astype(np.uint8), 'RGBA').save(caminho, 'WEBP', quality=92, method=6)


def refaz_heroi(origem=None, destino=None):
    """Refaz todas as variações do herói. origem = heroi.png (padrão: ../imagens); destino = pasta de saída."""
    origem = origem or os.path.join(IMG, 'heroi.png')
    destino = destino or IMG
    b = Bicho(origem, garras=GARRAS['heroi'])
    print('herói: pele L %.3f  C %.3f  h %.1f' % (b.Lm, b.Cm, b.hm))
    def sai(nome): return os.path.join(destino, nome)
    for k, hx in CORES.items():
        webp(b.pinta(hx), sai(f'heroi-{k}.webp'))
    webp(b.pinta('#6B93F6'), sai('heroi-matesc.webp'))            # Matemática no tema escuro
    webp(b.camufla('#F3D9E5', 0.24), sai('heroi-camu-qui.webp'))      # sobre o fundo #FFEEF5
    webp(b.camufla('#25355F', 0.28), sai('heroi-camu-matesc.webp'))   # sobre o fundo #1D2C51
    webp(np.dstack([b.rgb, b.a*b.janela_lisa]), sai('heroi-olhos.webp'))
    # a pele também fala (mesma imagem, só a camada da pele)
    webp(b.estado(clareia=0.035, matiz=-7, croma=1.04), sai('heroi-contente.webp'))
    webp(b.estado(relevo=1.45, croma=1.05), sai('heroi-alerta.webp'))
    webp(b.estado(clareia=0.085, relevo=0.6, croma=0.62), sai('heroi-palido.webp'))


if __name__ == '__main__':
    if len(sys.argv) == 1:
        refaz_heroi()
    else:
        entrada, cor, saida = sys.argv[1:4]
        b = Bicho(entrada)
        salva(b.camufla(cor) if 'camufla' in sys.argv[4:] else b.pinta(cor), saida)
        print('salvo em', saida)
