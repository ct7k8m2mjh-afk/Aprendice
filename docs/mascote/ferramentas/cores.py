"""Mascote do Aprendice: troca de cor por matéria e camuflagem, a partir de uma imagem recortada.

Uso (na pasta docs/mascote/ferramentas):
    python3 cores.py                      # refaz as variações do herói em ../imagens/
    python3 cores.py ../imagens/pose-1.png '#D31A8D' saida.png          # pinta uma imagem
    python3 cores.py ../imagens/pose-1.png '#FBE4EE' saida.png camufla  # camufla no fundo dado

Como funciona: a pele é separada do resto pela cor (espaço OKLCH). Só a pele muda:
troca-se o matiz, escala-se o croma e desloca-se a luminosidade, mantendo sombras, escamas e
faixas. Olhos âmbar, as três manchas creme, garras e lápis não mudam em nenhuma matéria.

Precisa de: numpy, scipy, pillow.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

AQUI = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(AQUI, '..', 'imagens')

# cor principal de cada matéria (docs/cores/paleta.json do site)
CORES = dict(bio='#3FA535', qui='#D31A8D', mat='#1F3FA6', por='#8A3FD1', fis='#F27700',
             geo='#0F6E7A', his='#75451D', ing='#AC002A', fs='#E8B616')
VERDE = dict(L=0.645, C=0.130, h=123.0)   # o verde dele fora das matérias (OKLCH)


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


class Bicho:
    """Lê uma imagem recortada (RGBA) do mascote e separa: pele, manchas creme e olhos."""

    def __init__(self, caminho):
        arr = np.asarray(Image.open(caminho).convert('RGBA')).astype(float)/255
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
        self.manchas = borra(ndi.binary_dilation(man > 0, iterations=3).astype(float), 1.5)
        self.w = borra(w * (1 - self.manchas), 0.7)
        m = (self.w > 0.9) & (self.a > 0.9)
        self.Lm, self.Cm, self.hm = np.median(self.L[m]), np.median(self.C[m]), np.median(self.h[m])
        # olhos: não são pele, são redondos, têm pupila escura e íris âmbar
        rot, _ = ndi.label((self.w < 0.5) & corpo)
        o = np.zeros_like(self.w)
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

    def pinta(self, hexcor, relevo=1.0):
        """Pele na cor dada. relevo < 1 achata sombras e faixas (usado na camuflagem)."""
        t = rgb2oklab(hex2rgb(hexcor)[None, :])[0]
        Lt, Ct, ht = t[0], np.hypot(t[1], t[2]), np.arctan2(t[2], t[1])
        L2 = np.clip(Lt + (self.L - self.Lm)*relevo, 0.05, 0.985)
        C2 = self.C*(Ct/self.Cm) * (1 - 0.5*sstep(L2, 0.88, 0.98))
        novo = oklab2rgb(np.stack([L2, C2*np.cos(ht), C2*np.sin(ht)], -1))
        # manchas: creme neutro, igual em todas as matérias
        hb = np.radians(86.0)
        creme = oklab2rgb(np.stack([np.clip(self.L+0.03, 0, 0.985), self.C*0.45*np.cos(hb), self.C*0.45*np.sin(hb)], -1))
        m, w = self.manchas[..., None], self.w[..., None]
        base = self.rgb*(1-m) + creme*m
        return np.dstack([base*(1-w) + novo*w, self.a])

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
        """Corpo quase some na cor do fundo; olhos ficam; `fica` = máscara (0..1) do que mais não some (o lápis)."""
        out = self.pinta(fundo, relevo=relevo)
        fica = np.zeros_like(self.w) if fica is None else fica
        nao = ((1 - self.w) * (1 - self.olhos) * (1 - fica) * 0.85)[..., None]
        out[..., :3] = out[..., :3]*(1-nao) + hex2rgb(fundo)*nao
        return out

    def faixa(self, p0, p1, meia=48):
        """Máscara de uma faixa reta entre dois pontos (x, y), para manter o lápis inteiro na camuflagem."""
        H, W = self.w.shape
        yy, xx = np.mgrid[0:H, 0:W]
        p0, p1 = np.array(p0, float), np.array(p1, float)
        d = p1 - p0
        t = np.clip(((xx-p0[0])*d[0] + (yy-p0[1])*d[1])/(d@d), 0, 1)
        dist = np.hypot(xx-(p0[0]+t*d[0]), yy-(p0[1]+t*d[1]))
        return (1 - sstep(dist, meia-4, meia+4)) * (1 - self.w)


def webp(arr, caminho):
    Image.fromarray((np.clip(arr, 0, 1)*255).round().astype(np.uint8), 'RGBA').save(caminho, 'WEBP', quality=92, method=6)


def refaz_heroi():
    b = Bicho(os.path.join(IMG, 'heroi.png'))
    print('herói: pele L %.3f  C %.3f  h %.1f' % (b.Lm, b.Cm, b.hm))
    for k, hx in CORES.items():
        webp(b.pinta(hx), os.path.join(IMG, f'heroi-{k}.webp'))
    webp(b.pinta('#6B93F6'), os.path.join(IMG, 'heroi-matesc.webp'))            # Matemática no tema escuro
    lapis = b.faixa((30, 655), (990, 672))                                      # eixo do lápis em heroi.png
    webp(b.camufla('#FBE4EE', 0.40, lapis), os.path.join(IMG, 'heroi-camu-qui.webp'))
    webp(b.camufla('#141B33', 0.28, lapis), os.path.join(IMG, 'heroi-camu-matesc.webp'))
    webp(np.dstack([b.rgb, b.a*b.olhos]), os.path.join(IMG, 'heroi-olhos.webp'))


if __name__ == '__main__':
    if len(sys.argv) == 1:
        refaz_heroi()
    else:
        entrada, cor, saida = sys.argv[1:4]
        b = Bicho(entrada)
        salva(b.camufla(cor) if 'camufla' in sys.argv[4:] else b.pinta(cor), saida)
        print('salvo em', saida)
