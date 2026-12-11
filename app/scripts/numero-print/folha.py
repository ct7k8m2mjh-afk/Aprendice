"""Folhas de conferência: topo de cada print com o que será escondido em vermelho (corte: faixa de cima; tampa: caixa).
Uso: python3 folha.py <app> <np.json> <pasta_saida> [max_por_prova] [filtro_tipo]"""
import sys, os, json, random
from PIL import Image, ImageDraw

APP, NP, OUT = sys.argv[1:4]
MAXP = int(sys.argv[4]) if len(sys.argv) > 4 else 1
FILTRO = sys.argv[5] if len(sys.argv) > 5 else ''
os.makedirs(OUT, exist_ok=True)
d = json.load(open(NP))
por = {}
for p, v in sorted(d.items()):
    t = 'cab' if 'cw' in v else 'tampa'
    if FILTRO and t != FILTRO:
        continue
    por.setdefault(p.split('/')[1], []).append((p, v))
random.seed(7)
tiles = []
for prova, xs in sorted(por.items()):
    for p, v in random.sample(xs, min(MAXP, len(xs))):
        im = Image.open(os.path.join(APP, 'conteudo-fonte', p)).convert('RGB'); w, h = im.size
        top = im.crop((0, 0, w, min(h, 130))).convert('RGBA')
        ov = Image.new('RGBA', top.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
        if 'cw' in v:
            y = round(v['ch'] * h); dr.rectangle((0, 0, w, y), fill=(255, 0, 0, 70)); dr.line((0, y, w, y), fill=(255, 0, 0, 255), width=2)
        else:
            x0, y0, x1, y1 = v['m']; dr.rectangle((x0 * w, y0 * h, x1 * w, y1 * h), fill=(255, 0, 0, 110), outline=(255, 0, 0, 255))
            if 'f' in v: dr.text((x1 * w + 2, y0 * h), 'f', fill=(0, 160, 0, 255))
        t = Image.alpha_composite(top, ov).convert('RGB')
        t.thumbnail((460, 130))
        c = Image.new('RGB', (460, 148), 'white'); c.paste(t, (0, 18))
        ImageDraw.Draw(c).text((2, 2), p.split('provas/')[-1][:60], fill=(0, 0, 255))
        tiles.append(c)
for k in range(0, len(tiles), 24):
    g = tiles[k:k + 24]
    m = Image.new('RGB', (4 * 464, 6 * 152), (120, 120, 120))
    for i, t in enumerate(g):
        m.paste(t, ((i % 4) * 464, (i // 4) * 152))
    m.save(os.path.join(OUT, f'f{k // 24:02d}.png'))
print(len(tiles), 'amostras em', (len(tiles) + 23) // 24, 'folhas')
