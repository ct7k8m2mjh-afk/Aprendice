#!/usr/bin/env python3
"""Figura "α-glicose e β-glicose (projeção de Haworth)" refeita com espaço entre os grupos (decisão d07, dono 02/12/2026).

O dono: "OH, H estão muito próximos". Na figura original (app-atual/bio/img/B02.json, que não se altera) o H de baixo
do carbono 5 quase encosta no OH de cima do carbono 3, o O do anel encosta nas linhas e os números dos carbonos ficam
em cima dos traços. Aqui o anel é redesenhado com as mesmas cores, fontes, traços e estilo do original, só com as
posições abertas: anel mais alto (a aresta de trás sobe), C5 e O afastados de C3, linhas que param antes do O e
números dos carbonos fora dos traços. A química não muda (mesmos grupos em cima e embaixo de cada carbono).

Grava app/conteudo-fonte/figuras-redesenhadas/bio/B02.json; o converte.py usa essa versão no lugar da original,
casada pelo título ("orig" = começo do sha256 da original: se o protótipo mudar a figura, o converte.py para).

Uso (de dentro de app/): python3 scripts/figura_glicose.py
"""
import base64, hashlib, json, math, os

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(AQUI)
RAIZ = os.path.dirname(APP)
TITULO = 'α-glicose e β-glicose (projeção de Haworth)'
SAIDA = os.path.join(APP, 'conteudo-fonte', 'figuras-redesenhadas', 'bio', 'B02.json')

VERM = '#F0566E'
# vértices do anel (molécula da esquerda; a da direita é a mesma deslocada 350 px)
C4, C5, O, C1, C2, C3 = (66, 196), (170, 128), (240, 128), (316, 196), (262, 242), (126, 242)
FOLGA_O = 14     # as linhas do anel param antes da letra O
HASTE = 44       # comprimento dos traços dos grupos (cima/baixo)
HASTE_CURTA = 22 # H de baixo do C5 e H de cima de C2/C3 (dentro do anel)
DIST_TXT = 13    # do fim do traço ao meio da letra


def linha(a, b, larg):
    return (f'<line x1="{a[0]:g}" y1="{a[1]:g}" x2="{b[0]:g}" y2="{b[1]:g}" stroke="currentColor" '
            f'stroke-width="{larg}" stroke-linecap="round"/>')


def texto(x, y, s, tam=17, cor='currentColor', extra=''):
    attr = 'class="s"' if cor == 's' else f'fill="{cor}"'
    return f'<text x="{x:g}" y="{y:g}" font-size="{tam}" text-anchor="middle" {attr}{extra} dominant-baseline="middle">{s}</text>'


def ate_o(p, o):
    """ponto da linha p→o que fica FOLGA_O antes do centro do O."""
    dx, dy = o[0] - p[0], o[1] - p[1]
    L = math.hypot(dx, dy)
    return (round(o[0] - FOLGA_O * dx / L, 1), round(o[1] - FOLGA_O * dy / L, 1))


def grupo(c, cima, baixo, cor_cima, cor_baixo, haste_cima=HASTE, haste_baixo=HASTE):
    x, y = c
    out = [linha(c, (x, y - haste_cima), 2.4), texto(x, y - haste_cima - DIST_TXT, cima, cor=cor_cima),
           linha(c, (x, y + haste_baixo), 2.4), texto(x, y + haste_baixo + DIST_TXT, baixo, cor=cor_baixo)]
    return out


def molecula(dx, beta):
    m = lambda p: (p[0] + dx, p[1])
    c4, c5, o, c1, c2, c3 = map(m, (C4, C5, O, C1, C2, C3))
    out = [
        # anel: aresta de trás fina, aresta da frente grossa (como no original)
        linha(ate_o(c1, o), c1, 2.6), linha(c1, c2, 7), linha(c2, c3, 7), linha(c3, c4, 7),
        linha(c4, c5, 2.6), linha(c5, ate_o(c5, o), 2.6),
        texto(o[0], o[1] - 2, 'O', tam=20, cor=VERM, extra=' font-weight="700"'),
    ]
    # C2: H em cima (curto, dentro do anel), OH embaixo
    out += grupo(c2, 'H', 'OH', 'currentColor', VERM, haste_cima=HASTE_CURTA)
    out.append(texto(c2[0] + 17, c2[1] + 19, '2', tam=14, cor='s'))
    # C3: OH em cima (curto, dentro do anel), H embaixo
    out += grupo(c3, 'OH', 'H', VERM, 'currentColor', haste_cima=HASTE_CURTA)
    out.append(texto(c3[0] - 17, c3[1] + 19, '3', tam=14, cor='s'))
    # C4: H em cima, OH embaixo
    out += grupo(c4, 'H', 'OH', 'currentColor', VERM)
    out.append(texto(c4[0] - 20, c4[1] + 1, '4', tam=14, cor='s'))
    # C5: CH2OH em cima, H embaixo (curto, dentro do anel)
    out += grupo(c5, 'CH₂OH', 'H', VERM, 'currentColor', haste_baixo=HASTE_CURTA)
    out.append(texto(c5[0] + 14, c5[1] - 20, '5', tam=14, cor='s'))
    # C1: α = OH embaixo; β = OH em cima
    out += grupo(c1, 'OH' if beta else 'H', 'H' if beta else 'OH',
                 VERM if beta else 'currentColor', 'currentColor' if beta else VERM)
    out.append(texto(c1[0] + 20, c1[1] + 1, '1', tam=14, cor='s'))
    return out


def figura_original():
    d = json.load(open(os.path.join(RAIZ, 'app-atual', 'bio', 'img', 'B02.json'), encoding='utf-8'))
    return next(x for x in d if x['t'] == TITULO)


def monta(orig_svg):
    cabeca = orig_svg[:orig_svg.index('<defs></defs>') + len('<defs></defs>')]
    corpo = molecula(0, False) + molecula(350, True) + [
        texto(190, 30, 'α-glicose', tam=21, extra=' font-weight="700"'),
        texto(540, 30, 'β-glicose', tam=21, extra=' font-weight="700"'),
        texto(190, 340, 'OH do carbono 1 para baixo', tam=16, cor='#F5B83D'),
        texto(540, 340, 'OH do carbono 1 para cima', tam=16, cor='#F5B83D'),
        texto(360, 368, 'C₆H₁₂O₆ — projeção de Haworth (D-glicose em anel)', tam=15, cor='s'),
    ]
    return cabeca + '\n'.join(corpo) + '</svg>'


def main():
    f = figura_original()
    orig = base64.b64decode(f['u'].split('base64,', 1)[1]).decode('utf-8')
    svg = monta(orig)
    item = {'t': TITULO, 'orig': hashlib.sha256(f['u'].encode('utf-8')).hexdigest()[:16],
            'u': 'data:image/svg+xml;base64,' + base64.b64encode(svg.encode('utf-8')).decode()}
    os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
    with open(SAIDA, 'w', encoding='utf-8') as fh:
        json.dump([item], fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print('gravado', os.path.relpath(SAIDA, APP))
    return svg


if __name__ == '__main__':
    s = main()
    import sys
    if '--svg' in sys.argv:
        open(sys.argv[sys.argv.index('--svg') + 1], 'w', encoding='utf-8').write(s)
