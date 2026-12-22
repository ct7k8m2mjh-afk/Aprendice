"""Testes da limpeza da cor do gabarito no recorte (recorta.py): só a faixa da alternativa certa pode mudar.
   python3 -m pytest ferramentas/ingestao/testes/test_recorta_cores.py   (ou python3 ferramentas/ingestao/testes/test_recorta_cores.py)

O caso da PUCPR 2025/2 q25 (22/12/2026: a limpeza rasgou o esquema do biometano) roda com o print do repositório; se o
caderno oficial estiver em fabrica_saida/ingestao/pucpr-2025-2/caderno-gabarito.pdf (ou no caminho dado em
CADERNO_PUCPR_2025_2), roda também com ele."""
import os
import sys
from io import BytesIO
from pathlib import Path

import numpy as np
import pymupdf
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import recorta as R  # noqa: E402

CIANO, AMARELO, AZUL, VERMELHO = 0x00ffff, 0xffff00, 0x0000ff, 0xff0000
Q25 = R.SAIDA / 'pucpr-2025-2' / 'q' / '025.webp'
CADERNO_Q25 = Path(os.environ.get('CADERNO_PUCPR_2025_2') or R.ENTRADA / 'pucpr-2025-2' / 'caderno-gabarito.pdf')
E_ = R.DPI / 72


def cor(im):
    a = np.asarray(im.convert('RGB')).astype(int)
    return a.max(2) - a.min(2)


def para(f, *a, **k):
    try:
        f(*a, **k)
    except R.CorForaDaFaixa:
        return True
    return False


def caderno(certa='C', marca=CIANO, figura=True):
    """Página com enunciado, esquema colorido (imagem e um desenho na mesma cor do destaque) e alternativas de A a E."""
    doc = pymupdf.open()
    pg = doc.new_page(width=400, height=500)
    rgb = tuple((marca >> k & 255) / 255 for k in (16, 8, 0))
    pg.insert_text((20, 40), '25. Observe o esquema e assinale a alternativa correta.', fontsize=11)
    if figura:
        fig = Image.new('RGB', (200, 100), (240, 200, 120))
        fig.paste((0, 200, 230), (20, 20, 180, 60))
        b = BytesIO()
        fig.save(b, 'PNG')
        pg.insert_image(pymupdf.Rect(60, 60, 260, 160), stream=b.getvalue())
        pg.draw_rect(pymupdf.Rect(50, 110, 270, 124), color=None, fill=rgb, overlay=False)   # cruza a imagem
        pg.draw_rect(pymupdf.Rect(300, 80, 340, 120), color=None, fill=rgb)                  # figura em desenho
    for k, l in enumerate('ABCDE'):
        y = 200 + 14 * k
        if l == certa:
            pg.draw_rect(pymupdf.Rect(30, y - 10, 200, y + 3), color=None, fill=rgb)
        pg.insert_text((32, y), f'{l}) alternativa de teste {k}', fontsize=11)
    return pymupdf.open('pdf', doc.tobytes()), [(0, pymupdf.Rect(10, 25, 390, 290))]


def recorte(doc, segs, letra, cores, n=5):
    col = R.trechos_coloridos(doc, cores)
    return R.render(doc, segs), R.render(doc, segs, None, col, None, R.faixas_da_cor(doc, segs, letra, col, n)), col


def test_so_a_alternativa_certa_muda():
    for marca in (CIANO, AMARELO):
        doc, segs = caderno(marca=marca)
        cru, limpo, _ = recorte(doc, segs, 'C', (marca,))
        assert cru.size == limpo.size
        a, b = np.asarray(cru).astype(int), np.asarray(limpo).astype(int)
        ys = np.nonzero((a != b).any(2).any(1))[0]
        # nada muda na figura nem nas outras alternativas (apara() tira a mesma margem dos dois)
        assert len(ys) and ys[-1] - ys[0] < 16 * E_
        alt = b[ys[0]:ys[-1] + 1]
        assert (alt.max(2) - alt.min(2)).max() <= 2, 'sobrou cor na alternativa certa'
        # tinta por cima do marca-texto: escura nos três canais
        assert ((a[ys[0]:ys[-1] + 1].max(2) < 60) & (alt.mean(2) >= 61)).sum() == 0, 'sumiu tinta'
        assert (cor(limpo) > 40).sum() > 1000, 'a figura perdeu a cor'


def test_traco_da_fracao_fica_no_tom_das_outras():
    doc = pymupdf.open()
    pg = doc.new_page(width=500, height=200)
    pg.insert_text((20, 30), '22. Assinale o valor de d.', fontsize=11)
    for k, l in enumerate('abcde'):
        x, c = 20 + 90 * k, (0, 0, 1) if l == 'e' else (0, 0, 0)
        pg.insert_text((x, 90), f'{l})', fontsize=11, color=c)
        pg.insert_text((x + 18, 82), str(191 + k), fontsize=10, color=c)
        pg.insert_text((x + 20, 98), '32', fontsize=10, color=c)
        pg.draw_line((x + 16, 87), (x + 38, 87), color=c, width=0.4)
    doc = pymupdf.open('pdf', doc.tobytes())
    segs = [(0, pymupdf.Rect(10, 15, 490, 130))]
    _, limpo, _ = recorte(doc, segs, 'E', (0x3553a4, AZUL))
    assert cor(limpo).max() <= 2
    g = np.asarray(limpo.convert('L')).astype(int)
    tons = []
    for y in range(g.shape[0]):   # traços: 40 pontos ou mais seguidos de tinta
        k = 0
        for x in range(g.shape[1] + 1):
            if x < g.shape[1] and g[y, x] < 200:
                k += 1
                continue
            if k >= 40:
                tons.append((y, int(np.median(g[y, x - k:x]))))
            k = 0
    y0 = max(set(y for y, _ in tons), key=[y for y, _ in tons].count)
    barras = [t for y, t in tons if y == y0]
    assert len(barras) == 5 and max(barras) - min(barras) <= 1, barras


def test_q25_da_pucpr_2025_2_com_o_print():
    """Um retângulo de outra página caiu em cima do esquema (linhas 540 a 578 do print): ele tem de ser pulado, e o
    destaque da alternativa E, limpo."""
    im = Image.open(Q25).convert('RGB')
    assert im.size == (1000, 1206)
    orig = np.asarray(im).astype(int)
    fig = pymupdf.Rect(119, 246, 881, 934)
    errado = pymupdf.Rect(110, 540, 890, 578)
    marca = pymupdf.Rect(80, 1163, 990, 1202)
    a = orig.copy()
    a[1165:1200, 82:988, 0] = 0   # fundo ciano por baixo da tinta
    pintado = Image.fromarray(a.astype('uint8'))
    trechos = [(errado, errado, (0, 255, 255)), (marca, marca, (0, 255, 255))]
    faixa = [pymupdf.Rect(0, 1160, 1000, 1206)]
    d = np.asarray(R.neutraliza(pintado, pymupdf.Rect(0, 0, 1000, 1206), trechos, 1, faixa, [fig])).astype(int)
    assert (d[:1160] == orig[:1160]).all(), 'mudou ponto fora da alternativa E'
    assert (d[1160:].max(2) - d[1160:].min(2)).max() <= 2, 'sobrou cor na alternativa E'
    assert ((orig[1160:].mean(2) < 60) & (d[1160:].mean(2) > 70)).sum() == 0, 'sumiu tinta da alternativa E'
    # mesmo que a faixa venha errada (página toda), a figura não muda
    d = np.asarray(R.neutraliza(pintado, pymupdf.Rect(0, 0, 1000, 1206), trechos, 1, [pymupdf.Rect(0, 0, 1000, 1206)], [fig]))
    assert (d[246:934, 119:881] == orig[246:934, 119:881]).all()


def test_q25_da_pucpr_2025_2_com_o_caderno():
    if not CADERNO_Q25.exists():
        print('  (sem o caderno oficial: caso do PDF pulado)')
        return
    cfg = R.PROVAS['pucpr-2025-2']
    doc = pymupdf.open(CADERNO_Q25)
    cad = cfg['cadernos'][0]
    ev = R.eventos_do_pdf(doc, dict(cfg, _arquivo=cad['arquivo']), cad.get('paginas'))
    i = next(k for k, e in enumerate(ev) if e['tipo'] == 'q' and e['n'] == 25)
    segs = R.segmentos(doc, cfg, ev, i, cad.get('paginas'))
    larg, R.LARG_MAX = R.LARG_MAX, 10 ** 6   # sem redimensionar, para comparar ponto a ponto
    try:
        cru, limpo, _ = recorte(doc, segs, 'E', cfg['neutralizar_cores'])
    finally:
        R.LARG_MAX = larg
    # o marca-texto passa do pé da última linha: sem ele o print termina um pouco antes
    h = min(cru.height, limpo.height)
    a, b = np.asarray(cru).astype(int)[:h], np.asarray(limpo).astype(int)[:h]
    ys = np.nonzero((a != b).any(2).any(1))[0]
    y_e = round((R.rotulos(doc, segs)['E'][2] - segs[0][1].y0) * E_)   # letra E no print
    assert len(ys) and ys[0] > y_e - 12, 'mudou ponto acima da alternativa E'
    assert cor(limpo.crop((0, y_e - 12, limpo.width, limpo.height))).max() <= 2, 'sobrou cor na alternativa E'


def test_trava_acusa_ponto_fora_da_faixa():
    antes = np.full((40, 40, 3), 200)
    depois = antes.copy()
    pode = np.zeros((40, 40), bool)
    pode[20:] = True
    depois[25, 5] = 0
    assert not para(R.confere_faixa, antes, depois, pode)
    depois[3, 7] = 199
    assert para(R.confere_faixa, antes, depois, pode)


def test_destaque_em_outra_letra_ou_sobre_imagem_para_com_aviso():
    doc, segs = caderno(certa='C')
    col = R.trechos_coloridos(doc, (CIANO,))
    assert R.faixas_da_cor(doc, segs, 'C', col)
    assert para(R.faixas_da_cor, doc, segs, 'B', col), 'gabarito diferente do destaque passou sem aviso'
    pg = doc[0]
    b = BytesIO()
    Image.new('RGB', (40, 10), (90, 90, 90)).save(b, 'PNG')
    pg.insert_image(pymupdf.Rect(150, 219, 190, 230), stream=b.getvalue())
    doc = pymupdf.open('pdf', doc.tobytes())
    assert para(R.faixas_da_cor, doc, segs, 'C', R.trechos_coloridos(doc, (CIANO,)))


def test_anulada_sem_letra_limpa_o_que_estiver_destacado():
    doc, segs = caderno(certa='D')
    _, limpo, _ = recorte(doc, segs, None, (CIANO,))
    h = limpo.height
    assert cor(limpo.crop((0, h - 180, limpo.width, h))).max() <= 2


def test_ultima_linha_cortada_rente_nao_deixa_cor():
    """Unicentro 2026 q23: a questão termina rente à alternativa certa, e a última linha do recorte ficava vermelha."""
    doc, _ = caderno(certa='E', figura=False)
    for pe in (256.0, 257.3, 258.55):
        _, limpo, _ = recorte(doc, [(0, pymupdf.Rect(10, 25, 390, pe))], 'E', (CIANO,))
        assert cor(limpo).max() <= 2


def test_letra_vermelha_vira_o_tom_das_outras():
    doc = pymupdf.open()
    pg = doc.new_page(width=400, height=200)
    pg.insert_text((20, 30), '29) Qual a massa?', fontsize=11)
    for k, l in enumerate('ABCD'):
        pg.insert_text((32, 60 + 16 * k), f'{l}. massa', fontsize=11, color=(1, 0, 0) if l == 'B' else (0, 0, 0))
    doc = pymupdf.open('pdf', doc.tobytes())
    segs = [(0, pymupdf.Rect(10, 15, 390, 130))]
    _, limpo, _ = recorte(doc, segs, 'B', (VERMELHO,), 4)
    a = np.asarray(limpo.convert('L')).astype(int)
    assert cor(limpo).max() <= 2
    # mesma palavra, mesma tinta (a menos da posição do ponto): a soma da B fica perto da das outras
    r = (a < 128).any(1)
    ls, i = [], 0
    while i < len(r):
        if r[i]:
            j = i
            while j < len(r) and r[j]:
                j += 1
            ls.append((i, j))
            i = j
        i += 1
    tinta = [int((255 - a[i:j, 80:]).sum()) for i, j in ls[-4:]]
    assert abs(tinta[1] - np.mean([tinta[0], tinta[2], tinta[3]])) < 0.03 * tinta[0], tinta


def test_avisa_a_certa_em_tom_diferente():
    """PUCPR 2026/1 q48–q50 e q52: por baixo do marca-texto, a certa é preta e as outras são cinza ou azul-escuras."""
    def folha(tons, certa='D'):
        doc = pymupdf.open()
        pg = doc.new_page(width=400, height=200)
        pg.insert_text((20, 30), '49. A partir do gráfico, conclui-se que', fontsize=11)
        for k, l in enumerate('ABCDE'):
            y = 60 + 16 * k
            if l == certa:
                pg.draw_rect(pymupdf.Rect(30, y - 10, 200, y + 3), color=None, fill=(0, 1, 1))
            pg.insert_text((32, y), f'{l}) alternativa', fontsize=11, color=tuple(v / 255 for v in tons.get(l, (0x1f, 0x21, 0x23))))
        doc = pymupdf.open('pdf', doc.tobytes())
        segs = [(0, pymupdf.Rect(10, 15, 390, 150))]
        col = R.trechos_coloridos(doc, (CIANO,))
        return R.confere_tom(doc, segs, certa, col, R.faixas_da_cor(doc, segs, certa, col), (CIANO,))
    assert folha({'D': (0, 0, 0)}), 'a certa preta entre cinzas passou sem aviso'
    assert not folha({}), 'avisou sem diferença de tom'
    assert not folha({'A': (0, 0, 0)}), 'avisou da errada'


def test_avisa_destaque_de_anulada_que_ficou():
    """PUCPR 2024/2 q6 e 2026/1 q14, q26 e q45: o destaque cruza o carimbo "QUESTÃO ANULADA" (imagem) e não há letra."""
    def anulada(carimbo):
        doc, segs = caderno(figura=False)
        if carimbo:
            b = BytesIO()
            Image.new('RGB', (60, 20), (250, 120, 120)).save(b, 'PNG')
            doc[0].insert_image(pymupdf.Rect(120, 215, 260, 240), stream=b.getvalue())
            doc = pymupdf.open('pdf', doc.tobytes())
        col = R.trechos_coloridos(doc, (CIANO,))
        return R.confere_tom(doc, segs, 'X', col, R.faixas_da_cor(doc, segs, 'X', col), (CIANO,))
    assert anulada(True), 'destaque por cima do carimbo passou sem aviso'
    assert not anulada(False), 'avisou de destaque que a limpeza tira'


def test_recorte_que_para_nao_mexe_nos_prints():
    """Gabarito trocado: o recorte para com aviso, e a pasta q/ (com prints corrigidos à mão) e o prova.json ficam iguais."""
    import json
    import tempfile
    doc = pymupdf.open()
    doc.new_page(width=595, height=842)
    pg = doc.new_page(width=595, height=842)
    for n, certa in ((1, 'B'), (2, 'D')):
        y0 = 100 + 200 * (n - 1)
        pg.insert_text((30, y0), f'{n}. Assinale a alternativa correta sobre o assunto da questão.', fontsize=11)
        for k, l in enumerate('ABCDE'):
            y = y0 + 30 + 16 * k
            if l == certa:
                pg.draw_rect(pymupdf.Rect(48, y - 10, 220, y + 3), color=None, fill=(0, 1, 1))
            pg.insert_text((50, y), f'{l}) alternativa {k} de teste', fontsize=11)
    velho = R.ENTRADA, R.SAIDA
    with tempfile.TemporaryDirectory() as tmp:
        try:
            R.ENTRADA, R.SAIDA = Path(tmp) / 'entrada', Path(tmp) / 'saida'
            (R.ENTRADA / 'teste-cor').mkdir(parents=True)
            q = R.SAIDA / 'teste-cor' / 'q'
            q.mkdir(parents=True)
            doc.save(R.ENTRADA / 'teste-cor' / 'caderno-gabarito.pdf')
            (R.ENTRADA / 'teste-cor' / 'manifesto.json').write_text(json.dumps({'arquivos': {'caderno-gabarito': {'url': 'https://exemplo.br', 'sha256': 'x'}}}))
            for n in (1, 2, 3):
                (q / f'00{n}.webp').write_bytes(b'corrigido a mao %d' % n)
            (q.parent / 'prova.json').write_text('{"questoes": []}')

            def pasta():
                return {str(f.relative_to(q.parent)): f.read_bytes() for f in sorted(q.parent.rglob('*')) if f.is_file()}
            antes = pasta()
            cfg = dict(R.PROVAS['pucpr-2026-2'], total=2, gabarito=lambda _p: {1: 'B', 2: 'A'})   # a 2 está destacada na D
            R.PROVAS['teste-cor'] = cfg
            assert para(R.processa, 'teste-cor'), 'gabarito trocado passou'
            assert pasta() == antes, 'o recorte que parou mexeu na pasta da prova'
            # com o gabarito certo, a pasta inteira é trocada (o 003 da rodada antiga sai)
            cfg['gabarito'] = lambda _p: {1: 'B', 2: 'D'}
            p = R.processa('teste-cor')
            assert [x['n'] for x in p['questoes']] == [1, 2]
            assert sorted(f.name for f in q.iterdir()) == ['001.webp', '002.webp'] and not (q.parent / 'q.novo').exists()
            assert cor(Image.open(q / '002.webp')).max() < 12, 'sobrou o destaque'
        finally:
            R.ENTRADA, R.SAIDA = velho
            R.PROVAS.pop('teste-cor', None)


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
