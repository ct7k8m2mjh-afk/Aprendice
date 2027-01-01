"""Testes da margem comum dos pedaços e das molduras tiradas do print (recorta.py, Unitins; 6ª rodada do Ateliê, 22/12/2026).
   python3 -m pytest ferramentas/ingestao/testes/test_recorta_margem.py   (ou python3 ferramentas/ingestao/testes/test_recorta_margem.py)

Cada pedaço era alinhado pela própria tinta: a alternativa que caía sozinha no alto da outra coluna saía do prumo, e em três
questões era a certa. Aqui: as letras de A a E ficam na mesma margem, e só a moldura da coluna é apagada, nunca figura."""
import re
import sys
import tempfile
from pathlib import Path

import numpy as np
import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import provas  # noqa: E402,F401
import recorta as R  # noqa: E402

E_ = R.DPI / 72
COLUNAS = (pymupdf.Rect(20, 30, 288, 560), pymupdf.Rect(306, 30, 574, 560))


def pagina(desenha=None):
    """Página de duas colunas com moldura; a questão começa na 1ª coluna e a alternativa E cai sozinha no alto da 2ª."""
    doc = pymupdf.open()
    pg = doc.new_page(width=595, height=600)
    for c in COLUNAS:
        pg.draw_rect(c, color=(0, 0, 0), width=1)
    if desenha:
        desenha(pg)
    x = COLUNAS[0].x0 + 8
    pg.insert_text((x, 440), 'Assinale a alternativa correta.', fontsize=11)
    for k, l in enumerate('ABCD'):
        pg.insert_text((x + 18, 462 + 16 * k), f'{l}) alternativa de teste {k}', fontsize=11)
    pg.insert_text((COLUNAS[1].x0 + 26, 60), 'E) alternativa de teste 4', fontsize=11)
    f = Path(tempfile.mkdtemp()) / 'caderno.pdf'
    doc.save(f)
    # o recorte real entra na moldura: 3 pt para dentro de cada lado
    segs = [(0, pymupdf.Rect(c.x0 + 3, y0, c.x1 - 3, y1)) for c, y0, y1 in ((COLUNAS[0], 425, 520), (COLUNAS[1], 45, 70))]
    return f, segs


def tinta_x(im, y0, y1):
    a = np.asarray(im.convert('L'))[y0:y1] < 150
    return int(np.nonzero(a.any(0))[0][0])


def test_letras_na_mesma_margem():
    f, segs = pagina()
    pdf = R.sem_molduras(f)
    cru = pymupdf.open(f)
    lugares = {}
    im = R.render(pdf, segs, lugares=lugares)
    assert R.fora_do_prumo(cru, segs, lugares, im.width) == 0
    # na tinta: a 1ª letra da E (último pedaço) começa onde começa a da D
    h = im.height
    assert abs(tinta_x(im, h - 25, h) - tinta_x(im, h - 25 - 14 - 32, h - 25 - 14 - 6)) <= 3
    # sem a margem da moldura (como saía antes), a conferência acusa o degrau
    R._MOLDURAS.clear()
    lugares = {}
    torto = R.render(pdf, segs, lugares=lugares)
    assert torto.height == h and R.fora_do_prumo(cru, segs, lugares, torto.width) >= 30


def test_alternativas_lado_a_lado_nao_sao_degrau():
    doc = pymupdf.open()
    pg = doc.new_page(width=595, height=300)
    for k, l in enumerate('ABCDE'):
        pg.insert_text((40 + 180 * (k // 2), 60 + 16 * (k % 2)), f'{l}) {k}', fontsize=11)
    segs = [(0, pymupdf.Rect(20, 40, 575, 100))]
    R._MOLDURAS.clear()
    lugares = {}
    im = R.render(doc, segs, lugares=lugares)
    assert R.rotulos(doc, segs).keys() == set('ABCDE')
    assert R.fora_do_prumo(doc, segs, lugares, im.width) == 0


def test_pagina_larga_mede_na_escala_do_print():
    """O print com mais de LARG_MAX px sai reduzido: o desvio vale na escala dele, não na da página cheia."""
    def desvio(pt):
        doc = pymupdf.open()
        pg = doc.new_page(width=620, height=300)
        pg.draw_line((15, 50), (605, 50))   # ocupa a largura toda: cerca de 1230 px antes de reduzir
        for k, l in enumerate('ABCDE'):
            pg.insert_text((40 + (pt if l == 'E' else 0), 80 + 16 * k), f'{l}) alternativa {k}', fontsize=11)
        segs, lugares = [(0, pymupdf.Rect(10, 40, 610, 160))], {}
        R._MOLDURAS.clear()
        im = R.render(doc, segs, lugares=lugares)
        assert im.width == R.LARG_MAX < lugares['largura']
        return R.fora_do_prumo(doc, segs, lugares, im.width), lugares['largura'] / im.width
    assert desvio(5.2)[0] == 0   # 10,8 px na página, 8,8 no print: abaixo de 1%
    px, esc = desvio(15)
    assert abs(px - 15 * E_ / esc) <= 1


def test_so_a_moldura_da_coluna_sai():
    """Círculo, elipse, trapézio, paralelogramo, losango e quadro dentro da coluna são da questão."""
    figuras = {
        'círculo': lambda pg: pg.draw_circle((154, 200), 75),
        'elipse': lambda pg: pg.draw_oval(pymupdf.Rect(54, 150, 254, 240)),
        'trapézio': lambda pg: pg.draw_polyline([(80, 250), (240, 250), (210, 150), (110, 150), (80, 250)]),
        'paralelogramo': lambda pg: pg.draw_quad(pymupdf.Quad((100, 150), (250, 150), (60, 250), (210, 250))),
        'losango': lambda pg: pg.draw_quad(pymupdf.Quad((154, 120), (234, 200), (74, 200), (154, 280))),
        'quadro do gráfico': lambda pg: pg.draw_rect(pymupdf.Rect(60, 120, 250, 280)),
    }
    def n(doc, r):
        a = np.asarray(R.Image.frombytes('L', (lambda p: (p.width, p.height))(doc[0].get_pixmap(clip=r, dpi=144, colorspace='gray')),
                                         doc[0].get_pixmap(clip=r, dpi=144, colorspace='gray').samples))
        return int((a < 160).sum())
    for nome, d in figuras.items():
        f, _ = pagina(d)
        antes, depois = pymupdf.open(f), R.sem_molduras(f)
        miolo = pymupdf.Rect(30, 100, 280, 300)
        assert n(antes, miolo) > 300 and n(depois, miolo) >= 0.97 * n(antes, miolo), f'sumiu: {nome}'
        borda = pymupdf.Rect(17, 60, 23, 540)
        assert n(antes, borda) > 500 and n(depois, borda) == 0, f'a moldura da coluna ficou ({nome})'


def test_texto_para_questoes_sem_o_artigo():
    rx = R.PROVAS['unitins-2023-2']['suporte']
    for t in ('Texto para questões 39 e 40', 'Texto para as questões 47 e 48.', 'Textos para as questões 31 a 33'):
        assert any(re.search(r, t) for r in rx), t
    assert not any(re.search(r, 'O texto para questionar o leitor') for r in rx)


if __name__ == '__main__':
    falhas = 0
    for nome, f in list(globals().items()):
        if nome.startswith('test_') and callable(f):
            try:
                f()
                print('ok     ', nome)
            except AssertionError as e:
                falhas += 1
                print('FALHOU ', nome, e)
    sys.exit(1 if falhas else 0)
