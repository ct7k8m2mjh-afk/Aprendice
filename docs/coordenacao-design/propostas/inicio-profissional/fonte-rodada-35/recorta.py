#!/usr/bin/env python3
"""Rodada 35: tira o fundo magenta da ilustração gerada (Higgsfield, Nano Banana 3) e recorta a parte que aparece
ao lado da folha. Uso: python3 -I recorta.py <imagem gerada> <pasta da página>"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter
src, PAG = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
R, G, B = im[..., 0], im[..., 1], im[..., 2]
m = np.minimum(R, B) - G                       # quanto de magenta tem o ponto (fundo: 255; camaleão: negativo)
a = 1 - np.clip((m - 55) / (175 - 55), 0, 1)   # alfa
# tira o magenta que vazou nas bordas: desfaz a mistura com o fundo
fundo = np.array([255, 0, 255], np.float32)
aa = np.clip(a, .08, 1)[..., None]
cor = np.clip((im - (1 - aa) * fundo) / aa, 0, 255)
# onde ainda sobra rosa na borda meio transparente, o vermelho e o azul não passam do verde
borda = (a < .98)[..., None]
lim = cor[..., 1:2] + 12
cor = np.where(borda & (np.arange(3) != 1), np.minimum(cor, lim), cor)
rgba = np.dstack([cor, a * 255]).astype(np.uint8)
out = Image.fromarray(rgba, 'RGBA')
# encolhe a borda meio ponto, para não sobrar contorno
alfa = out.getchannel('A').filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6))
out.putalpha(alfa)
W, H = out.size
box = (round(.07 * W), round(.05 * H), round(.80 * W), H)
rec = out.crop(box)
# a mão que aponta, sozinha (vai numa camada na frente da folha): contorno marcado à mão sobre a imagem de 1024 px
from PIL import ImageDraw
MAO = [(440, 780), (470, 770), (500, 757), (540, 742), (580, 727), (600, 720), (625, 721), (643, 728), (631, 739), (616, 749), (601, 763), (591, 779),
       (587, 796), (589, 815), (585, 833), (570, 849), (540, 860), (500, 862), (470, 858), (440, 856)]
masc = Image.new('L', out.size, 0); ImageDraw.Draw(masc).polygon(MAO, fill=255)
masc = masc.filter(ImageFilter.GaussianBlur(1.2))
rampa = np.clip((np.arange(W, dtype=np.float32) - 440) / 30, 0, 1)[None, :]   # a beira esquerda some aos poucos (fica em cima da própria mão de trás)
am = (np.asarray(masc, np.float32) * rampa * (np.asarray(out.getchannel('A'), np.float32) / 255)).astype(np.uint8)
mao = out.copy(); mao.putalpha(Image.fromarray(am, 'L')); mao = mao.crop(box)
alt = 426; rec = rec.resize((round(rec.width * alt / rec.height), alt), Image.LANCZOS)
D = os.path.join(PAG, 'inicio', 'r35'); os.makedirs(D, exist_ok=True)
rec.save(os.path.join(D, 'cm35-aponta.webp'), 'WEBP', quality=90, method=6)
mao = mao.resize(rec.size, Image.LANCZOS); mao.save(os.path.join(D, 'cm35-mao.webp'), 'WEBP', quality=92, method=6)
mao.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f', 'mao.png'))
print('mão', os.path.getsize(os.path.join(D, 'cm35-mao.webp')))
print(rec.size, os.path.getsize(os.path.join(D, 'cm35-aponta.webp')))
# prova: em cima do creme do cartão e de um fundo escuro
for nome, c in (('creme', '#F7F4EC'), ('escuro', '#2B2722')):
    f = Image.new('RGB', rec.size, c); f.paste(rec, (0, 0), rec); f.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'f', f'recorte-{nome}.png'))
