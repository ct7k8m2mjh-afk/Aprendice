# Monta a cena larga: objetos sobrepostos em camadas (fundo, meio, frente), com sombra de contato e sombra de um sobre o outro.
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np, sys
W, H = 1640, 440
SOMBRA = (96, 58, 26)
def obj(nome, escala, rot=0):
    im = Image.open(f'obj-{nome}.png')
    im = im.resize((round(im.width * escala), round(im.height * escala)), Image.LANCZOS)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    return im
def barras(c):
    # barras de evolução atrás da cena (as mesmas da tela de hoje), com a seta
    b = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    x0, larg, vao, base = 1262, 54, 16, 418
    alturas = [0.30, 0.44, 0.58, 0.73, 0.90]
    for i, h in enumerate(alturas):
        x = x0 + i * (larg + vao); y = base - round(h * 372)
        col = Image.new('RGBA', (larg, base - y), (0, 0, 0, 0)); px = col.load()
        for xx in range(larg):
            t = xx / (larg - 1); r = round(189 + (87 - 189) * t); g = round(237 + (184 - 237) * t); bl = round(181 + (102 - 181) * t)
            for yy in range(base - y):
                fade = 1 - 0.75 * (yy / (base - y)) ** 1.6       # some para baixo
                px[xx, yy] = (r, g, bl, round(205 * fade))
        m = Image.new('L', col.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, larg - 1, base - y + 30), 15, fill=255)
        col.putalpha(ImageChops.multiply(col.getchannel('A'), m)); b.alpha_composite(col, (x, y))
    # seta subindo por cima das barras: curva suave, desenhada em 3x e reduzida (borda lisa)
    import math
    K = 3; s = Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0)); ds = ImageDraw.Draw(s)
    P0, P1, P2 = (1262, 322), (1452, 238), (1566, 66)
    pts = []
    for i in range(61):
        t = i / 60; pts.append(((1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]))
    cor = (112, 200, 62, 255)
    for i in range(len(pts) - 1):
        w = 7 + 7 * (i / 60)                                    # engrossa ao subir
        (xa, ya), (xb, yb) = pts[i], pts[i + 1]
        ds.line((xa * K, ya * K, xb * K, yb * K), fill=cor, width=round(w * K))
        ds.ellipse((xb * K - w * K / 2, yb * K - w * K / 2, xb * K + w * K / 2, yb * K + w * K / 2), fill=cor)
    ang = math.atan2(pts[-1][1] - pts[-4][1], pts[-1][0] - pts[-4][0]); tx, ty = pts[-1]
    L, A = 58, 0.50
    tip = (tx + math.cos(ang) * 30, ty + math.sin(ang) * 30)
    p1 = (tip[0] - math.cos(ang - A) * L, tip[1] - math.sin(ang - A) * L); p2 = (tip[0] - math.cos(ang + A) * L, tip[1] - math.sin(ang + A) * L)
    ds.polygon([(tip[0] * K, tip[1] * K), (p1[0] * K, p1[1] * K), (p2[0] * K, p2[1] * K)], fill=cor)
    s = s.resize((W, H), Image.LANCZOS)
    brilho = s.filter(ImageFilter.GaussianBlur(9)); brilho.putalpha(brilho.getchannel('A').point(lambda v: round(v * 0.35)))
    b.alpha_composite(brilho); b.alpha_composite(s)
    c.alpha_composite(b)
def cola(c, chao, im, x, base, sombra_obj=True):
    y = base - im.height
    a = im.getchannel('A')
    # sombra de contato no chão
    e = Image.new('L', (W, H), 0); de = ImageDraw.Draw(e)
    bb = a.getbbox(); lx0, lx1 = x + bb[0], x + bb[2]
    de.ellipse((lx0 + (lx1 - lx0) * 0.08, base - 13, lx1 - (lx1 - lx0) * 0.04 + 10, base + 9), fill=84)
    chao.paste(Image.new('RGBA', (W, H), SOMBRA + (255,)), (0, 0), e.filter(ImageFilter.GaussianBlur(9)))
    # sombra deste objeto sobre os que já estão atrás
    if sombra_obj:
        s = Image.new('L', (W, H), 0); s.paste(a, (x + 12, y + 9))
        s = s.filter(ImageFilter.GaussianBlur(13)).point(lambda v: round(v * 0.42))
        s = ImageChops.multiply(s, c.getchannel('A'))
        c.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), v) for v in SOMBRA] + [s]))
    c.alpha_composite(im, (x, y))
def monta():
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); chao = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    barras(c)
    # fundo
    cola(c, chao, obj('frasco', 0.94), 1078, 404, False)
    cola(c, chao, obj('celula', 0.90), 46, 412, False)
    # meio
    cola(c, chao, obj('pilha', 1.16), 470, 418)
    at = obj('atomo', 0.86)
    s = Image.new('L', (W, H), 0); s.paste(at.getchannel('A'), (640 + 4, 418 - round(227 * 1.16) - at.height + 36 + 46))   # sombra do átomo na capa
    s = ImageChops.multiply(s.filter(ImageFilter.GaussianBlur(9)).point(lambda v: round(v * 0.30)), c.getchannel('A'))
    c.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), v) for v in SOMBRA] + [s]))
    c.alpha_composite(at, (640, 418 - round(227 * 1.16) - at.height + 36))
    # frente
    cola(c, chao, obj('caderno', 0.74, 3), 318, 436)
    cola(c, chao, obj('cubo', 0.68), 905, 438)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.alpha_composite(chao); out.alpha_composite(c)
    return out
im = monta(); im.save('cena-larga.png')
for cor, arq in (((251, 246, 241), 'cena-claro.jpg'), ((26, 24, 21), 'cena-escuro.jpg')):
    f = Image.new('RGBA', (W + 80, H + 60), cor + (255,)); f.alpha_composite(im, (40, 30)); f.convert('RGB').save(arq, quality=90)
print(im.size)
