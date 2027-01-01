# Monta o desenho do cartão mat-d001 (Espaço amostral), 18/12/2026.
# Dados: Nano Banana 2 (Higgsfield). O dado da esquerda vem do job 696d3604-5f97-4b75-9e71-44674d3d8fea (faces 1, 3, 5),
# o da direita do job fec55cf3-5787-453c-bd99-63c841c253a5 (faces 1, 4, 5); os riscos de movimento vêm do primeiro job.
# Fundo tirado pelo remove_background do Higgsfield (jobs fb8e54c0-d912-4d54-b8df-dadf1b3df325 e
# a92cbfa8-e1e7-40a1-b587-864a5c30d5e6). A grade 6 x 6 é desenhada por código (mat-d001-grade.py), porque o modelo
# errou a grade nas duas tentativas (princípio 3: material de estudo não pode ter erro).
# Revisão de 18/12/2026: o dado da direita saiu espelhado da geração (faces 1, 4 e 5 em sentido anti-horário em volta
# do canto; num dado ocidental comum, destro, 1-2-3 ficam em sentido anti-horário e 1-4-5 em sentido horário). Ele é
# espelhado (FLIP_LEFT_RIGHT) antes de compor e passa a mostrar 1 em cima, 5 à esquerda e 4 à direita (1-4-5 horário).
# O da esquerda (1 em cima, 3 à esquerda, 5 à direita: 1-3-5 anti-horário) já estava certo e fica como veio.
# uso: python3 mat-d001-compoe.py gerado1.png recorte1.png gerado2.png recorte2.png grade.png saida.png [final.png final.webp]
# (com final.png/final.webp: recorta no conteúdo com margem de 2%, reduz a 1400 px de largura e grava o WebP q88)
import sys, numpy as np
from PIL import Image
from scipy import ndimage

def limpo(gerado, recorte):
    o = np.asarray(Image.open(gerado).convert('RGB')).astype(float)
    a = np.asarray(Image.open(recorte).convert('RGBA').resize((o.shape[1], o.shape[0])))[..., 3].astype(float)
    borda = np.concatenate([o[:6].reshape(-1, 3), o[-6:].reshape(-1, 3), o[:, :6].reshape(-1, 3), o[:, -6:].reshape(-1, 3)])
    bg = np.median(borda, 0)
    dist = np.sqrt(((o - bg) ** 2).sum(-1))
    transp = a < 8
    resto = (a > 0) & (dist < 40)
    lab, _ = ndimage.label(resto | transp)
    a[resto & np.isin(lab, np.unique(lab[transp]))] = 0
    a[a < 8] = 0; a[a >= 245] = 255
    al = a / 255.0; F = o.copy(); m = (al > 0) & (al < 1)
    F[m] = (o[m] - (1 - al[m, None]) * bg) / al[m, None]
    F = np.clip(F, 0, 255); F[al == 0] = 0
    return np.dstack([F, a]).astype(np.uint8)

def pedacos(rgba, caixas):
    # junta os componentes do alfa cujo centro cai dentro de uma das caixas (x0, y0, x1, y1)
    a = rgba[..., 3] > 0
    lab, n = ndimage.label(a, structure=np.ones((3, 3)))
    cm = ndimage.center_of_mass(a, lab, range(1, n + 1))
    keep = np.zeros_like(a)
    for i, (cy, cx) in enumerate(cm):
        if any(x0 <= cx <= x1 and y0 <= cy <= y1 for x0, y0, x1, y1 in caixas):
            keep |= lab == i + 1
    out = rgba.copy(); out[~keep] = 0
    ys, xs = np.nonzero(keep)
    return Image.fromarray(out[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA'), (xs.min(), ys.min())

g1, c1, g2, c2, grade, saida = sys.argv[1:7]
r1 = limpo(g1, c1); r2 = limpo(g2, c2)
dadoA, posA = pedacos(r1, [(226, 512, 848, 1095), (100, 600, 240, 860)])        # dado da esquerda + riscos à esquerda
riscosD, posR = pedacos(r1, [(1390, 490, 1520, 730)])                          # riscos à direita do outro dado
dadoB, _ = pedacos(r2, [(219, 199, 706, 685)])                                 # dado de cima do segundo job
dadoB = dadoB.transpose(Image.FLIP_LEFT_RIGHT)                                 # desfaz o espelhamento (1-4-5 horário)
corpoA = 1095 - 512
esc = corpoA / dadoB.height * 0.97
dadoB = dadoB.resize((round(dadoB.width * esc), round(dadoB.height * esc)), Image.LANCZOS)
gr = Image.open(grade).convert('RGBA')
H = gr.height
# grupo dos dados: A, B e os riscos à direita, alinhados pelo meio
gapAB = 70
wG = dadoA.width + gapAB + dadoB.width + 30 + riscosD.width
hG = max(dadoA.height, dadoB.height, riscosD.height) + 60
grupo = Image.new('RGBA', (wG, hG), (0, 0, 0, 0))
grupo.alpha_composite(dadoA, (0, (hG - dadoA.height) // 2 + 30))
xb = dadoA.width + gapAB
grupo.alpha_composite(dadoB, (xb, (hG - dadoB.height) // 2 - 30))
grupo.alpha_composite(riscosD, (xb + dadoB.width + 30, (hG - riscosD.height) // 2 - 30))
alvo = round(H * 0.64)
eg = alvo / grupo.height
grupo = grupo.resize((round(grupo.width * eg), alvo), Image.LANCZOS)
gap = round(H * 0.12)
W = grupo.width + gap + gr.width
tela = Image.new('RGBA', (W, H), (0, 0, 0, 0))
tela.alpha_composite(grupo, (0, (H - grupo.height) // 2))
tela.alpha_composite(gr, (grupo.width + gap, 0))
tela.save(saida)
print('ok', tela.size)
if len(sys.argv) > 8:
    A = np.asarray(tela)[..., 3]; ys, xs = np.nonzero(A)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    mg = int(round(0.02 * max(x1 - x0, y1 - y0)))
    out = Image.new('RGBA', (x1 - x0 + 2 * mg, y1 - y0 + 2 * mg), (0, 0, 0, 0)); out.paste(tela.crop((x0, y0, x1, y1)), (mg, mg))
    if out.width > 1400: out = out.resize((1400, round(out.height * 1400 / out.width)), Image.LANCZOS)
    out.save(sys.argv[7]); out.save(sys.argv[8], 'WEBP', quality=88, method=6)
    print('final', out.size)
