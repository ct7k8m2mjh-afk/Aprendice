#!/usr/bin/env python3
"""Rodada 37: os recortes (f/mini-*.png) viram as miniaturas do quadro. Uso: python3 mini.py <pasta da página>"""
import os, sys
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(sys.argv[1], 'inicio', 'r37')
for v in ('antes', 'depois'):
    im = Image.open(os.path.join(AQUI, 'f', f'mini-{v}.png')).convert('RGB')
    im = im.resize((1770, round(im.height * 1770 / im.width)), Image.LANCZOS)
    im.save(os.path.join(D, f'plano-{v}.webp'), 'WEBP', quality=88, method=6); print(v, im.size, os.path.getsize(os.path.join(D, f'plano-{v}.webp')))
