"""Rodada 8: sombra de cada objeto 3D, feita a partir da forma do próprio objeto (nenhuma imagem gerada por IA).
Para cada objeto sai um arquivo s-<nome>.webp, maior que a imagem do objeto (sobra dos lados e embaixo), que vai por baixo dele.
- objeto apoiado no chão: sombra de contato que acompanha a borda de baixo (escura e curta) + sombra larga e suave;
- objeto que flutua: uma mancha suave, solta, mais abaixo.
Uso: python3 sombra.py [previa]"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageFilter

PRO = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina/inicio/pro')
CAPAS = pathlib.Path('/home/user/Aprendice/docs/capas')
AQUI = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio8')
# artes do dono (docs/capas) usadas como objeto de Inglês e de Filosofia e Sociologia
NOVOS = {'balao': 'ingles/BALAO-VERMELHO.png', 'justica': 'filosofia-sociologia/BALANCA.png', 'bonecos': 'filosofia-sociologia/BONECOS.png'}
# 'c' = apoiado no chão; 'f' = flutua
TIPO = {
    'fichas': 'f', 'tomada': 'f', 'molecula': 'f', 'ima': 'f', 'celula': 'f', 'balao': 'f',
    'tubos': 'c', 'abaco': 'c', 'microscopio': 'c', 'livros': 'c', 'globo': 'c', 'ampulheta': 'c', 'piramide': 'c', 'pendulo': 'c',
    'frasco': 'c', 'compasso': 'c', 'lampada': 'c', 'telescopio': 'c', 'justica': 'c', 'bonecos': 'c',
}
MX, MB = .22, .40          # sobra de cada lado e embaixo (fração da largura e da altura do objeto)
COR = (46, 36, 30)         # escuro quente e quase neutro: por cima da cor do cartão ele só escurece a cor


def prepara_novos():
    for nome, rel in NOVOS.items():
        dst = PRO / f'{nome}.webp'
        if dst.exists():
            continue
        im = Image.open(CAPAS / rel).convert('RGBA')
        im = im.crop(im.getbbox())
        im.thumbnail((420, 420), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=90, method=6)
        print('novo objeto', nome, im.size)


def borra(a, sigma):
    return np.asarray(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(float(sigma))), dtype='float32')


def desloca(a, dx, dy):
    r = np.zeros_like(a); h, w = a.shape
    dx, dy = int(round(dx)), int(round(dy))
    ys0, ys1 = max(0, dy), min(h, h + dy); xs0, xs1 = max(0, dx), min(w, w + dx)
    r[ys0:ys1, xs0:xs1] = a[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx]
    return r


def sombra(nome):
    im = Image.open(PRO / f'{nome}.webp').convert('RGBA')
    w, h = im.size
    a = np.asarray(im, dtype='float32')[:, :, 3]
    ys, xs = np.where(a > 24)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    alt = y1 - y0 + 1
    px, pb = int(round(MX * w)), int(round(MB * h))
    W, H = w + 2 * px, h + pb
    tela = np.zeros((H, W), dtype='float32'); tela[:h, px:px + w] = a
    yy = np.arange(H, dtype='float32')[:, None]
    if TIPO[nome] == 'c':
        # só a parte de baixo do objeto faz sombra de contato: pesa 1 na base e some 38% acima dela
        peso = np.clip((yy - (y1 - .38 * alt)) / (.38 * alt), 0, 1) ** 1.3
        base = tela * peso
        contato = borra(desloca(base, .010 * w, .028 * alt), .014 * alt) * .66        # curta e escura, colada na borda de baixo
        # sombra projetada: a base arrastada para a direita e para baixo (a luz vem do alto, à esquerda), sumindo com a distância
        proj = np.zeros_like(base); N = 14
        for i in range(1, N + 1):
            f = i / N
            proj = np.maximum(proj, desloca(base, f * .17 * alt, f * .085 * alt) * (1 - .55 * f))
        perto = borra(proj, .022 * alt) * .46
        longe = borra(proj, .060 * alt) * .28
        s = 255 * (1 - (1 - contato / 255) * (1 - perto / 255) * (1 - longe / 255))
    else:
        # flutua: mancha solta, mais abaixo, menor e bem suave
        chata = Image.fromarray(a.astype('uint8')).resize((int(w * .84), max(2, int(alt * .15))), Image.BILINEAR)
        t2 = np.zeros((H, W), dtype='float32'); cw, ch = chata.size
        xi = int(px + (w - cw) / 2 + .025 * w); top = int(min(H - ch - .05 * h, y1 + .035 * alt))
        t2[top:top + ch, xi:xi + cw] = np.asarray(chata, dtype='float32')
        nucleo = borra(t2, .032 * alt) * .44
        larga = borra(t2, .075 * alt) * .28
        s = 255 * (1 - (1 - nucleo / 255) * (1 - larga / 255))
    # some até zero perto das bordas da imagem, para a sombra nunca terminar num corte reto
    rx = np.clip(np.minimum(np.arange(W), W - 1 - np.arange(W)) / (.07 * W), 0, 1)[None, :]
    rb = np.clip((H - 1 - np.arange(H)) / (.09 * H), 0, 1)[:, None]
    s = s * (rx * rx * (3 - 2 * rx)) * (rb * rb * (3 - 2 * rb))
    s = np.clip(s, 0, 255).astype('uint8')
    out = np.zeros((H, W, 4), dtype='uint8'); out[:, :, 0], out[:, :, 1], out[:, :, 2] = COR; out[:, :, 3] = s
    img = Image.fromarray(out, 'RGBA')
    img.save(PRO / f's-{nome}.webp', 'WEBP', quality=82, method=6, alpha_quality=90)
    return im, img, (w, h)


def previa(feitos):
    # cada objeto num cartão da cor de matéria, em dois tamanhos (aberto 176 px e fechado 104 px), ampliado 2x
    fundos = [(246, 249, 226), (255, 240, 228), (253, 234, 244), (232, 239, 253), (249, 247, 239), (234, 247, 232), (247, 238, 228), (250, 232, 234)]
    cel = 420; cols = 5
    lin = (len(feitos) + cols - 1) // cols
    tela = Image.new('RGB', (cols * cel, lin * cel), (244, 239, 228))
    for i, (nome, (obj, so, (w, h))) in enumerate(feitos.items()):
        f = Image.new('RGB', (cel - 16, cel - 16), fundos[i % len(fundos)])
        for larg, x, y in ((2 * 150, 20, 24), (2 * 52, 300, 250)):
            k = larg / w
            o = obj.resize((larg, int(h * k)), Image.LANCZOS); s = so.resize((int(so.size[0] * k), int(so.size[1] * k)), Image.LANCZOS)
            sx = x - int(MX * w * k)
            # multiplicar: a sombra só escurece a cor de baixo
            reg = f.crop((sx, y, sx + s.size[0], y + s.size[1])).convert('RGB')
            ra = np.asarray(reg, dtype='float32'); sa = np.asarray(s, dtype='float32'); al = sa[:, :, 3:4] / 255
            mult = ra * (sa[:, :, :3] / 255)
            f.paste(Image.fromarray((ra * (1 - al) + mult * al).astype('uint8')), (sx, y))
            f.paste(o, (x, y), o)
        tela.paste(f, ((i % cols) * cel + 8, (i // cols) * cel + 8))
    tela.save(AQUI / 'r/sombras.png')
    # metades para olhar de perto
    wT, hT = tela.size
    for n, cx in enumerate(range(0, lin)):
        tela.crop((0, cx * cel, wT, (cx + 1) * cel)).save(AQUI / f'r/sombras-{n}.png')


if __name__ == '__main__':
    prepara_novos()
    feitos = {n: sombra(n) for n in TIPO}
    tam = {n: (PRO / f's-{n}.webp').stat().st_size for n in TIPO}
    print('sombras', len(feitos), 'bytes', sum(tam.values()))
    previa(feitos)
