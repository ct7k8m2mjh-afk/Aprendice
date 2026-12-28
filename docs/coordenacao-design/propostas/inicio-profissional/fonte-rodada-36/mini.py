#!/usr/bin/env python3
"""Rodada 36: os recortes (f/mini-*.png) viram as miniaturas dos exemplos. Uso: python3 mini.py <pasta da página>"""
import os, sys
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(sys.argv[1], 'inicio', 'r36'); os.makedirs(D, exist_ok=True)
for i in range(6):
    im = Image.open(os.path.join(AQUI, 'f', f'mini-{i}.png')).convert('RGB'); assert im.size == (2296, 364), im.size; im.save(os.path.join(D, f'ex-{i}.webp'), 'WEBP', quality=86, method=6); print(i, im.size, os.path.getsize(os.path.join(D, f'ex-{i}.webp')))
