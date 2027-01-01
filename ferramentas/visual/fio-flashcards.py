#!/usr/bin/env python3
"""O fio claro em volta dos desenhos dos flashcards (tema escuro) está inteiro? Mede todos, em tela comum.

Uso: python3 ferramentas/visual/fio-flashcards.py        (as três janelas, cerca de um minuto)
     python3 ferramentas/visual/fio-flashcards.py 0      (só 1440x900; 1 = 1366x657, 2 = 1280x720)
Sai com 1 se algum trecho reto (fila de 6 pontos ou mais) tiver falha. Por ponto da borda firme do desenho, olha se há fio até 1 ponto de
distância. Mede também a grossura nas retas e nas curvas (tinta somada na largura do fio; 1 = um ponto da tela; na curva o corte é inclinado,
por isso dá mais) e o quanto ele entra em brilho, sombra e fumaça.

Referência: como se faz um contorno externo, só o anel, de grossura constante e sem falhas, em volta de uma imagem com fundo transparente?
- W3C, Filter Effects: dilatar pega o maior valor em volta, e serve para engordar a transparência (https://www.w3.org/TR/filter-effects-1/)
- Codrops: engorda a transparência e tira a figura com feComposite "out"; sobra só o anel (https://tympanus.net/codrops/2019/01/22/svg-filter-effects-outline-text-with-femorphology/)
- MDN, feComposite: "out" guarda só o que fica fora da outra imagem; por isso as duas têm de ser a mesma mancha (https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feComposite)
"""
import glob, json, os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd

AQUI = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(AQUI, '..', '..', 'app', 'public', 'ilustracoes', 'flash2d'); L = 460
LINHA = [[0, 0, 0], [1, 1, 1], [0, 0, 0]]
ler = lambda f: np.array(Image.open(f).convert('RGB')).astype(np.float32)


def reto(m, tinta, soma):
    r, n = nd.label(m, structure=LINHA); g = np.bincount(r.ravel()) >= 6; g[0] = False; q = g[r]; falta = q & (tinta < .3); f, k = nd.label(falta, structure=LINHA)
    a, b = q & (soma > .3), m & ~q & (soma > .3)
    return np.array([q.sum(), falta.sum(), soma[a].sum(), a.sum(), soma[b].sum(), b.sum()]), int(np.bincount(f.ravel())[1:].max()) if k else 0


def um(j):
    b = j[:-5]; f, s, w = (ler(f'{b}-{x}.png') for x in 'fsw'); op = 1 - (w - s).mean(-1) / 255; fio = np.clip((f[..., 1] - s[..., 1]) / 255, 0, 1); r = []
    for k, i in enumerate(json.load(open(j))):
        c = (slice(k // 4 * L, (k // 4 + 1) * L), slice(k % 4 * L, (k % 4 + 1) * L)); a, t = op[c], fio[c]; T = a >= 1 / 12; dist = nd.distance_transform_edt(~(a > .85))
        v = np.roll(T, 1, 0) | np.roll(T, -1, 0); h = np.roll(T, 1, 1) | np.roll(T, -1, 1); E = ~T & (v | h) & (dist <= 2.6)
        tv = np.max([np.roll(t, d, 0) for d in (-1, 0, 1)], 0); th = np.max([np.roll(t, d, 1) for d in (-1, 0, 1)], 0)
        sv, sh = (np.stack([np.roll(t, d, x) for d in (-2, -1, 0, 1, 2)]).sum(0) for x in (0, 1)); H, V = reto(E & v & ~h, tv, sv), reto((E & h & ~v).T, th.T, sh.T); n = H[0] + V[0]
        r.append((i, int(E.sum()), int((E & (nd.maximum_filter(t, 3) < .3)).sum()), *n[:2].tolist(), max(H[1], V[1]), *n[2:].tolist(), float((t * (dist > 3.2)).sum())))
    return r


if __name__ == '__main__':
    janelas = [int(x) for x in sys.argv[1:]] or [0, 1, 2]; ruim = False
    amb = dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())
    with tempfile.TemporaryDirectory() as tmp:
        tam = os.path.join(tmp, 'tam.json'); json.dump({os.path.basename(x)[:-5]: Image.open(x).size for x in sorted(glob.glob(D + '/*.webp'))}, open(tam, 'w'))
        for j in janelas:
            p = os.path.join(tmp, str(j)); subprocess.run(['node', os.path.join(AQUI, 'fio-flashcards.cjs'), p, str(j), tam], env=amb, check=True)
            with ProcessPoolExecutor() as e: R = [x for r in e.map(um, sorted(glob.glob(p + '/*.json'))) for x in r]
            S = lambda k: sum(x[k] for x in R); falha = [x for x in R if x[4]]; ruim |= bool(falha)
            print(f"{['1440x900', '1366x657', '1280x720'][j]}: {len(R)} desenhos · contorno com fio {100 - 100 * S(2) / S(1):.2f}% · trechos retos com fio {100 - 100 * S(4) / max(S(3), 1):.2f}% · com falha em trecho reto: {len(falha)} (maior: {max(x[5] for x in R)} pontos) · grossura {S(6) / max(S(7), 1):.2f} na reta e {S(8) / max(S(9), 1):.2f} na curva · em brilho e sombra {S(10) / len(R):.0f}")
            if falha: print('   ', ', '.join(f'{x[0]} ({x[4]})' for x in sorted(falha, key=lambda x: -x[4])[:12]))
    sys.exit(1 if ruim else 0)
