# uso: chave.py bruto.png saida.webp #corcartao previa.jpg
# Tira o fundo liso (cor medida na borda da imagem): alfa pela distância de cor ao fundo (rampa suave), em toda a imagem
# (o fundo preso dentro do desenho, como dentro de uma órbita, também sai); descontamina a cor das bordas
# semitransparentes; alfa<8 -> 0, >=245 -> 255; tira pedacinhos soltos; recorta com margem de 2%; WebP q88, máx. 1400 px.
# A prévia mostra o resultado sobre a cor do cartão e sobre fundo escuro.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
src, saida, cor, previa = sys.argv[1:5]
o = np.asarray(Image.open(src).convert('RGB')).astype(float)
borda = np.concatenate([o[:8].reshape(-1,3), o[-8:].reshape(-1,3), o[:, :8].reshape(-1,3), o[:, -8:].reshape(-1,3)])
bg = np.median(borda, 0)
dist = np.sqrt(((o - bg) ** 2).sum(-1))
D0, D1 = 22.0, 70.0
a = np.clip((dist - D0) / (D1 - D0), 0, 1) * 255
a[a < 8] = 0; a[a >= 245] = 255
# pedacinhos opacos soltos de até 12 px saem (ruído do fundo); tracinho de linha tracejada fica
lab, n = ndimage.label(a > 0)
if n:
    tam = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
    mini = np.isin(lab, np.nonzero(tam <= 12)[0] + 1)
    a[mini] = 0
al = a / 255.0
F = o.copy(); m = (al > 0) & (al < 1)
F[m] = (o[m] - (1 - al[m, None]) * bg) / al[m, None]
F = np.clip(F, 0, 255); F[al == 0] = 0
im = Image.fromarray(np.dstack([F, a]).astype(np.uint8), 'RGBA')
ys, xs = np.nonzero(a)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
mg = int(round(0.02 * max(x1 - x0, y1 - y0)))
out = Image.new('RGBA', (x1 - x0 + 2 * mg, y1 - y0 + 2 * mg), (0, 0, 0, 0)); out.paste(im.crop((x0, y0, x1, y1)), (mg, mg))
if out.width > 1400: out = out.resize((1400, round(out.height * 1400 / out.width)), Image.LANCZOS)
out.save(saida, 'WEBP', quality=88, method=6)
w = Image.open(saida).convert('RGBA')
pv = Image.new('RGB', (w.width * 2 + 120, w.height + 80), (128, 128, 128))
for k, c in enumerate((cor, '#1E1E1E')):
    b = Image.new('RGBA', (w.width + 40, w.height + 40), c); b.alpha_composite(w, (20, 20)); pv.paste(b.convert('RGB'), (k * (w.width + 60), 20))
pv.save(previa, quality=88)
A = np.asarray(w)[..., 3]
print(saida, w.size, 'fundo', bg.round(), 'cobre %.0f%%' % (100 * (A > 0).mean()))
