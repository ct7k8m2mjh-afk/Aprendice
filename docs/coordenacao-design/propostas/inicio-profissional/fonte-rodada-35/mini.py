#!/usr/bin/env python3
"""Rodada 35: os recortes (f/mini-*.png) viram as miniaturas do quadro. Uso: python3 mini.py <pasta da página>"""
import os, sys
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(sys.argv[1], 'inicio', 'r35')
for v in ('antes', 'depois'):
    im = Image.open(os.path.join(AQUI, 'f', f'mini-{v}.png')).convert('RGB'); im.save(os.path.join(D, f'cont-{v}.webp'), 'WEBP', quality=88, method=6); print(v, im.size, os.path.getsize(os.path.join(D, f'cont-{v}.webp')))
