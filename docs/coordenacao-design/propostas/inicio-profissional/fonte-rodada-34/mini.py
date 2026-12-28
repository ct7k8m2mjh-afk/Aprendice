#!/usr/bin/env python3
"""Rodada 34: as fotos do ingresso (f/f1-1440-*.png) viram as miniaturas da vitrine. Uso: python3 mini.py <pasta da página>"""
import os, sys
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(sys.argv[1], 'inicio', 'r34'); os.makedirs(D, exist_ok=True)
for v in ('a', 'b', 'c'):
    im = Image.open(os.path.join(AQUI, 'f', f'f1-1440-{v}.png')).convert('RGB'); im = im.resize((1160, round(im.height * 1160 / im.width)), Image.LANCZOS)
    im.save(os.path.join(D, f'texto-{v}.webp'), 'WEBP', quality=88, method=6); print(v, im.size, os.path.getsize(os.path.join(D, f'texto-{v}.webp')))
