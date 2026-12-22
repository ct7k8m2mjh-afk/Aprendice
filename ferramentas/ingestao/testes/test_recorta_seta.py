"""Testes da alternativa com a seta do gabarito (UFPR), que volta para a margem das outras (recorta.py, 22/12/2026).
   python3 -m pytest ferramentas/ingestao/testes/test_recorta_seta.py

A seta empurra a letra certa para a direita. `realinha` levava a faixa inteira e cortava as pernas do p, g, ç e q da linha de
cima. Aqui: a linha de cima fica ponto a ponto como estava, a certa anda inteira e o destino é a margem da própria questão."""
import sys
from pathlib import Path

import numpy as np
import pymupdf

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import provas  # noqa: E402,F401
import recorta as R  # noqa: E402

E_ = R.DPI / 72


def pagina(dx=9.0, recuo_outra=0.0, passo=10.3):
    """Linhas apertadas, como na UFPR: B desce as pernas na faixa da C (a marcada, `dx` pt para a direita)."""
    doc = pymupdf.open()
    pg = doc.new_page(width=595, height=300)
    y = 60
    for k, l in enumerate('ABCDE'):
        d = dx if l == 'C' else 0
        pg.insert_text((48 + d, y + passo * k), f'{l})', fontsize=10)
        pg.insert_text((68 + d, y + passo * k), 'sua rama nova' if l == 'D' else 'página, ação e porquê, gripe (jejum)', fontsize=10)
    if recuo_outra:   # outra questão da página, com recuo diferente
        pg.insert_text((48 + recuo_outra, 200), 'A)', fontsize=10)
        pg.insert_text((68 + recuo_outra, 200), 'outra questão', fontsize=10)
    return doc, y


def tinta(doc, seg, marcas=None):
    return np.asarray(R.render(doc, [(0, seg)], marcas).convert('L')).astype(int)


def test_pernas_da_linha_de_cima_e_letra_inteira():
    seg = pymupdf.Rect(40, 46, 300, 112)
    torto, y = pagina(9.0)
    certo, _ = pagina(0.0)
    yb = y + 10.3 * 2
    # faixa da linha como no caderno da UFPR (Arial 10: a caixa do texto tem 10 pt, quase o passo entre as linhas)
    marcas = {0: [(yb - 7.9, yb + 2.1, 57.0, 77.0, 48.0, 68.0)]}
    dep = tinta(torto, seg, marcas)
    ref = tinta(certo, seg)
    l = min(dep.shape[1], ref.shape[1])
    # as quatro alternativas que não têm a seta, e as pernas delas, não mudam; a certa cai no lugar (1 px de arredondamento; onde
    # a perna de cima encosta no acento de baixo, a divisa pode variar um ou outro ponto)
    escuro = lambda a: a[:, :l] < 128
    a, b = escuro(dep), escuro(ref)
    perto = lambda m: m | np.roll(m, 1, 1) | np.roll(m, -1, 1)
    assert (a & ~perto(b)).sum() <= 5 and (b & ~perto(a)).sum() <= 5


def test_destino_e_a_margem_da_propria_questao():
    """Outra questão da página, mais recuada, não serve de referência (UFPR 2020 q14: 8 px fora do prumo)."""
    doc, y = pagina(0.0, recuo_outra=5.0, passo=14)
    pg = doc[0]
    pg.add_redact_annot(pymupdf.Rect(40, y + 21, 300, y + 29), fill=False)
    pg.apply_redactions()
    pg.insert_text((48, y + 28), '>C) página, ação', fontsize=10)
    m = R.marcas_de_resposta(doc, '>')
    assert len(m[0]) == 1 and abs(m[0][0][4] - 48) < 1 and abs(m[0][0][5] - 68) < 1.5
