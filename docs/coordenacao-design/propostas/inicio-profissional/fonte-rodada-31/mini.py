#!/usr/bin/env python3
"""Rodada 31: converte os recortes (f/cont-*.png, f/ins-*.png) nas miniaturas da vitrine. Uso: python3 mini.py <pasta da página>"""
import os, sys
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(sys.argv[1], 'inicio', 'r31'); os.makedirs(D, exist_ok=True)
for n in ('cont', 'ins'):
    for v in 'abc':
        im = Image.open(os.path.join(AQUI, 'f', f'{n}-{v}.png')).convert('RGB'); im.save(os.path.join(D, f'{n}-{v}.webp'), 'WEBP', quality=86, method=6)
        print(n, v, im.size, os.path.getsize(os.path.join(D, f'{n}-{v}.webp')))
