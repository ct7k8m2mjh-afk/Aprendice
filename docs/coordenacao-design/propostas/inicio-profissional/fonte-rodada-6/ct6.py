import json, sys, re
from PIL import Image
W, tema = sys.argv[1], sys.argv[2]
d = '/tmp/claude-0/s/103782816177/scratchpad/aaron/inicio6/'
def lum(c):
    f = lambda v: (v/255/12.92) if v/255 <= 0.03928 else ((v/255+0.055)/1.055)**2.4
    return 0.2126*f(c[0]) + 0.7152*f(c[1]) + 0.0722*f(c[2])
def cr(a, b):
    la, lb = lum(a), lum(b); return (max(la, lb)+0.05)/(min(la, lb)+0.05)
def cor(s):
    m = re.findall(r'[\d.]+', s)
    if s.startswith('color(srgb'): v = [float(x)*255 for x in m[:3]]; a = float(m[3]) if len(m) > 3 else 1
    else: v = [float(x) for x in m[:3]]; a = float(m[3]) if len(m) > 3 else 1
    return v, a
ruins = 0; tot = 0
for est in json.load(open(f'{d}r/ct-{W}-{tema}.json')):
    im = Image.open(d + est['img']).convert('RGB'); iw, ih = im.size
    for it in est['itens']:
        if it['w'] < 2 or it['h'] < 2 or it['off']: continue
        fg, a = cor(it['cor']); a *= it['op']
        pior = 99
        for fx in (0.08, 0.3, 0.5, 0.7, 0.92):
            for fy in (0.25, 0.5, 0.75):
                x = int(it['x'] + it['w']*fx); y = int(it['y'] + it['h']*fy)
                if not (0 <= x < iw and 0 <= y < ih): continue
                bg = im.getpixel((x, y)); mix = [fg[i]*a + bg[i]*(1-a) for i in range(3)]
                pior = min(pior, cr(mix, bg))
        if pior == 99: continue
        tot += 1
        grande = it['fs'] >= 24 or (it['fs'] >= 18.66 and it['fw'] >= 700)
        if pior < (3 if grande else 4.5):
            ruins += 1; print(f"  {est['op']}{'' if est['k'] is None else est['k']} {pior:.2f} {'G' if grande else 'p'} {it['fs']:.0f}px [{it['t']}] .{it['c']}")
print(f'{W} {tema}: {tot} textos, {ruins} abaixo do mínimo')
