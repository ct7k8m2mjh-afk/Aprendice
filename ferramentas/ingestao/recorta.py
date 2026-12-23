"""Recorte (sem IA): um print fiel por questão, direto do PDF oficial, + texto para acessibilidade e busca.

Uso:  python3 ferramentas/ingestao/recorta.py <prova-id> [--amostra]
Lê a configuração em ferramentas/ingestao/provas.py, os PDFs em fabrica_saida/ingestao/<prova-id>/
e grava em app/conteudo-fonte/provas/<prova-id>/ :
  prova.json       metadados, fonte, e por questão: n, área, gabarito oficial, páginas, texto
  q/<n>.webp       print da questão (texto de apoio compartilhado incluído quando houver)
Nada é redigitado: o print é a página original renderizada; o texto vem da camada de texto do PDF.

Como funciona: cada caderno é lido em ordem de leitura (página, coluna, altura). Âncoras marcam o início
de cada questão ("Questão 07", "{07}", "07 -", ...). Uma questão vai da sua âncora até o próximo evento
(outra âncora, um corte como cabeçalho de seção, ou o fim do enunciado no caderno comentado), podendo
atravessar colunas e páginas; os pedaços são empilhados num print só.
"""
import json, os, re, sys, hashlib, shutil, unicodedata
from io import BytesIO
from pathlib import Path

import pymupdf
from PIL import Image, ImageChops

sys.path.insert(0, str(Path(__file__).parent))
from provas import PROVAS  # noqa: E402
from transcreve import transcreve, fora_da_coluna  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
ENTRADA = RAIZ / 'fabrica_saida' / 'ingestao'
SAIDA = RAIZ / 'app' / 'conteudo-fonte' / 'provas'
DPI = 150
LARG_MAX = 1000  # px do print final


_OCR = {}          # id(documento) -> {página: textpage OCR}, para cadernos publicados só como imagem
os.environ.setdefault('TESSDATA_PREFIX', '/usr/share/tesseract-ocr/5/tessdata')


class _OcrPagina:
    """Resultado do OCR de uma página (blocos/linhas/spans), guardado em disco para não refazer o OCR a cada rodada."""
    def __init__(self, blocos):
        self.blocos = blocos

    def get_text(self, tipo, textpage=None):
        return {'blocks': self.blocos}


def textpage(pagina):
    """(objeto com get_text('dict'), None) para página de caderno sem camada de texto: OCR com cache em disco."""
    docs = _OCR.get(id(pagina.parent))
    if docs is None:
        return None
    if pagina.number not in docs:
        cache_dir = os.environ.get('OCR_CACHE')
        arq = None
        if cache_dir:
            chave = hashlib.sha1(f"{pagina.parent.name}:{pagina.number}:220".encode()).hexdigest()
            arq = Path(cache_dir) / f'{chave}.json'
        if arq and arq.exists():
            blocos = json.loads(arq.read_text())
        else:
            tp = pagina.get_textpage_ocr(language='por', dpi=220, full=True)
            blocos = [{'lines': [{'bbox': list(l['bbox']), 'spans': [{'text': sp['text']} for sp in l['spans']]}
                                 for l in b.get('lines', [])]} for b in pagina.get_text('dict', textpage=tp)['blocks']]
            if arq:
                arq.parent.mkdir(parents=True, exist_ok=True)
                arq.write_text(json.dumps(blocos, ensure_ascii=False))
        docs[pagina.number] = (_OcrPagina(blocos), None)
    return docs[pagina.number]


_OCR_SO_TEXTO = set()   # id(documento): âncoras e colunas pela camada de texto do PDF; só o texto da questão por OCR


_cache_linhas = {}


def linhas(pagina):
    k = (id(pagina.parent), pagina.number)
    if k in _cache_linhas and _cache_linhas[k][0] is pagina.parent:
        return _cache_linhas[k][1]
    out = _linhas(pagina)
    _cache_linhas[k] = (pagina.parent, out)
    return out


_LATEX = {'˜': '\u0303', '´': '\u0301', '`': '\u0300', 'ˆ': '\u0302'}


def acentos_latex(t):
    """Cadernos feitos em LaTeX trazem o acento solto antes da letra ("quest˜ao", "´e", "QUEST ˜AO") e a cedilha depois
    ("c¸"): junta de volta para a busca das âncoras e o texto."""
    t = re.sub(r'([˜´`ˆ])\s?([A-Za-z])', lambda m: unicodedata.normalize('NFC', m.group(2) + _LATEX[m.group(1)]), t)
    t = re.sub(r'(\S)\s(?=[ÃÕÁÉÍÓÚÂÊÔãõáéíóúâêô])', lambda m: m.group(1) if m.group(1).isupper() else m.group(0), t) if 'QUEST ' in t else t
    t = re.sub(r'([cC])¸\s?', lambda m: 'ç' if m.group(1) == 'c' else 'Ç', t)
    return t


def _linhas(pagina):
    out = []
    par = None if id(pagina.parent) in _OCR_SO_TEXTO else textpage(pagina)
    blocos = par[0].get_text('dict', textpage=par[1])['blocks'] if par else pagina.get_text('dict')['blocks']
    for b in blocos:
        for l in b.get('lines', []):
            # NFC: alguns cadernos escrevem "Ã" como "A" + til combinante
            t = unicodedata.normalize('NFC', ''.join(s['text'] for s in l['spans'])).replace('\xa0', ' ').strip()
            if t and re.search(r'[˜´`ˆ¸]', t):
                t = acentos_latex(t)
            if t:
                sp0 = next((sp for sp in l['spans'] if sp['text'].strip()), {})
                neg = bool(sp0.get('flags', 0) & 16) or bool(re.search(r'(?i)bold|black|heavy', sp0.get('font', '')))
                out.append({'bbox': l['bbox'], 't': t, 'neg': neg, 's0': unicodedata.normalize('NFC', sp0.get('text', '')).strip()})
    # "questão" e o número em linhas separadas, lado a lado (cadernos recentes da Vunesp): uma linha só
    for L in out:
        if re.fullmatch(r'(?i)quest[ãa]o', L['t']):
            for M in out:
                if re.fullmatch(r'\d{1,3}', M['t']) and abs(M['bbox'][1] - L['bbox'][1]) < 3 and 0 <= M['bbox'][0] - L['bbox'][2] < 20:
                    L['t'] = L['t'] + ' ' + M['t']
                    L['bbox'] = (L['bbox'][0], min(L['bbox'][1], M['bbox'][1]), M['bbox'][2], max(L['bbox'][3], M['bbox'][3]))
                    M['t'] = ''
                    break
    return [L for L in out if L['t']]


_cache_cols = {}


def colunas_da_pagina(pg, cfg):
    """Colunas da página. 'auto': uma coluna se muitas linhas atravessam o meio, senão duas."""
    k = (id(pg.parent), pg.number)
    if k in _cache_cols:
        return _cache_cols[k]
    c = cfg['colunas']
    if pg.number + 1 in cfg.get('uma_coluna', ()):   # página de uma questão só, em largura total
        m = cfg.get('margem', 15)
        # 'uma_coluna_fim': a coluna única acaba antes da borda (Unioeste: quadro de anotações à direita)
        c = [(m, cfg.get('uma_coluna_fim', pg.rect.width - m))]
    elif c == 'auto':
        w = pg.rect.width
        meio = w / 2
        ls = [l for l in linhas(pg) if cfg['topo'] <= l['bbox'][1] and l['bbox'][3] <= pg.rect.height - cfg['base'] and len(l['t']) > 12]
        cruzam = sum(1 for l in ls if l['bbox'][0] < meio - 25 and l['bbox'][2] > meio + 25)
        # questão começando na metade direita = página em duas colunas, com certeza
        ancora_direita = any(re.match(cfg['ancora'], l['t']) and meio - 8 <= l['bbox'][0] <= meio + 45 for l in ls + linhas(pg))
        m = cfg.get('margem', 15)
        um = ls and cruzam / len(ls) > 0.2 and not ancora_direita
        d_ = cfg.get('divisa', meio - 2)   # linha entre as colunas (calha), quando o texto da esquerda passa do meio
        c = [(m, w - m)] if um else [(m, d_), (d_, w - m)]
    elif c == 'por_ancora':
        # duas colunas só quando há âncora na metade direita (cabeçalhos centralizados em cada coluna)
        w = pg.rect.width
        m = cfg.get('margem', 15)
        dir_ = any(re.match(cfg['ancora'], l['t']) and l['bbox'][0] > w / 2 + 10 for l in linhas(pg))
        esq = any(re.match(cfg['ancora'], l['t']) and l['bbox'][2] < w / 2 - 10 for l in linhas(pg))
        c = [(m, w / 2 - 2), (w / 2 - 2, w - m)] if dir_ and esq else [(m, w - m)]
    elif c == 'faixas':
        c, ys = faixas_da_pagina(pg, cfg)
        _cache_faixas[k] = ys
    elif callable(c):
        c = c(pg.rect)
    if larga_de(pg, cfg) is not None:
        m = cfg.get('margem', 15)
        c = list(c) + [(m, pg.rect.width - m)]   # faixa de largura total no pé da página (última "coluna")
    if larga_topo_de(pg, cfg) is not None:
        m = cfg.get('margem', 15)
        c = [(m, pg.rect.width - m)] + list(c)   # faixa de largura total no alto da página (primeira "coluna")
    _cache_cols[k] = c
    return c


_cache_faixas = {}   # (doc, página) -> [(y0, y1)] de cada "coluna" no modo 'faixas'


def faixas_da_pagina(pg, cfg):
    """Página que alterna faixas de largura total e faixas de duas colunas (Fatec): cada faixa de duas colunas vira
    duas "colunas" (esquerda, depois direita) limitadas à altura da faixa; as faixas largas são uma coluna só.
    Faixa de duas colunas = trecho com texto que começa na metade direita (pelo menos uma âncora/instrução ou duas
    linhas longas), limitado pelas linhas de largura total acima e abaixo. Rótulos dentro de figura larga não contam."""
    W, H = pg.rect.width, pg.rect.height
    m = cfg.get('margem', 15)
    meio = W / 2
    topo, base = topo_de(pg, cfg), limite_baixo(pg, cfg)
    manual = cfg.get('faixas_pag', {}).get((Path(pg.parent.name).stem, pg.number + 1))
    if manual is None and cfg.get('faixas_uma_auto'):
        # página toda em largura total (ENEM 2020–2022: questões de largura total na página inteira): mesmo critério
        # do modo 'auto' — muitas linhas atravessam o meio e nenhuma questão começa na metade direita
        ls = [L for L in linhas(pg) if topo <= L['bbox'][1] and L['bbox'][3] <= base and len(L['t']) > 12]
        cruzam = sum(1 for L in ls if L['bbox'][0] < meio - 25 and L['bbox'][2] > meio + 25)
        direita = any(re.match(cfg['ancora'], L['t']) and meio - 8 <= L['bbox'][0] <= meio + 45 for L in linhas(pg))
        if ls and cruzam / len(ls) > 0.2 and not direita:
            manual = [(topo, base, None)]
    if manual is None and cfg.get('faixas_modo') == 'largas':
        manual = faixas_por_largas(pg, cfg, topo, base)
    if manual is not None and cfg.get('faixas_ajuste'):
        manual = ajusta_faixas(pg, cfg, manual, topo, base)
    if manual is not None:   # [(y0, y1, divisa ou None = largura total)], de cima para baixo
        cols, ys = [], []
        for a, b, div in manual:
            a, b = max(a, topo), min(b, base)
            if b - a < 2:
                continue
            if div is None:
                cols.append((m, W - m)); ys.append((a, b))
            else:
                cols += [(m, div), (div, W - m)]; ys += [(a, b), (a, b)]
        return cols, ys
    ls = [L for L in linhas(pg) if L['bbox'][1] >= topo - 2 and L['bbox'][3] <= base + 2]
    figuras = [pymupdf.Rect(b['bbox']) for b in pg.get_image_info()
               if b['bbox'][0] < meio - 60 and b['bbox'][2] > meio + 60 and b['bbox'][3] - b['bbox'][1] > 40
               and b['bbox'][0] >= 0 and b['bbox'][2] <= W]   # imagem que sai da página está recortada: não conta
    dentro_fig = lambda L: any(f.contains(pymupdf.Rect(L['bbox'])) for f in figuras)
    largas = sorted(L['bbox'][1:4:2] for L in ls if L['bbox'][0] < meio - 25 and L['bbox'][2] > meio + 25)
    largas += sorted((f.y0, f.y1) for f in figuras)
    # fios horizontais de largura total (linha sob "Questão 27") também separam faixas
    largas += [(d['rect'].y0, d['rect'].y1) for d in pg.get_drawings()
               if d['rect'].height < 3 and d['rect'].x0 < meio - 60 and d['rect'].x1 > meio + 60 and topo <= d['rect'].y0 <= base]
    largas.sort()
    forte_ = lambda L: re.match(cfg['ancora'], L['t']) or any(re.search(rx, L['t']) for rx in cfg.get('suporte', []) + cfg.get('corte', []))
    # linha da metade direita; âncora/instrução recuada a partir de 30% da largura (coluna esquerda estreita) também
    direita = sorted((L for L in ls if (L['bbox'][0] > meio - 12 or (L['bbox'][0] > W * 0.3 and L['bbox'][2] < meio + 25 and forte_(L)))
                      and not dentro_fig(L)), key=lambda L: L['bbox'][1])
    # agrupa as linhas da direita que não têm linha larga entre elas
    grupos = []
    for L in direita:
        y0, y1 = L['bbox'][1], L['bbox'][3]
        if grupos and not any(grupos[-1]['y1'] - 1 <= a and b <= y0 + 1 for a, b in largas):
            grupos[-1]['y1'] = max(grupos[-1]['y1'], y1)
            grupos[-1]['ls'].append(L)
        else:
            grupos.append({'y0': y0, 'y1': y1, 'ls': [L]})
    # linhas um pouco à esquerda do meio, coladas às de um grupo (alternativas da coluna direita estreita)
    for g in grupos:
        xs = min(L['bbox'][0] for L in g['ls'])
        if xs < meio - 12:
            for L in ls:
                if abs(L['bbox'][0] - xs) < 4 and g['y0'] - 1 <= L['bbox'][1] and L not in g['ls'] and not dentro_fig(L) \
                        and not any(g['y0'] <= a and b <= L['bbox'][1] for a, b in largas):
                    g['y1'] = max(g['y1'], L['bbox'][3])
                    g['ls'].append(L)
    # rótulos "(A)" das alternativas da coluna direita, recuados à esquerda do texto delas
    for g in grupos:
        xs = min(L['bbox'][0] for L in g['ls'])
        for L in ls:
            if re.match(r'^\(?[A-E][\).]\s*$|^\(?[A-E]\)', L['t']) and xs - 45 < L['bbox'][0] < xs - 1 and L not in g['ls'] \
                    and g['y0'] - 2 <= L['bbox'][1] <= g['y1'] + 2:
                g['ls'].append(L)
    faixas = []
    for g in grupos:
        forte = any(forte_(L) for L in g['ls'])
        longas = sum(1 for L in g['ls'] if len(L['t']) >= 20)
        if not (forte or longas >= 2):
            continue
        a = max([b for a_, b in largas if b <= g['y0'] + 1] + [topo])
        # âncora na margem esquerda abaixo do grupo ("Questão 47" logo acima do fio) também fecha a faixa
        # (só quando a coluna esquerda da faixa não tem questão própria: ao lado de uma figura)
        esq_ancora = any(a - 1 <= L['bbox'][1] <= g['y0'] + 5 and L['bbox'][0] < meio - 12 and re.match(cfg['ancora'], L['t']) for L in ls)
        b = min([a_ for a_, b_ in largas if a_ >= g['y1'] - 1] + [base]
                + ([] if esq_ancora else
                   [L['bbox'][1] - 1 for L in ls if L['bbox'][1] >= g['y1'] - 6 and L['bbox'][0] < meio - 12 and forte_(L)]))
        if any(f.y0 < b - 2 and f.y1 > a + 2 for f in figuras):
            continue   # figura de largura total dentro da faixa (ex.: legenda/fonte à direita da arte): não divide
        xs = min(L['bbox'][0] for L in g['ls'])
        # divisa no meio da calha: entre o fim do texto da coluna esquerda e o início da direita
        esq_x1 = [L['bbox'][2] for L in ls if a - 1 <= L['bbox'][1] <= b and L['bbox'][0] < meio - 12 and L['bbox'][2] < xs - 2]
        div = (max(esq_x1) + xs) / 2 if esq_x1 else min(cfg.get('divisa', meio - 2), xs - 8)
        if faixas and a <= faixas[-1][1]:
            faixas[-1] = (faixas[-1][0], max(b, faixas[-1][1]), min(div, faixas[-1][2]))
        else:
            faixas.append((a, b, div))
    cols, ys, y = [], [], topo
    for a, b, div in faixas:
        if a - y > 2:
            cols.append((m, W - m)); ys.append((y, a))
        cols += [(m, div), (div, W - m)]; ys += [(a, b), (a, b)]
        y = b
    if base - y > 2 or not cols:
        cols.append((m, W - m)); ys.append((y, base))
    return cols, ys


def ajusta_faixas(pg, cfg, faixas, topo, base):
    """'faixas_ajuste' (Unitins): (1) a fronteira entre duas faixas não pode atravessar uma linha de texto, uma figura
    ou um quadro/tabela — vai para o vão mais próximo (antes cortava "PORQUE" ao meio, partia matriz e tabela);
    (2) em cada faixa de duas colunas a divisa fica no meio da calha real daquela faixa (linhas da coluna esquerda que
    vão até x≈299 e selos da direita que começam em x≈292 não deixam mais fragmentos da coluna vizinha)."""
    W = pg.rect.width
    meio = cfg.get('divisa', W / 2)
    objs = [tuple(L['bbox']) for L in linhas(pg) if L['t'].strip()]
    objs += [tuple(b['bbox']) for b in pg.get_image_info()]
    objs += [tuple(d['rect']) for d in pg.get_drawings() if d['rect'].height > 2 and d['rect'].height < base - topo - 50]
    def livre(y):
        return not any(o[1] + 0.5 < y < o[3] - 0.5 for o in objs)
    def encaixa(y):
        if livre(y):
            return y
        for d in range(1, 60):
            for c in (y - d * 0.5, y + d * 0.5):
                if livre(c):
                    return c
        return y
    out = [list(f) for f in faixas]
    for i in range(1, len(out)):
        y = encaixa(out[i][0])
        out[i][0] = y
        out[i - 1][1] = y
    res = []
    for a, b, div in out:
        if div is not None:
            ls = [L['bbox'] for L in linhas(pg) if a - 1 <= L['bbox'][1] and L['bbox'][3] <= b + 1 and L['t'].strip()
                  and not re.match(cfg['ancora'], L['t'])]   # o selo do número é tratado em segmentos()
            # linha justificada partida na calha pela camada de texto (pedaço da esquerda e da direita na mesma altura,
            # quase encostados): a faixa é de largura total
            dirs = [round(l[0]) for l in ls if l[0] > meio - 20 and (l[0] + l[2]) / 2 > meio]
            colados = sum(1 for l1 in ls for l2 in ls if l1 is not l2 and abs(l1[1] - l2[1]) < 2 and 0 <= l2[0] - l1[2] < 12
                          and l1[2] > meio - 40 and l2[0] < meio + 40)
            if cfg.get('faixas_justificada') and dirs and colados >= 2:
                from collections import Counter
                if Counter(dirs).most_common(1)[0][1] < 0.5 * len(dirs):   # a "coluna direita" não tem margem própria
                    res.append((a, b, None))
                    continue
            esq = [x1 for x0, y0, x1, y1 in ls if (x0 + x1) / 2 < meio and x1 < meio + 15]
            dirx = [x0 for x0, y0, x1, y1 in ls if x0 > meio - 20 and (x0 + x1) / 2 > meio]
            if esq and dirx and max(esq) < min(dirx):
                div = (max(esq) + min(dirx)) / 2
        res.append((a, b, div))
    return res


def faixas_por_largas(pg, cfg, topo, base):
    """Modo 'largas' (UFSM): a página é de duas colunas, menos as faixas onde há linha de texto, figura ou fio que
    atravessa a calha (largura total). A âncora/instrução da coluna esquerda logo acima de uma faixa larga, sem texto
    da coluna direita ao lado, entra na faixa larga."""
    W = pg.rect.width
    meio = cfg.get('divisa', W / 2)
    ls = [L for L in linhas(pg) if L['bbox'][1] >= topo - 2 and L['bbox'][3] <= base + 2]
    larg = [(L['bbox'][1], L['bbox'][3]) for L in ls if L['bbox'][0] < meio - 20 and L['bbox'][2] > meio + 20]
    if cfg.get('largas_alternativas'):
        # alternativas lado a lado numa linha de largura total ("(A) A   (B) B   (C) C   (D) D   (E) E"): a camada de texto
        # as separa em pedaços, mas a linha atravessa a calha (a da direita não começa na margem da coluna)
        alt = [L for L in ls if re.match(r'^\(?[A-E]\)', L['t'])]
        for L in alt:
            if L['bbox'][0] > meio + 30 and any(M['bbox'][0] < meio - 60 and abs(M['bbox'][1] - L['bbox'][1]) < 3 for M in alt):
                larg.append((L['bbox'][1], L['bbox'][3]))
    # figura/fio que atravessa a calha só é larga se não há texto da coluna direita ao lado dela
    ao_lado = lambda r: any(L['bbox'][0] > meio + 5 and L['bbox'][1] < r[3] - 2 and L['bbox'][3] > r[1] + 2
                            and not pymupdf.Rect(r).contains(pymupdf.Rect(L['bbox'])) for L in ls)
    larg += [(b['bbox'][1], b['bbox'][3]) for b in pg.get_image_info()
             if b['bbox'][0] < meio - 30 and b['bbox'][2] > meio + 30 and topo - 5 < b['bbox'][3] and b['bbox'][1] < base + 5
             and b['bbox'][3] - b['bbox'][1] < base - topo - 50   # fundo de página inteira (moldura em imagem) não conta
             and not ao_lado(b['bbox'])]
    larg += [(d['rect'].y0, d['rect'].y1) for d in pg.get_drawings()
             if d['rect'].x0 < meio - 30 and d['rect'].x1 > meio + 30 and topo <= d['rect'].y0 <= base and d['rect'].height < base - topo - 50
             and not ao_lado(tuple(d['rect']))]
    larg.sort()
    grupos = []
    for a, b in larg:
        a, b = max(a, topo), min(b, base)
        # não junta se há texto da coluna direita entre as duas faixas largas
        if grupos and (a - grupos[-1][1] < 6 or (a - grupos[-1][1] < cfg.get('largas_gap', 30) and not any(
                L['bbox'][0] > meio + 5 and grupos[-1][1] - 1 < L['bbox'][1] and L['bbox'][3] < a + 1 for L in ls))):
            grupos[-1][1] = max(grupos[-1][1], b)
        else:
            grupos.append([a, b])
    # linhas acima de cada faixa larga, só na coluna esquerda (número da questão, instrução), entram nela
    for g in grupos:
        while True:
            acima = [L for L in ls if g[0] - 40 < L['bbox'][3] <= g[0] + 1 and L['bbox'][1] < g[0] - 0.5]
            if not acima:
                break
            forte = lambda L: re.match(cfg['ancora'], L['t']) or any(re.search(rx, L['t']) for rx in cfg.get('suporte', []))
            if not all(forte(L) for L in acima):
                break
            y = min(L['bbox'][1] for L in acima)
            if any(L['bbox'][0] > meio + 5 for L in ls if L['bbox'][3] > y and L['bbox'][1] < g[0]):
                break
            g[0] = y - 1
    junt = []
    for g in grupos:
        if junt and g[0] <= junt[-1][1] + 2:
            junt[-1][1] = max(junt[-1][1], g[1])
        else:
            junt.append(g)
    grupos = junt
    out, y = [], topo
    for a, b in grupos:
        if a - y > 2:
            out.append((y, a, meio))
        out.append((a, b + 1, None))
        y = b + 1
    if base - y > 2:
        out.append((y, base, meio))
    return out


def larga_de(pg, cfg):
    """Altura em que a página passa a ter uma faixa de largura total (questão que ocupa as duas colunas no pé)."""
    return cfg.get('larga', {}).get(pg.number + 1)


def larga_topo_de(pg, cfg):
    """Altura até onde a página tem uma faixa de largura total no alto (questão larga antes das duas colunas)."""
    return cfg.get('larga_topo', {}).get(pg.number + 1)


def coluna_do_ponto(pg, cfg, x0, y0, cols):
    """Coluna de uma linha, respeitando as faixas de largura total."""
    ys = _cache_faixas.get((id(pg.parent), pg.number)) if cfg.get('colunas') == 'faixas' else None
    if ys is not None:
        for i, ((a, b), (ya, yb)) in enumerate(zip(cols, ys)):
            if a - 6 <= x0 < b and ya - 1.5 <= y0 < yb - 0.5:
                return i
        for i, ((a, b), (ya, yb)) in enumerate(zip(cols, ys)):
            if a - 6 <= x0 < b and ya - 3 <= y0 < yb + 1:
                return i
        return None
    yt = larga_topo_de(pg, cfg)
    if yt is not None:
        if y0 < yt:
            return 0
        c = coluna_de(x0, cols[1:])
        return None if c is None else c + 1
    return coluna_de(x0, cols)


def faixa_vertical(pg, cfg, c, cols):
    """(topo, base) da coluna c: com faixa larga, as colunas normais param nela e a faixa vai até o pé."""
    ys = _cache_faixas.get((id(pg.parent), pg.number)) if cfg.get('colunas') == 'faixas' else None
    if ys is not None:
        return ys[c] if c < len(ys) else (ys[-1][0], ys[-1][1])
    y_l = larga_de(pg, cfg)
    topo, base = topo_de(pg, cfg), limite_baixo(pg, cfg)
    y_t = larga_topo_de(pg, cfg)
    if y_t is not None:
        return (topo, y_t - 2) if c == 0 else (y_t, base)
    if y_l is None:
        return topo, base
    return (y_l, base) if c == len(cols) - 1 else (topo, y_l - 2)


def topo_de(pg, cfg):
    """Margem de cima da página (algumas provas têm quadro de instruções no alto da 1ª página de questões)."""
    t = cfg.get('topo_pag', {}).get(pg.number + 1, cfg['topo'])
    if cfg.get('cabecalho_imagem'):   # logotipo no alto de algumas páginas: a página começa abaixo dele
        for b in pg.get_image_info():
            x0, y0, x1, y1 = b['bbox']
            if y1 < 100 and y1 - y0 < 80:
                t = max(t, y1 + 2)
        # caderno só em imagem: o logotipo vem pelo OCR ("UDESC", "Vestibular 2024.2")
        for L in (linhas(pg) if id(pg.parent) in _OCR else []):
            if L['bbox'][3] < 100 and re.search(cfg['cabecalho_imagem'], L['t']):
                t = max(t, L['bbox'][3] + 2)
    if cfg.get('cabecalho'):   # cabeçalho de altura variável: a página começa logo abaixo dele
        for L in linhas(pg):
            if L['bbox'][1] < 90 and re.search(cfg['cabecalho'], L['t']):
                t = max(t, L['bbox'][3] + 1)
    if cfg.get('topo_barra'):   # faixa colorida larga logo abaixo do título da matéria (Unitins 2023/1): também fica fora
        for d_ in pg.get_drawings():
            r_ = d_['rect']
            if d_.get('fill') and r_.width > pg.rect.width * 0.6 and r_.height < 15 and r_.y0 < t + 10 and r_.y1 > t - 1 and r_.y0 < 120:
                t = max(t, r_.y1 + 1)
    return t


def limite_baixo(pg, cfg):
    """Altura máxima útil da página: acima do número de página do rodapé, quando a prova tem um."""
    lim = pg.rect.height - cfg['base']
    if cfg.get('rodape_rx'):   # rodapé em altura que muda por ano: a página acaba logo acima dele
        for l in linhas(pg):
            if l['bbox'][1] > pg.rect.height * 0.82 and re.search(cfg['rodape_rx'], l['t']):
                # rodapé ao lado da última alternativa (mesma altura): não corta, só é apagado no print ('apagar')
                lado = any(o is not l and o['bbox'][1] < l['bbox'][3] - 2 and o['bbox'][3] > l['bbox'][1] + 2
                           and not re.search(cfg['rodape_rx'], o['t']) and not re.fullmatch(r'[\d\s•∙·|]*(Fatec)?', o['t'])
                           for o in linhas(pg))
                if not lado:
                    lim = min(lim, l['bbox'][1] - 2)
    if cfg.get('rodape_num'):
        # rodape_ultimo: só vale o número que é a última linha da página (números de gráfico não contam)
        ultimo = max((l['bbox'][1] for l in linhas(pg)), default=0) if cfg.get('rodape_ultimo') else 0
        for l in linhas(pg):
            if l['bbox'][1] < ultimo - 2:
                continue
            centro = abs((l['bbox'][0] + l['bbox'][2]) / 2 - pg.rect.width / 2) < 30
            if cfg.get('rodape_lado') and any(o is not l and o['bbox'][1] < l['bbox'][3] - 2 and o['bbox'][3] > l['bbox'][1] + 2
                                               for o in linhas(pg)):
                continue   # número de página ao lado de uma linha da prova ("QUESTÃO 32" no pé): não corta
            if re.fullmatch(r'\d{1,3}', l['t']) and l['bbox'][1] > pg.rect.height * 0.85 and (centro or not cfg.get('rodape_centro')):
                lim = min(lim, l['bbox'][1] - cfg.get('rodape_folga', 3)) if lim > l['bbox'][1] else lim
    return lim


def coluna_de(x0, cols):
    for i, (a, b) in enumerate(cols):
        if a - 6 <= x0 < b:
            return i
    return None


def pagina_cartaz(pg):
    """Página ocupada por uma imagem de página inteira e quase sem texto."""
    area = pg.rect.width * pg.rect.height
    grandes = [b for b in pg.get_image_info() if pymupdf.Rect(b["bbox"]).get_area() > 0.8 * area]
    return bool(grandes) and len(pg.get_text().strip()) < 400


def artes_sangradas(pg, lp):
    """Topo de imagens que vão de uma borda à outra da página, altas e sem texto por cima."""
    W, H = pg.rect.width, pg.rect.height
    ys = []
    for b in pg.get_image_info():
        r = pymupdf.Rect(b['bbox'])
        if r.x0 <= 2 and r.x1 >= W - 2 and r.height > 0.2 * H and r.height < 0.8 * H:
            if not any(r.intersects(pymupdf.Rect(L['bbox'])) and len(L['t']) > 3 and (L['bbox'][2] - L['bbox'][0]) > (L['bbox'][3] - L['bbox'][1]) for L in lp):
                ys.append(r.y0)
    return ys


_cache_selos = {}


def selos_da_pagina(pg, linha_grossa=False):
    """Retângulos pintados baixos (até 30 pt) da página: selos/faixas do número da questão. Com linha_grossa, também a
    faixa desenhada como traço grosso (Einstein: traço de 14 pt atrás de "QUESTÃO NN")."""
    k = (id(pg.parent), pg.number, linha_grossa)
    if k not in _cache_selos:
        _cache_selos[k] = [pymupdf.Rect(d['rect']) for d in pg.get_drawings()
                           if 6 < d['rect'].height < 30 and d['rect'].width > 8]
        if linha_grossa:
            _cache_selos[k] += [pymupdf.Rect(d['rect'].x0, d['rect'].y0 - d['width'] / 2, d['rect'].x1, d['rect'].y1 + d['width'] / 2)
                                for d in pg.get_drawings() if d['rect'].height < 1 and 6 < (d.get('width') or 0) < 30
                                and d['rect'].width > 8]
    return _cache_selos[k]


_cache_caixas = {}


def caixas_da_pagina(pg):
    """Retângulos pintados de até 50 pt de altura (faixas com a instrução "Leia o texto para responder às questões")."""
    k = (id(pg.parent), pg.number)
    if k not in _cache_caixas:
        _cache_caixas[k] = [pymupdf.Rect(d['rect']) for d in pg.get_drawings()
                            if d.get('fill') is not None and 8 < d['rect'].height < 50 and d['rect'].width > 120]
    return _cache_caixas[k]


def eventos_do_pdf(pdf, cfg, faixa=None):
    """Lista de eventos em ordem de leitura: ('q', n) início de questão, ('fim',) fim de enunciado,
    ('corte',) cabeçalho a excluir, ('suporte', ini, fim) texto de apoio compartilhado."""
    ev = []
    for pi in range(len(pdf)):
        if faixa and not (faixa[0] <= pi + 1 <= faixa[1]):
            continue
        pg = pdf[pi]
        if pagina_cartaz(pg) and id(pdf) not in _OCR:   # caderno só em imagem: toda página é "cartaz", não corta
            # página só com arte de página inteira (ex.: aviso "IMPORTANTE" antes da redação): encerra a questão
            ev.append({'p': pi, 'c': 0, 'y': 0, 'tipo': 'corte'})
            continue
        cols = colunas_da_pagina(pg, cfg)
        lp = linhas(pg)
        if cfg.get('corte_espacado'):
            # título com as letras espaçadas ("P R O D U Ç Ã O  D E  T E X T O"): cada letra vira uma linha na camada de
            # texto; a palavra remontada na mesma altura encerra a questão anterior
            por_y = {}
            for L in lp:
                if len(L['t']) == 1:
                    por_y.setdefault(round(L['bbox'][1]), []).append(L)
            for y_, ls_ in por_y.items():
                palavra = ''.join(L['t'] for L in sorted(ls_, key=lambda L: L['bbox'][0]))
                if any(w in palavra for w in cfg['corte_espacado']) and y_ >= topo_de(pg, cfg) - 5:
                    ev.append({'p': pi, 'c': 0, 'y': y_, 'tipo': 'corte'})
        for y in artes_sangradas(pg, lp):
            # arte de borda a borda sem texto por cima (ex.: aviso antes da redação): encerra a questão
            ev.append({'p': pi, 'c': 0, 'y': y, 'tipo': 'corte'})
        baixo = limite_baixo(pg, cfg)
        # âncora que existe no desenho da página mas não na camada de texto do PDF (conferida à mão no print)
        for n_f, y_f, c_f in cfg.get('ancora_forcada', {}).get((cfg.get('_arquivo'), pi + 1), []):
            ev.append({'p': pi, 'c': c_f, 'y': y_f, 'tipo': 'q', 'n': n_f})
        # texto de apoio sem frase-padrão de indicação ("As três questões a seguir (02, 03 e 04)...", conferido no caderno):
        # (y, coluna, [primeira, última]) na numeração do caderno
        for y_f, c_f in cfg.get('corte_forcado', {}).get((cfg.get('_arquivo'), pi + 1), []):
            ev.append({'p': pi, 'c': c_f, 'y': y_f, 'tipo': 'corte'})   # fim de questão conferido (OCR junta colunas)
        for y_f, c_f, faixa_f in cfg.get('suporte_forcado', {}).get((cfg.get('_arquivo'), pi + 1), []):
            ev.append({'p': pi, 'c': c_f, 'y': y_f, 'tipo': 'suporte', 'faixa': list(faixa_f), 'num': None})
        for li, L in enumerate(lp):
            x0, y0, x1, y1 = L['bbox']
            t = L['t']
            if y1 > baixo:
                continue
            c = coluna_do_ponto(pg, cfg, x0, y0, cols)
            if c is None:
                continue
            if larga_de(pg, cfg) is not None and y0 >= larga_de(pg, cfg) - 1:
                c = len(cols) - 1
            topo = topo_de(pg, cfg)
            if y0 < topo and y1 > topo + 3 and re.match(cfg['ancora'], t) and cfg.get('cabecalho'):
                y0 = topo   # âncora com caixa alta que encosta no cabeçalho: começa logo abaixo dele
            if y0 < topo:
                # acima da margem só valem cortes (ex.: título da redação colado no topo)
                if y0 >= topo - 18 and any(re.search(rx, t) for rx in cfg.get('corte', [])):
                    ev.append({'p': pi, 'c': c, 'y': max(y0, topo), 'tipo': 'corte'})
                continue
            t_sec = re.sub(r'^[\W_]+', '', t.strip()) if cfg.get('secao_sem_marcador') else t.strip()   # "\uf0b7 LÍNGUA INGLESA"
            if cfg.get('secoes') and t_sec in cfg['secoes']:
                ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'secao', 'nome': cfg['secoes'][t_sec]})
                continue
            sec_rx = next((nome for rx, nome in cfg.get('secoes_rx', []) if re.search(rx, t)), None)
            if sec_rx:
                ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'secao', 'nome': sec_rx})
                continue
            if cfg.get('suporte_titulo') and L.get('neg') and len(t) > 6 and not re.match(cfg['ancora'], t) \
                    and x0 - cols[c][0] > 40 and cols[c][1] - x1 > 40 and abs((x0 + x1) / 2 - (cols[c][0] + cols[c][1]) / 2) < 25 \
                    and pi + 1 >= cfg['suporte_titulo']:
                # título em negrito centralizado de um texto que vem ANTES da questão (Fatec 2025/1, multidisciplinar)
                ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'suporte', 'faixa': [], 'num': None})
                continue
            m = re.match(cfg['ancora'], t)
            dx = cfg.get('ancora_dx_pag', {}).get((cfg.get('_arquivo'), pi + 1), cfg.get('ancora_dx', 30))
            if not m and cfg.get('sequencial') and cfg.get('ancora_sem_numero') and re.match(cfg['ancora_sem_numero'], t) \
                    and x0 - cols[c][0] <= dx:
                ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'q', 'n': None})
                continue
            if m and cfg.get('ancora_negrito') and not L.get('neg', True):
                m = None   # número de linha do texto (5, 10, 15), não é número de questão
            if m and cfg.get('ancora_isolada') and any(
                    M is not L and abs(M['bbox'][1] - y0) < 4 and 0 <= M['bbox'][0] - x1 < 60 for M in lp):
                m = None   # número de parágrafo do texto (texto na mesma linha, logo à direita), não é questão
            if m and cfg.get('ancora_coluna_dir') and c + 1 < len(cols) and cols[c + 1][0] == cols[c][1] \
                    and cols[c][1] - cfg['ancora_coluna_dir'] <= x0 < cols[c][1]:
                c += 1   # número num selo que começa um pouco antes da divisa (Unitins 2021/2: "QUESTÃO 31" em x≈292)
            if m and x0 - cols[c][0] <= dx:
                # selo desenhado em volta do número ("QUESTÃO 15" numa faixa colorida): a questão começa no alto do selo
                for r_ in selos_da_pagina(pg, cfg.get('selo_linha_grossa', False)):
                    if r_.y0 < y0 + 1 and r_.y1 > y0 and y0 - r_.y0 < cfg.get('selo_folga', 10) and r_.x0 - 2 <= x0 <= r_.x1 + cfg.get('selo_dx', 0):
                        y0 = min(y0, r_.y0)
                if cfg.get('ancora_bloco'):
                    # número centrado na altura do parágrafo ao lado (texto ao lado de figura, Unicentro 2026):
                    # a questão começa na 1ª linha do parágrafo que encosta no número
                    viz = sorted((M for M in lp if 0 <= M['bbox'][0] - x1 < 40), key=lambda M: M['bbox'][1])
                    # só o parágrafo que está na altura do número (mesma margem esquerda)
                    par_ = [M for M in viz if M['bbox'][1] - 2 <= y0 <= M['bbox'][3] + 2]
                    if par_:
                        xb = min(M['bbox'][0] for M in par_)
                        viz = [M for M in viz if abs(M['bbox'][0] - xb) < 2 or (M['bbox'][0] > xb and any(abs(N['bbox'][1] - M['bbox'][1]) < 2 and abs(N['bbox'][0] - xb) < 2 for N in viz))]
                    else:
                        viz = []
                    acima = [M for M in viz if M['bbox'][1] < y0 - 1 and M['bbox'][3] > y0 - 40]
                    topo_b = y0
                    for M in sorted(viz, key=lambda M: -M['bbox'][1]):
                        if M['bbox'][1] < topo_b - 1 and topo_b - M['bbox'][3] < 6 and M['bbox'][1] < y0:
                            topo_b = M['bbox'][1]
                    if acima and topo_b < y0:
                        # figura ao lado do parágrafo que começa um pouco acima dele (sem invadir a questão anterior)
                        fim_ant = max([M['bbox'][3] for M in lp if M['bbox'][3] < topo_b - 1] or [0])
                        for im_ in pg.get_image_info():
                            bx = im_['bbox']
                            if bx[0] > x1 and bx[1] < topo_b and bx[3] > topo_b and bx[1] > fim_ant + 2:
                                topo_b = bx[1]
                        y0 = topo_b
                ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'q', 'n': int(m.group(1))})
                continue
            if any(re.search(rx, t) for rx in cfg.get('pausa', [])):
                ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'pausa'})
                continue
            for rx in cfg.get('fim', []):
                if re.search(rx, t):
                    ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'fim'})
                    break
            else:
                for rx in cfg.get('corte', []):
                    if re.search(rx, t):
                        # linha de separação feita de "____": o traço fica no pé da caixa da linha
                        ev.append({'p': pi, 'c': c, 'y': y1 - 4 if re.fullmatch(r'_{6,}', t) else y0, 'tipo': 'corte'})
                        break
                else:
                    for rx in cfg.get('suporte', []):
                        m = re.search(rx, t)
                        if m:
                            resto = t[m.start():] + ' ' + (lp[li + 1]['t'] if li + 1 < len(lp) else '')
                            resto = re.sub(r'(\w)-\s+(\w)', r'\1\2', resto)   # "ques- tões" partido no fim da linha
                            mq = re.search(r'(?i)(quest|cuesti)\w*\W*(.*)', resto)
                            if mq:   # "Text 17 (for questions 18, 19, 20 and 21)" -> 18..21; só a lista logo após "questões"
                                ml = re.match(r'(?i)\s*(?:de\s+n[úu]meros?|n[úu]meros?|de|das|dos|nos|from|n[ºo°]s?\.?)?\s*(\d+)((?:(?:\s*(?:,|\be\b|\ba\b|\band\b|\by\b|\bto\b|–|-))+\s*\d+)*)', mq.group(2))
                                ns = [int(x) for x in re.findall(r'\d+', ml.group(0))] if ml else []
                                nums = [min(ns), max(ns)] if len(ns) >= 2 else ns
                                if len(ns) == 1 and cfg.get('faixa_unica'):   # "à questão 30": vale só para a 30
                                    nums = [ns[0], ns[0]]
                            else:
                                nums = [int(x) for x in re.findall(r'\d+', resto)][:2]
                            if cfg.get('texto_n_sem_faixa') and re.match(r'(?i)^texto?\s+[0-9IVX]+:?\s*$', t):
                                nums = []   # "TEXT 1" sozinho: os números da linha seguinte (link, data) não são questões
                            mt = re.match(r'(?i)^texto\s+(\d+)', t)
                            if not mt and cfg.get('texto_romano') and re.match(r'^TEXTO?\s+([IVX]+)\b', t, re.I):
                                mt = re.match(r'(?i)^texto?\s+([IVX]+)\b', t)
                                mt = type('M', (), {'group': lambda self, k, _v=ROMANO.get(mt.group(1).upper()): _v})()
                            if not mt and not mq and cfg.get('texto_ingles'):   # "Text 1" sozinho (sem lista de questões)
                                mt = re.match(r'(?i)^text\s+(\d+)\s*$', t)
                            yi = y0
                            # frase de instrução quebrada em duas linhas: começa na linha de cima
                            if li > 0 and coluna_de(lp[li - 1]['bbox'][0], cols) == c and (-4 if cfg.get('suporte_aperto') else 0) <= y0 - lp[li - 1]['bbox'][3] < 5 \
                                    and not re.match(cfg['ancora'], lp[li - 1]['t']) and lp[li - 1]['bbox'][1] >= cfg['topo'] \
                                    and lp[li - 1]['t'].strip() not in cfg.get('secoes', {}) \
                                    and not any(re.search(rx_, lp[li - 1]['t']) for rx_, _ in cfg.get('secoes_rx', [])) \
                                    and not any(re.search(rx_, lp[li - 1]['t']) for rx_ in cfg.get('corte', [])) \
                                    and not re.match(r'(?i)^texts?o?\s+0?\d+\s*$', t) \
                                    and not re.match(r'^\s*(?:\(?[A-Ea-e][\)\.]|\([A-E]\))', lp[li - 1]['t']) \
                                    and not (cfg.get('suporte_ponto_final') and re.search(r'[.?!]\s*$', lp[li - 1]['t'])):
                                # 'suporte_ponto_final': linha de cima terminada em ponto é o fim da questão anterior
                                # (continuação de alternativa, Mackenzie 2026/2 julho: "Sebastiana.")
                                yi = lp[li - 1]['bbox'][1] - 2
                            # frase de instrução em 3 ou mais linhas, com entrelinha apertada (linhas que se sobrepõem 1 pt):
                            # sobe até o começo da frase (FMABC: "Leia o capítulo CVI ... para res-/ponder às questões")
                            k_ = li
                            while cfg.get('suporte_sobe') and k_ > 0 and li - k_ < cfg['suporte_sobe'] \
                                    and coluna_de(lp[k_ - 1]['bbox'][0], cols) == c and -3 <= lp[k_]['bbox'][1] - lp[k_ - 1]['bbox'][3] < 5 \
                                    and lp[k_ - 1]['bbox'][1] >= cfg['topo'] and not re.match(cfg['ancora'], lp[k_ - 1]['t']) \
                                    and not re.match(r'^\s*(?:\(?[A-Ea-e][\)\.]|\([A-E]\))', lp[k_ - 1]['t']) \
                                    and not any(re.search(rx_, lp[k_ - 1]['t']) for rx_ in cfg.get('corte', [])):
                                k_ -= 1
                                yi = min(yi, lp[k_]['bbox'][1] - 2)
                            if cfg.get('suporte_caixa'):
                                # instrução dentro de uma faixa pintada (Fatec): o texto de apoio começa no alto da faixa
                                for r_ in caixas_da_pagina(pg):
                                    if r_.y0 - 1 <= y0 <= r_.y1 and r_.x0 - 2 <= x0 <= r_.x1:
                                        yi = min(yi, r_.y0 - 1)
                            # errata da banca: a indicação impressa aponta outras questões (conferida no caderno)
                            nums = cfg.get('faixa_errata', {}).get((cfg.get('_arquivo'), pi + 1, tuple(nums)), nums)
                            # 'texto_n_com_faixa': "Texto 5 – Questão 56" vale só para as questões que declara
                            ev.append({'p': pi, 'c': c, 'y': yi, 'tipo': 'suporte', 'faixa': nums if (not mt or cfg.get('texto_n_com_faixa')) else [],
                                       'singular': bool(cfg.get('suporte_singular') and re.search(cfg['suporte_singular'], resto)),
                                       'num': (re.search(cfg['texto_id'], t).group(1).upper() if cfg.get('texto_id') and re.search(cfg['texto_id'], t)
                                               else int(mt.group(1)) if mt else None)})
                            break
        if id(pdf) in _OCR_SO_TEXTO and cfg.get('suporte'):
            # camada de texto ilegível: a indicação "Texto para as questões X a Y" só aparece no OCR da página
            for b in textpage(pg)[0].get_text('dict')['blocks']:
                for l in b.get('lines', []):
                    t = unicodedata.normalize('NFC', ''.join(s['text'] for s in l['spans'])).replace('\xa0', ' ').strip()
                    x0, y0 = l['bbox'][0], l['bbox'][1]
                    c = coluna_de(x0, cols)
                    if c is None or y0 < topo_de(pg, cfg) or not any(re.search(rx, t) for rx in cfg['suporte']):
                        continue
                    ns = [int(x) for x in re.findall(r'\d+', re.split(r'(?i)quest', t, maxsplit=1)[-1])]
                    ev.append({'p': pi, 'c': c, 'y': y0, 'tipo': 'suporte', 'faixa': [min(ns), max(ns)] if len(ns) >= 2 else ns, 'num': None})
    if cfg.get('suporte_apos_alt'):
        ev += suportes_apos_alternativa(pdf, cfg, ev, faixa)
    ev.sort(key=lambda e: (e['p'], e['c'], e['y']))
    if cfg.get('suporte_nao_colado'):
        # "07. Leia o texto..." na mesma linha (ou logo abaixo) do número: a instrução é da própria questão
        ok = []
        for e in ev:
            ant = ok[-1] if ok else None
            if e['tipo'] == 'suporte' and ant and ant['tipo'] == 'q' and (ant['p'], ant['c']) == (e['p'], e['c']) \
                    and 0 <= e['y'] - ant['y'] < cfg['suporte_nao_colado']:
                ant['texto_colado'] = True   # a questão traz o próprio texto ("Texto 1" logo abaixo do número)
                continue
            ok.append(e)
        ev = ok
    # camada de texto duplicada: o mesmo evento duas vezes no mesmo lugar
    unicos, vistos = [], set()
    for e in ev:
        k = (e['p'], e['c'], round(e['y']), e['tipo'], e.get('n'))
        if k not in vistos:
            vistos.add(k)
            unicos.append(e)
        elif e['tipo'] == 'suporte' and e.get('num') is not None:
            # "Texto 2" e "Texto 3" lado a lado na mesma linha: um só recorte vale pelos dois
            dono = next(u for u in unicos if (u['p'], u['c'], round(u['y']), u['tipo'], u.get('n')) == k)
            dono.setdefault('outros', []).append(e['num'])
    return unicos


def suportes_apos_alternativa(pdf, cfg, ev, faixa=None):
    """Texto de apoio sem frase de indicação, impresso entre a última alternativa de uma questão e a âncora da próxima
    (UTFPR, PUCRS...): depois da linha da última alternativa ("(E)"), a primeira linha que começa de novo na margem da
    alternativa (sem o recuo das linhas de continuação) e não é âncora, seção nem corte abre um texto de apoio."""
    rx_alt = cfg['suporte_apos_alt']
    rx_letra = cfg.get('alternativa_rx', r'^\(?[A-Ea-e]\)')
    marcados = {}
    for e in ev:
        marcados.setdefault((e['p'], e['c']), []).append((e['y'], e['tipo']))
    novos, estado = [], None   # estado: x da linha da última alternativa e sua altura
    for pi in range(len(pdf)):
        if faixa and not (faixa[0] <= pi + 1 <= faixa[1]):
            continue
        pg = pdf[pi]
        cols = colunas_da_pagina(pg, cfg)
        baixo, topo = limite_baixo(pg, cfg), topo_de(pg, cfg)
        ls = []
        for L in linhas(pg):
            x0, y0, x1, y1 = L['bbox']
            if y1 > baixo or y0 < topo:
                continue
            c = coluna_do_ponto(pg, cfg, x0, y0, cols)
            if c is not None:
                # letra da alternativa num trecho de texto à parte (Cebraspe): só ela conta como alternativa
                ls.append((c, y0, x0, y1, L.get('s0', '') if cfg.get('alt_span_isolada') else L['t'], bool(L.get('neg'))))
        ls.sort()
        ant_y1 = {}
        for c, y0, x0, y1, t, neg in ls:
            gap_ok = y0 - ant_y1.get(c, -99) >= cfg.get('suporte_apos_alt_gap', 0)
            ant_y1[c] = max(ant_y1.get(c, -99), y1)
            marca = next((tp for y, tp in marcados.get((pi, c), []) if abs(y - y0) < 2.5), None)
            if marca:
                # âncora, corte ou texto de apoio já marcados; depois do título de uma seção, o texto que vem antes da
                # 1ª questão é de apoio
                estado = ('secao', pi, c, y1) if marca == 'secao' and cfg.get('suporte_apos_secao') else None
                continue
            if estado and estado[0] == 'secao':
                # começa logo abaixo do título (texto de apoio que é só imagem não tem linha de texto)
                y_ = estado[3] + 1 if estado[1:3] == (pi, c) else y0 - 1
                novos.append({'p': pi, 'c': c, 'y': y_, 'tipo': 'suporte', 'faixa': [], 'num': None})
                estado = None
                continue
            if re.match(rx_alt, t):
                estado = (pi, c, x0, y0)
                continue
            if estado is None:
                continue
            if (pi, c) == estado[:2] and y0 < estado[3] + 2:
                continue   # resto da própria linha da alternativa
            if re.match(rx_letra, t):
                estado = None
                continue
            titulo = cfg.get('suporte_apos_alt_negrito') and neg and len(t) > 6 and gap_ok
            if titulo or (x0 <= estado[2] + cfg.get('suporte_apos_alt_tol', 4) and x0 <= cfg.get('suporte_apos_alt_xmax', 9999) and gap_ok):
                novos.append({'p': pi, 'c': c, 'y': y0 - 1, 'tipo': 'suporte', 'faixa': [], 'num': None})
                estado = None
    return novos


def segmentos(pdf, cfg, ev, i, faixa_pag=None):
    segs = _segmentos(pdf, cfg, ev, i, faixa_pag)
    if cfg.get('faixas_ajuste') and segs:
        # selo do número da coluna vizinha que avança sobre a calha: o pedaço da coluna esquerda para antes dele
        novo = []
        for p_, r_ in segs:
            x1 = r_.x1
            for d_ in pdf[p_].get_drawings():
                q_ = d_['rect']
                if d_.get('fill') and 15 < q_.height < 35 and 40 < q_.width < 140 and q_.y1 > r_.y0 and q_.y0 < r_.y1 \
                        and r_.x0 + 60 < q_.x0 < x1 and q_.x1 > x1:
                    x1 = min(x1, q_.x0 - 1)
            novo.append((p_, pymupdf.Rect(r_.x0, r_.y0, x1, r_.y1)))
        segs = novo
    if cfg.get('faixas_ajuste') and segs and ev[i]['tipo'] == 'q':
        # selo do número que começa antes da divisa (Unitins: "QUESTÃO 31" em x≈292, divisa em ≈300): a faixa do selo
        # sai com a largura dele, e o resto da questão com a da coluna (sem fragmentos da coluna vizinha)
        p0, r0 = segs[0]
        for L in linhas(pdf[p0]):
            x0_, y0_, x1_, y1_ = L['bbox']
            if re.match(cfg['ancora'], L['t']) and abs(y0_ - ev[i]['y']) < 12 and r0.x0 - 15 < x0_ < r0.x0 + 2 \
                    and r0.y0 <= y0_ <= r0.y1:
                corte_ = min(r0.y1, y1_ + 8)
                novo = [(p0, pymupdf.Rect(x0_ - 8, r0.y0, r0.x1, corte_))]
                if r0.y1 - corte_ > 2:
                    novo.append((p0, pymupdf.Rect(r0.x0, corte_, r0.x1, r0.y1)))
                segs = novo + segs[1:]
                break
    if cfg.get('seg_min') and len(segs) > 1:
        # pedaço de página só com o fio de uma moldura (IME: a questão termina no pé e a página seguinte abre com o
        # quadro do cabeçalho de seção): fica fora
        segs = segs[:1] + [sg for sg in segs[1:] if sg[1].height >= cfg['seg_min']]
    return segs


def _segmentos(pdf, cfg, ev, i, faixa_pag=None):
    """Regiões (página, retângulo) entre o evento i e o próximo, em ordem de leitura."""
    e = ev[i]
    # "pausa" (ex.: quadro "Espaço para rascunho" no pé da página): o recorte pula o resto da coluna e segue adiante
    k = i + 1
    pausas = []
    while k < len(ev) and ev[k]['tipo'] == 'pausa':
        pausas.append(ev[k])
        k += 1
    prox = ev[k] if k < len(ev) else None
    segs = []
    p, c, y = e['p'], e['c'], e['y'] - 3
    # a folga de 3 pt não pode pegar o pé da linha de cima (fim da questão anterior); 'ancora_folga': quanto a caixa
    # da linha de cima pode invadir a da âncora (entrelinha apertada, ENEM 2020–2022)
    cols0 = colunas_da_pagina(pdf[p], cfg)
    for L in linhas(pdf[p]):
        x0_, y0_, x1_, y1_ = L['bbox']
        if coluna_do_ponto(pdf[p], cfg, x0_, y0_, cols0) == c and y0_ < e['y'] - 2 and y < y1_ <= e['y'] + cfg.get('ancora_folga', 0.5):
            y = y1_ + 0.3
    ultima = len(pdf) - 1 if not faixa_pag else min(len(pdf), faixa_pag[1]) - 1
    while True:
        pg = pdf[p]
        cols = colunas_da_pagina(pg, cfg)
        bx = faixa_vertical(pg, cfg, c, cols)[1]
        if prox and prox['p'] == p and prox['c'] == c:
            fim = prox['y'] - 2
            # linha de cima colada na âncora seguinte (entrelinha apertada): o pé dela não pode ficar cortado
            for L in linhas(pg):
                x0_, y0_, x1_, y1_ = L['bbox']
                if y0_ < prox['y'] - 4 and fim < y1_ <= prox['y'] + max(1.5, cfg.get('ancora_folga', 0)) and coluna_do_ponto(pg, cfg, x0_, y0_, cols) == c:
                    fim = y1_
            segs.append((p, pymupdf.Rect(cols[c][0] - 4, y, cols[c][1] + 4, fim)))
            return segs
        bx = min([bx] + [pz['y'] - 2 for pz in pausas if pz['p'] == p and pz['c'] == c and pz['y'] > y])
        segs.append((p, pymupdf.Rect(cols[c][0] - 4, y, cols[c][1] + 4, bx)))
        c += 1
        if c >= len(cols):
            c, p = 0, p + 1
            if p > ultima:
                return segs
        y = faixa_vertical(pdf[p], cfg, c, colunas_da_pagina(pdf[p], cfg))[0] if p < len(pdf) else cfg['topo']
        if not prox and p != e['p'] and not cfg.get('ultima_continua'):
            return segs  # última questão do caderno: não passa da própria página (salvo 'ultima_continua', conferido)


ROMANO = {r: i for i, r in enumerate(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], 1)}


def textos_citados(enun, cfg=None):
    if cfg and cfg.get('texto_id'):   # textos com nome próprio ("Texto 1A4-II", Cebraspe)
        return [x.upper() for x in re.findall(cfg['texto_id'], enun)]
    """Números dos textos que o enunciado cita: "Texto 1", "Textos 2 e 3", "Text 02", "Texts 1 and 2"."""
    out = []
    if cfg and cfg.get('texto_romano'):   # "texto II", "textos I e III"
        for m in re.finditer(r'\b(?:[Tt]extos?|TEXTOS?|[Tt]exts?|TEXTS?)\s+([IVX]+)\b((?:\s*(?:,|e)\s*[IVX]+\b)*)', enun):
            out += [ROMANO[x] for x in [m.group(1)] + re.findall(r'[IVX]+', m.group(2)) if x in ROMANO]
    for m in re.finditer(r'(?i)\b(?:textos?|texts?)\s+0?(\d)\b((?:\s*(?:,|e|and|y)\s*0?\d\b)*)', enun):
        out.append(int(m.group(1)))
        out += [int(x) for x in re.findall(r'\d', m.group(2))]
    return out


def conserta_bbox(pdf):
    """Form XObject com /BBox invertido ([0 842 595 0], cadernos recentes da Vunesp): o MuPDF o trata como vazio e a
    página some. Só na memória (o arquivo baixado e o seu hash não mudam)."""
    n = 0
    for x in range(1, pdf.xref_length()):
        try:
            if pdf.xref_get_key(x, 'Subtype') != ('name', '/Form'):
                continue
            t, v = pdf.xref_get_key(x, 'BBox')
        except Exception:
            continue
        if t != 'array':
            continue
        b = [float(z) for z in v.strip('[]').split()]
        if len(b) == 4 and (b[1] > b[3] or b[0] > b[2]):
            pdf.xref_set_key(x, 'BBox', '[%g %g %g %g]' % (min(b[0], b[2]), min(b[1], b[3]), max(b[0], b[2]), max(b[1], b[3])))
            n += 1
    return n


def trechos_coloridos(pdf, cores):
    """Trechos de texto ou desenho numa cor de destaque (ex.: alternativa correta em vermelho), por página:
    [(núcleo, núcleo com folga, (r, g, b))]. A folga existe porque parênteses e radicais grandes desenham fora da caixa do
    caractere; quem decide o que pode ser repintado é a faixa da alternativa certa (neutraliza)."""
    rgb = lambda c: (c >> 16 & 255, c >> 8 & 255, c & 255)
    out = {}
    for pg in pdf:
        rs = []
        for b in pg.get_text('dict')['blocks']:
            for l in b.get('lines', []):
                for sp in l['spans']:
                    if sp['color'] in cores and sp['text'].strip():
                        r = pymupdf.Rect(sp['bbox'])
                        rs.append((r, r + (-3, -8, 3, 8), rgb(sp['color'])))
        for dr in pg.get_drawings():   # marca-texto e fórmula desenhada (traço de fração, radical, parênteses grandes)
            for k in ('color', 'fill'):
                c = dr.get(k)
                if c and len(c) == 3:
                    v = round(c[0] * 255) << 16 | round(c[1] * 255) << 8 | round(c[2] * 255)
                    if v in cores:
                        # traço de fração: a caixa do desenho tem altura zero, a espessura entra aqui
                        e = max(1.0, (dr.get('width') or 0) / 2)
                        r = pymupdf.Rect(dr['rect']) + (-e, -e, e, e)
                        rs.append((r, r, rgb(v)))
                        break
        if rs:
            out.setdefault(pg.number, []).extend(rs)
    return out


def meio(r):
    return pymupdf.Point((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2)


class CorForaDaFaixa(RuntimeError):
    """A limpeza da cor do gabarito mexeria (ou deixaria cor) fora da alternativa certa: o recorte para com este aviso."""


# "A)", "(a)", "A." e "A ⇒"; letra sozinha na linha também vale (PUCPR 2026/2 q37 traz "A" sem o parêntese)
ROTULO_ALT = re.compile(r'^\s*\(?([A-Ea-e])\s*(?:[).]|⇒|$)')


def rotulos(pdf, segs, n_alts=5):
    """Onde começa cada alternativa da questão: {letra: (índice do pedaço, x0, y0, y1, cor da tinta)}. Vale a última série
    completa (A até a última letra), para não confundir com "a)" e "b)" do enunciado. {} se não achar todas."""
    cand = []
    for i, (p, r) in enumerate(segs):
        for b in pdf[p].get_text('dict')['blocks']:
            for l in b.get('lines', []):
                sps = [sp for sp in l['spans'] if sp['text'].strip()]
                m = ROTULO_ALT.match(''.join(sp['text'] for sp in sps))
                x0, y0, x1, y1 = l['bbox']
                if m and r.x0 - 1 <= x0 <= r.x1 and r.y0 - 1 <= (y0 + y1) / 2 <= r.y1 + 1:
                    cand.append((i, y0, x0, y1, m.group(1).upper(), sps[-1]['color']))
    cand.sort()
    letras = 'ABCDE'[:n_alts]
    for a in [c for c in reversed(cand) if c[4] == 'A']:
        achou = {'A': a}
        for c in cand:
            if c[4] in letras and c[4] not in achou and (c[0] > a[0] or (c[0] == a[0] and c[1] >= a[1] - 5)):
                achou[c[4]] = c
        if len(achou) == n_alts:
            return {k: (c[0], c[2], c[1], c[3], c[5]) for k, c in achou.items()}
    return {}


def faixa_certa(pdf, segs, letra, coloridos, n_alts=5):
    """Faixa da alternativa certa: da letra do gabarito até a seguinte (ou até o fim da questão, na última), só a coluna dela
    quando há alternativas lado a lado. {'faixas': [(página, Rect)], 'alternativas': [(página, Rect)], 'figuras': {página:
    [Rect]}, 'tinta': tom das outras alternativas}; None se as alternativas não forem achadas na camada de texto."""
    rot = rotulos(pdf, segs, n_alts)
    if letra not in rot:
        return None
    i0, xl, yl, yl1, _ = rot[letra]
    outros = [v for k, v in rot.items() if k != letra]
    linha = [v for v in outros if v[0] == i0 and abs(v[2] - yl) < 5]
    xa = xl - 4 if any(v[1] < xl for v in linha) else -1e4
    xb = min([v[1] - 4 for v in linha if v[1] > xl] or [1e4])
    faixas, alternativas, figuras = [], [], {}
    ia, _, ya, _, _ = rot['A']
    fim = False
    for i, (p, r) in enumerate(segs):
        if i < ia:
            continue
        alternativas.append((p, pymupdf.Rect(r.x0, max(r.y0, ya) if i == ia else r.y0, r.x1, r.y1)))
        # imagem da página: figura da questão. O papel de fundo (marca-d'água por baixo de várias alternativas) não conta
        for im_ in pdf[p].get_image_info():
            bx = pymupdf.Rect(im_['bbox'])
            if sum(1 for v in rot.values() if segs[v[0]][0] == p and bx.contains(pymupdf.Point(v[1] + 2, (v[2] + v[3]) / 2))) < 2:
                figuras.setdefault(p, []).append(bx)
        if i < i0 or fim:
            continue
        topo = yl if i == i0 else r.y0
        baixo = [v[2] for v in outros if v[0] == i and (i > i0 or v[2] > yl + 5) and xa <= v[1] < xb]
        fim = bool(baixo)
        base = min(baixo or [r.y1])
        f = pymupdf.Rect(max(r.x0, xa), topo, min(r.x1, xb), base)
        # numerador, radical e marca-texto passam um pouco da linha da letra: a faixa acompanha o destaque que já está
        # nela, sem chegar ao meio da alternativa vizinha e no máximo 40 pt
        teto = max([(v[2] + v[3]) / 2 for v in outros if v[0] == i and v[2] < topo - 5 and xa <= v[1] < xb] + [topo - 40, r.y0])
        piso = min([(v[2] + v[3]) / 2 for v in outros if v[0] == i and v[2] == base] + [base + 40, r.y1])
        for _ in range(3):
            for nuc, folga, _c in (coloridos or {}).get(p, []):
                if min(nuc.x1, f.x1) - max(nuc.x0, f.x0) > 0 and min(nuc.y1, f.y1) - max(nuc.y0, f.y0) > 0 \
                        and not any(nuc.intersects(g_) for g_ in figuras.get(p, [])):
                    f.y0 = max(teto, min(f.y0, folga.y0 - 1))
                    f.y1 = min(piso, max(f.y1, folga.y1 + 1))
        if f.y1 - f.y0 > 1:
            faixas.append((p, f))
    cores_ = [v[4] for v in outros]
    tinta = max(set(cores_), key=cores_.count) if cores_ else 0
    return {'faixas': faixas, 'alternativas': alternativas, 'figuras': figuras,
            'tinta': round(((tinta >> 16 & 255) + (tinta >> 8 & 255) + (tinta & 255)) / 3)}


def faixas_da_cor(pdf, segs, letra, coloridos, n_alts=5):
    """[faixa_certa] da questão com a resposta colorida; [] se ela não tem cor. Sem letra de gabarito (anulada), vale cada
    alternativa em que há destaque. Para com CorForaDaFaixa se as alternativas não forem achadas ou se o destaque estiver em
    outro lugar: a cor ficaria no print e entregaria a letra."""
    if not any(c_[0].intersects(r_) for p_, r_ in segs for c_ in coloridos.get(p_, [])):
        return []
    if letra in tuple('ABCDE'):
        ct = faixa_certa(pdf, segs, letra, coloridos, n_alts)
        if ct is None:
            raise CorForaDaFaixa(f'alternativas não localizadas na camada de texto (gabarito {letra})')
        confere_destaque(coloridos, ct)
        return [ct]
    todas = [ct for ct in (faixa_certa(pdf, segs, k, coloridos, n_alts) for k in 'ABCDE'[:n_alts]) if ct]
    return [ct for ct in todas if any(f.contains(meio(c_[0])) for p, f in ct['faixas'] for c_ in coloridos.get(p, []))]


def neutraliza(im, clip, trechos, escala, faixas, figuras=(), tinta=0):
    """Tira a cor do gabarito só dentro da faixa da alternativa certa: a letra colorida (e o traço da fração) volta ao tom das
    outras alternativas, o marca-texto vira branco e a tinta por baixo dele fica. Trecho que cruza imagem da página é pulado,
    e nenhum ponto de imagem muda. Se algum ponto mudar fora da faixa, para com CorForaDaFaixa (22/12/2026: a limpeza sem
    faixa rasgou o esquema da PUCPR 2025/2 q25)."""
    import numpy as np
    antes = np.asarray(im.convert('RGB')).astype(int)
    a = antes.copy()

    def caixa(r, extra=0):
        return (slice(max(0, round((r.y0 - clip.y0) * escala) - extra), max(0, min(im.height, round((r.y1 - clip.y0) * escala) + extra))),
                slice(max(0, round((r.x0 - clip.x0) * escala) - extra), max(0, min(im.width, round((r.x1 - clip.x0) * escala) + extra))))

    pode = np.zeros(a.shape[:2], bool)
    for f in faixas:   # faixa que chega à beira do pedaço vai até a beira da imagem (o arredondamento deixava 1 ou 2 linhas)
        f = pymupdf.Rect(f.x0 - 9 * (f.x0 <= clip.x0 + 1), f.y0 - 9 * (f.y0 <= clip.y0 + 1),
                         f.x1 + 9 * (f.x1 >= clip.x1 - 1), f.y1 + 9 * (f.y1 >= clip.y1 - 1))
        pode[caixa(f)] = True
    for g_ in figuras:
        pode[caixa(g_)] = False
    for nuc, folga, cor in trechos:
        if not folga.intersects(clip) or any(nuc.intersects(g_) for g_ in figuras):
            continue
        s_ = caixa(folga, 2)
        t = a[s_]
        altos = [k for k in range(3) if cor[k] >= 224]
        if len(altos) == 2:            # marca-texto (ciano, amarelo): o fundo vira papel; a tinta por cima fica
            v = t[..., altos].min(2)
        else:                          # letra colorida: a mesma cobertura de tinta, no tom das outras alternativas
            cobre = np.clip((255 - t.min(2)) / (255 - min(cor)), 0, 1)
            v = np.rint(255 - cobre * (255 - tinta)).astype(int)
        muda = pode[s_] & (t.max(2) - t.min(2) > 2)
        t[muda] = v[muda][:, None]
    confere_faixa(antes, a, pode)
    return Image.fromarray(a.astype('uint8'))


def confere_tom(pdf, segs, letra, coloridos, certas, cores=(), n_alts=5):
    """Avisos do que a limpeza da cor não resolve sozinha e não para o recorte: [frase].
    - a letra certa impressa em tom diferente das outras (preta entre cinzas ou azuis, por baixo do marca-texto: PUCPR 2026/1
      q48, q49, q50 e q52): o marca-texto some, mas a certa continua se destacando. Igualar à mão;
    - questão sem letra de gabarito (anulada) com destaque que ficou no print (carimbo que cruza imagem)."""
    if letra in tuple('ABCDE'):
        rot = rotulos(pdf, segs, n_alts)
        outras = [v[4] for k, v in rot.items() if k != letra]
        if letra not in rot or not outras or rot[letra][4] in cores:
            return []
        comum = max(set(outras), key=outras.count)

        def tom(c):
            return ((c >> 16 & 255) + (c >> 8 & 255) + (c & 255)) / 3
        return ['tom da certa diferente das outras: igualar à mão'] if abs(tom(rot[letra][4]) - tom(comum)) > 8 else []
    dentro = [(p, nuc) for p, r in segs for nuc, _f, _c in (coloridos or {}).get(p, []) if nuc.intersects(r)]
    if not dentro:
        return []
    cruza = any(alt.contains(meio(nuc)) and any(nuc.intersects(g_) for g_ in ct['figuras'].get(p, []))
                for ct in certas for q, alt in ct['alternativas'] for p, nuc in dentro if p == q)
    return ['destaque não limpo (questão sem gabarito)'] if cruza or not certas else []


def confere_faixa(antes, depois, pode):
    """Trava da limpeza de cor: nenhum ponto pode mudar fora de `pode` (faixa da alternativa certa, sem as figuras)."""
    import numpy as np
    fora = (np.asarray(antes) != np.asarray(depois)).any(2) & ~pode
    if fora.any():
        ys, xs = fora.nonzero()
        raise CorForaDaFaixa(f'{int(fora.sum())} pontos mudados fora da faixa da alternativa certa '
                             f'(linhas {ys.min()} a {ys.max()}, colunas {xs.min()} a {xs.max()} do recorte)')


def confere_destaque(coloridos, certa):
    """Destaque que sobraria no print: dentro das alternativas e fora da faixa certa (gabarito diferente do caderno), ou
    por cima de imagem. A cor entregaria a letra: para com aviso, para conferir à mão."""
    for p, alt in certa['alternativas']:
        for nuc, _f, cor in (coloridos or {}).get(p, []):
            c = meio(nuc)
            if not alt.contains(c):
                continue
            if any(nuc.intersects(g_) for g_ in certa['figuras'].get(p, [])):
                raise CorForaDaFaixa(f'destaque {cor} por cima de imagem na página {p + 1}, altura {nuc.y0:.0f}: conferir à mão')
            if not any(q == p and f.contains(c) for q, f in certa['faixas']):
                raise CorForaDaFaixa(f'destaque {cor} fora da alternativa do gabarito, página {p + 1}, altura {nuc.y0:.0f}')


_MOLDURAS = {}   # página -> molduras tiradas por sem_molduras (a borda esquerda é a margem comum dos pedaços)


def sem_molduras(arq):
    """Cópia do caderno sem as molduras de coluna/caixa (retângulo alto sem preenchimento, Unitins), só para o print:
    quando o recorte junta pedaços de caixas, as bordas viravam fios e caixas vazias soltas no meio da questão. O
    retângulo é tirado do desenho da página (redação só de traço, num ponto da borda que não toca outro desenho);
    texto e imagens ficam intactos."""
    def contorno(d_):
        """Moldura desenhada em traços num caminho só (Unitins 2026/2, cantos chanfrados): todo ponto fica na borda do retângulo."""
        r_, it_ = pymupdf.Rect(d_['rect']), d_['items']
        # os lados são retas em pé ou deitadas que somam quase todo o contorno; curva só no canto (círculo e elipse ficam)
        retas = sum(abs(i_[1].x - i_[2].x) + abs(i_[1].y - i_[2].y) for i_ in it_ if i_[0] == 'l'
                    and min(abs(i_[1].x - i_[2].x), abs(i_[1].y - i_[2].y)) < 1)
        return (retas > 0.85 * 2 * (r_.width + r_.height) and r_.height > 60 and r_.width > 120 and len(it_) >= 4
                and all(i_[0] in ('l', 'c') for i_ in it_)
                and all(min(p_.x - r_.x0, r_.x1 - p_.x) < 10 or min(p_.y - r_.y0, r_.y1 - p_.y) < 10
                        for i_ in it_ for p_ in i_[1:])
                and all(min(p_.x - r_.x0, r_.x1 - p_.x) < 1.5 or min(p_.y - r_.y0, r_.y1 - p_.y) < 1.5
                        for i_ in it_ for p_ in (i_[1], i_[-1])))

    def retangulos(it_):
        """Só retângulos em pé: trapézio, paralelogramo e losango (figura) também chegam como 'qu' e ficam."""
        return all(i_[0] == 're' or (i_[0] == 'qu' and i_[1].is_rectangular and abs(i_[1].ul.y - i_[1].ur.y) < 1) for i_ in it_)

    doc = pymupdf.open(arq)
    _MOLDURAS.clear()
    for pg in doc:
        dr = pg.get_drawings()
        fr = [pymupdf.Rect(d_['rect']) for d_ in dr if d_.get('fill') is None and (contorno(d_) or
              # só retângulo (caminho 're'/'qu'): linha de gráfico, eixo e figura em traço ficam
              (d_['rect'].height > 60 and d_['rect'].width > 120 and retangulos(d_['items']))
              # caixa baixa e larga só com a continuação de uma questão (alto da página seguinte)
              or (d_['rect'].height > 20 and d_['rect'].width > 400 and len(d_['items']) == 1 and d_['items'][0][0] == 're')
              # régua vertical entre as colunas (um traço só, alto): vira fio solto na lateral do print
              or (d_['rect'].height > 150 and d_['rect'].width < 2 and len(d_['items']) == 1 and d_['items'][0][0] == 'l'))]
        # quadro que está dentro de uma moldura maior é da questão (gráfico, poema, imagem): fica
        fr = [f_ for f_ in fr if not any(g_.contains(f_) and f_.get_area() < 0.9 * g_.get_area() for g_ in fr if g_.width > 120)
              or f_.width < 2]
        _MOLDURAS[pg.number] = [f_ for f_ in fr if f_.width > 120]
        outros = [pymupdf.Rect(d_['rect']) for d_ in dr if pymupdf.Rect(d_['rect']) not in fr]
        n_ = 0
        for r_ in fr:
            for f_ in [k_ / 20 for k_ in range(1, 20)]:
                y_ = r_.y0 + f_ * r_.height
                pt = pymupdf.Rect(r_.x0 - 0.3, y_, r_.x0 + 0.3, y_ + 0.6)
                if not any(o_.intersects(pt) for o_ in outros):
                    pg.add_redact_annot(pt, fill=False)
                    n_ += 1
                    break
        # selo de questão vazio (desenho sem número dentro, esquecido no caderno por baixo de uma figura)
        palavras = [pymupdf.Rect(w_[:4]) for w_ in pg.get_text('words')]
        for d_ in dr:
            r_ = pymupdf.Rect(d_['rect'])
            if (d_.get('fill') and 60 < r_.width < 100 and 18 < r_.height < 30 and min(d_['fill']) > 0.65
                    and d_['fill'][2] - d_['fill'][0] > 0.08 and not any(w_.intersects(r_) for w_ in palavras)):
                pt = pymupdf.Rect(r_.x0 + r_.width / 2 - 0.3, r_.y1 - 1.5, r_.x0 + r_.width / 2 + 0.3, r_.y1 - 0.9)
                if not any(pymupdf.Rect(o_['rect']).intersects(pt) for o_ in dr if o_ is not d_ and o_.get('fill')):
                    pg.add_redact_annot(pt, fill=False)
                    n_ += 1
        if n_:
            pg.apply_redactions(images=0, graphics=2, text=1)
    return doc


def apagaveis(pdf, cfg):
    """Linhas a pintar de branco no print: rodapé/cabeçalho de página que encosta no fim da questão (cfg 'apagar')."""
    out = {}
    if cfg.get('apagar_girado'):
        # marca-d'água em texto girado ao longo da calha ("ENEM 2022 ENEM 2022 ..."): pintada de branco em toda a página
        for pg in pdf:
            rs = [pymupdf.Rect(l['bbox']) for b in pg.get_text('dict')['blocks'] for l in b.get('lines', [])
                  if abs(l['dir'][1]) > 0.9 and re.search(cfg['apagar_girado'], ''.join(s_['text'] for s_ in l['spans']))]
            if rs:
                out.setdefault(pg.number, []).extend(rs)
    if not cfg.get('apagar'):
        return out
    for pg in pdf:
        # só no alto ou no pé da página (um "7" solto no meio é numerador de fração, valor de eixo, célula de tabela)
        H = pg.rect.height
        rs = [pymupdf.Rect(L['bbox']) for L in linhas(pg) if any(re.search(rx, L['t']) for rx in cfg['apagar'])
              and (L['bbox'][1] > H * 0.82 or L['bbox'][3] < H * 0.1)]
        if rs:
            out.setdefault(pg.number, []).extend(rs)
    return out


def fora_do_prumo(pdf, segs, lugares, largura, n_alts=5, marcas=None):
    """Quanto (em px) as letras das alternativas de uma mesma coluna saem do prumo no print, se passar de 1% da largura; 0 se
    estão na mesma margem ou não foram achadas no texto. `lugares`: {pedaço: x do PDF, em pontos, que caiu na borda esquerda
    do print, 'largura': px antes de reduzir} (render); `largura`: a do print pronto. A letra sozinha fora da margem salta aos
    olhos e pode ser a certa (Unitins, 22/12/2026). `marcas`: a alternativa com a seta do gabarito (UFPR) já saiu do lugar do
    PDF para a margem das outras (realinha)."""
    rot = rotulos(pdf, segs, n_alts)
    for k, v in rot.items():
        for y0, y1, xl, _, al, _ in (marcas or {}).get(segs[v[0]][0], []):
            if v[1] <= xl + 1 and xl - v[1] < 25 and y0 <= (v[2] + v[3]) / 2 <= y1:
                rot[k] = (v[0], al, *v[2:])
    if not rot or any(v[0] not in lugares for v in rot.values()):
        return 0
    escala = DPI / 72 * largura / lugares.get('largura', largura)   # página larga sai reduzida (LARG_MAX): mede na escala do print
    ls = sorted(((v[1] - lugares[v[0]]) * escala, v[0], v[2], k) for k, v in rot.items())
    pior, ini = 0, 0
    for k in range(1, len(ls) + 1):
        if k == len(ls) or ls[k][0] - ls[k - 1][0] > 0.15 * largura:   # salto grande: alternativas lado a lado, outra coluna
            col = [v[3] for v in sorted(ls[ini:k], key=lambda v: v[1:3])]
            if col == sorted(col):   # fora da ordem de A a E, o achado é um "a" ou "e" solto do texto justificado
                pior = max(pior, ls[k - 1][0] - ls[ini][0])
            ini = k
    return round(pior) if pior > 0.01 * largura else 0


def render(pdf, segs, marcas=None, coloridos=None, apagar=None, certas=(), lugares=None):
    """Print dos pedaços `segs`, empilhados. `certas`: faixas (faixa_certa) das questões que aparecem no print; a cor do
    gabarito só é tirada dentro delas. Os pedaços ficam na margem comum da coluna quando a moldura dela foi tirada (Unitins):
    alinhados cada um pela própria tinta, a alternativa sozinha no alto da outra coluna saía do prumo. `lugares` (dicionário
    vazio): recebe, de cada pedaço, o x do PDF que ficou na borda esquerda do print, e a largura antes de reduzir (fora_do_prumo)."""
    imgs, recuos, bordas = [], [], []
    for k_, (p, r) in enumerate(segs):
        if r.height < 8:
            continue
        pg = pdf[p]
        # lasca de barra/faixa preenchida (título de seção, selo) que o recorte pegou só pela beirada (até 3 pt):
        # a beirada sai do print
        r = pymupdf.Rect(r)
        for d_ in pg.get_drawings():
            f_ = pymupdf.Rect(d_['rect'])
            if d_.get('fill') is None or f_.width < 40 or f_.x1 <= r.x0 or f_.x0 >= r.x1:
                continue
            if r.y0 < f_.y1 <= r.y0 + 3 and f_.y0 < r.y0:
                r.y0 = f_.y1 + 0.3
            if r.y1 - 3 <= f_.y0 < r.y1 and f_.y1 > r.y1:
                r.y1 = f_.y0 - 0.3
        if r.height < 8:
            continue
        pix = pg.get_pixmap(clip=r, dpi=DPI)
        im = Image.open(BytesIO(pix.tobytes('png'))).convert('RGB')
        for ra in (apagar or {}).get(p, []):
            if ra.intersects(r):
                e_ = DPI / 72
                im.paste((255, 255, 255), (max(0, int((ra.x0 - r.x0) * e_) - 2), max(0, int((ra.y0 - r.y0) * e_) - 2),
                                           min(im.width, int((ra.x1 - r.x0) * e_) + 3), min(im.height, int((ra.y1 - r.y0) * e_) + 3)))
        if marcas and p in marcas:
            im = realinha(im, r, marcas[p], DPI / 72)
        if coloridos and p in coloridos:
            for ct in certas:
                fx = [f_ for q_, f_ in ct['faixas'] if q_ == p and f_.intersects(r)]
                if fx:
                    im = neutraliza(im, r, coloridos[p], DPI / 72, fx, ct['figuras'].get(p, ()), ct['tinta'])
        ap = apara(im, com_x=True)
        if ap is not None:
            imgs.append(ap[0])
            # recuo do pedaço medido da borda da moldura da coluna (a maior que o contém), e não da tinta dele
            ms = [m_ for m_ in _MOLDURAS.get(p, []) if min(m_.y1, r.y1) - max(m_.y0, r.y0) > 0.5 * r.height
                  and min(m_.x1, r.x1) - max(m_.x0, r.x0) > 0.6 * min(m_.width, r.width)]
            m_ = max(ms, key=lambda f_: f_.get_area()) if ms else None
            recuos.append(None if m_ is None else ap[1] - round((m_.x0 - r.x0) * DPI / 72))
            bordas.append((k_, r.x0 + ap[1] * 72 / DPI))
    if not imgs:
        return None
    dx = [0] * len(imgs)
    if len(imgs) > 1 and None not in recuos:
        dx = [v - min(recuos) for v in recuos]
    if lugares is not None:
        lugares.update({k_: x_ - d_ * 72 / DPI for (k_, x_), d_ in zip(bordas, dx)})
    w = max(i.width + d_ for i, d_ in zip(imgs, dx))
    gap = 14
    h = sum(i.height for i in imgs) + gap * (len(imgs) - 1)
    out = Image.new('RGB', (w, h), 'white')
    y = 0
    for i, d_ in zip(imgs, dx):
        out.paste(i, (d_, y))
        y += i.height + gap
    if lugares is not None:
        lugares['largura'] = out.width
    if out.width > LARG_MAX:
        out = out.resize((LARG_MAX, round(out.height * LARG_MAX / out.width)), Image.LANCZOS)
    return out


NOME_MATERIA = {'bio': 'Biologia', 'qui': 'Química', 'mat': 'Matemática', 'por': 'Língua Portuguesa', 'fis': 'Física',
                'geo': 'Geografia', 'his': 'História', 'fs': 'Filosofia e Sociologia', 'ing': 'Inglês'}


def encolhe_vazios(im, max_px=40, fica=24):
    """Trecho vazio dentro de moldura (só os fios laterais, sem texto) mais alto que `max_px`: encolhe para `fica` px."""
    import numpy as np
    from PIL import Image as _I
    d = np.asarray(im.convert('L')) < 235
    h, w = d.shape
    def vazio(row):
        xs = np.nonzero(row)[0]
        if not len(xs):
            return True
        g = np.split(xs, np.nonzero(np.diff(xs) > 2)[0] + 1)
        # só bordas da moldura: traços verticais perto das laterais ou fios de quase toda a largura
        return all((len(x) <= 4 and (x[0] < w * 0.12 or x[-1] > w * 0.88)) or len(x) > w * 0.3 for x in g)
    v = [vazio(d[r]) for r in range(h)]
    # fio = linha fina: faixa larga com mais de 4 px de altura é figura/fundo colorido, não moldura
    larga = [bool(d[r].mean() > 0.3) for r in range(h)]
    r = 0
    while r < h:
        if larga[r]:
            a_ = r
            while r < h and larga[r]:
                r += 1
            if r - a_ > 4:
                for k_ in range(a_, r):
                    v[k_] = False
        else:
            r += 1
    # fio solto (borda de caixa vazia) longe de qualquer conteúdo, acima e abaixo: sai do print (fica branco)
    conteudo = [not v[r] for r in range(h)]
    fio = [v[r] and bool(d[r].mean() > 0.3) for r in range(h)]
    idx = [r for r in range(h) if conteudo[r]]
    import bisect
    if any(fio) and idx:
        im = im.copy()
        px = im.load()
        for r in range(h):
            if not fio[r]:
                continue
            k_ = bisect.bisect_left(idx, r)
            acima_ = r - idx[k_ - 1] if k_ > 0 else 10 ** 6
            abaixo_ = idx[k_] - r if k_ < len(idx) else 10 ** 6
            if acima_ > 12 and abaixo_ > 12:
                for x_ in range(w):
                    px[x_, r] = (255, 255, 255) if im.mode == 'RGB' else 255
    cortes, r = [], 0
    while r < h:
        if v[r]:
            a = r
            while r < h and v[r]:
                r += 1
            if r - a > max_px and a > 0 and r < h:
                cortes.append((a + fica // 2, r - fica // 2))
        else:
            r += 1
    if not cortes:
        return im
    partes, y = [], 0
    for a, b in cortes:
        partes.append(im.crop((0, y, w, a)))
        y = b
    partes.append(im.crop((0, y, w, h)))
    out = _I.new(im.mode, (w, sum(p.height for p in partes)), 'white')
    yy = 0
    for p_ in partes:
        out.paste(p_, (0, yy))
        yy += p_.height
    return out


def resolve_manual(pdf, cfg, sg):
    """Pedaço de recorte manual: (página, x0, x1, início, fim). início/fim = regex da linha (início inclusive, com folga
    para o selo do número; fim exclusivo: a linha seguinte que já não é da questão) ou None (alto/pé do conteúdo da
    coluna) ou número (y em pt). As alturas saem da camada de texto, não de medida a olho."""
    pg_, x0, x1, ini, fim = sg
    pg = pdf[pg_ - 1]
    topo, base = topo_de(pg, cfg), limite_baixo(pg, cfg)
    ls = [L for L in linhas(pg) if L['t'].strip() and L['bbox'][2] > x0 + 3 and L['bbox'][0] < x1 - 3
          and topo - 2 <= L['bbox'][1] and L['bbox'][3] <= base + 3
          and not ((L['bbox'][3] - L['bbox'][1]) > 40 and (L['bbox'][3] - L['bbox'][1]) > 3 * (L['bbox'][2] - L['bbox'][0]))]   # rodapé girado fora
    ls.sort(key=lambda L: L['bbox'][1])
    if isinstance(ini, str):
        L = next(L for L in ls if re.search(ini, L['t'].strip()))
        y0 = L['bbox'][1] - (11 if re.match(r'(?i)quest', L['t'].strip()) else 3)
        # linha de cima que encosta (título de seção, fim da questão anterior): o pedaço começa logo abaixo dela
        cima = [M['bbox'][3] for M in ls if M['bbox'][1] < L['bbox'][1] - 2 and M['bbox'][3] > y0]
        if cima:
            y0 = min(max(cima) + 0.3, L['bbox'][1] - 0.3)
    elif ini is None:
        y0 = (ls[0]['bbox'][1] - 3) if ls else topo
        # figura no alto da coluna, acima da 1ª linha de texto
        for im_ in pg.get_image_info():
            b_ = im_['bbox']
            if b_[0] < x1 - 3 and b_[2] > x0 + 3 and topo - 2 <= b_[1] < y0 and b_[3] - b_[1] > 15:
                y0 = min(y0, b_[1] - 3)
    else:
        y0 = ini
    if isinstance(fim, str):
        L = next(L for L in ls if L['bbox'][1] > y0 + 5 and re.search(fim, L['t'].strip()))
        y1 = L['bbox'][1] - (12 if re.match(r'(?i)quest', L['t'].strip()) else 2)
        baixo = [M['bbox'][1] for M in ls if M['bbox'][3] > L['bbox'][3] + 2 and M['bbox'][1] < y1 and M['bbox'][1] > y0 + 5
                 and M['bbox'][3] > L['bbox'][1]]
        acima = [M for M in ls if M['bbox'][1] < y1 < M['bbox'][3] and M is not L]
        if acima:   # linha da questão que desce abaixo do corte: o corte vai para o pé dela, se não invade a seguinte
            y1 = min(max(M['bbox'][3] for M in acima) + 0.5, L['bbox'][1] - 0.3)
    elif fim is None:
        y1 = min(base + 3, max(L['bbox'][3] for L in ls if L['bbox'][1] >= y0) + 3)
        # figura abaixo do último texto da coluna
        for im_ in pg.get_image_info():
            b_ = im_['bbox']
            if b_[0] < x1 and b_[2] > x0 and y0 < b_[1] < base and b_[3] > y1:
                y1 = min(base, b_[3] + 3)
    else:
        y1 = fim
    return (pg_ - 1, pymupdf.Rect(x0, y0, x1, y1))


def corta_caixa_vazia(im):
    """Moldura vazia no pé do print (quadro de rascunho, caixa da questão seguinte, borda de página — Unitins): o bloco
    final em que só há fios (linhas horizontais longas e traços verticais nas bordas), sem nada dentro, sai do print."""
    import numpy as np
    d = np.asarray(im.convert('L')) < 235
    h, w = d.shape
    linha_cheia = d.mean(axis=1) > 0.3
    # só fio fino (até 4 px de altura) conta como moldura; faixa cheia mais alta é figura/fundo colorido
    r = 0
    while r < h:
        if linha_cheia[r]:
            a_ = r
            while r < h and linha_cheia[r]:
                r += 1
            if r - a_ > 4:
                linha_cheia[a_:r] = False
                d[a_:r, w // 2] = True   # e a linha passa a ter "conteúdo"
        else:
            r += 1
    r = h - 1
    while r > 0 and not d[r].any():
        r -= 1
    k = r
    while k > 0:
        row = d[k]
        if not row.any():
            # vão branco: continua só se o que está acima também for moldura
            k -= 1
            continue
        if linha_cheia[k]:
            k -= 1
            continue
        xs = np.nonzero(row)[0]
        # só traços verticais (no máximo 4 grupos estreitos), sem texto
        grupos = np.split(xs, np.nonzero(np.diff(xs) > 2)[0] + 1)
        if all((len(g) <= 4 and (g[0] < w * 0.12 or g[-1] > w * 0.88)) or len(g) > w * 0.3 for g in grupos):   # bordas ou fios
            k -= 1
            continue
        break
    # k = última linha com conteúdo de verdade; o pedaço só de moldura precisa ter algum tamanho
    if r - k < 25 or k < 20:
        return im
    return im.crop((0, 0, w, min(h, k + 10)))


def corta_pe_fio(im, fio=10, vao=10):
    """Borda de cima de uma caixa seguinte (rascunho, quadro da próxima questão) que sobrou no pé do print: um fio fino
    (até `fio` px de conteúdo) separado do resto por um vão branco: sai do print."""
    import numpy as np
    d = np.asarray(im.convert('L')) < 200
    vert = d[-150:].mean(axis=0) > 0.6   # fio vertical (separador de colunas) no pé do print não conta
    a = d[:, ~vert].any(axis=1)
    h = len(a)
    r = h - 1
    while r > 0 and not a[r]:
        r -= 1
    k = r
    while k > 0 and a[k]:
        k -= 1
    if r - k > fio:
        return im
    j = k
    while j > 0 and not a[j]:
        j -= 1
    if k - j < vao or j < 20:
        return im
    return im.crop((0, 0, im.width, j + 8))


def aperta_moldura(im, folga=80):
    """Questão dentro de uma moldura que vai até o pé da página (IME): o espaço vazio entre o fim do conteúdo e o fio de
    baixo da moldura sai do print (fica o fio, para a moldura continuar fechada)."""
    import numpy as np
    a = np.asarray(im.convert('L')) < 140
    h, w = a.shape
    if h < 200:
        return im
    vert = a.mean(axis=0) > 0.5
    linha = a.mean(axis=1) > 0.8
    fios = [r for r in range(h - 1, max(h - 15, 0), -1) if linha[r]]
    if not fios:
        return im
    L = min(fios)
    while L > 0 and linha[L - 1]:
        L -= 1
    cont = a[:, ~vert].any(axis=1) & ~linha
    acima = np.nonzero(cont[:L])[0]
    if not len(acima) or L - acima[-1] < folga:
        return im
    C = acima[-1]
    from PIL import Image as _I
    out = _I.new(im.mode, (w, C + 24 + (h - L)), 'white')
    out.paste(im.crop((0, 0, w, C + 24)), (0, 0))
    out.paste(im.crop((0, L, w, h)), (0, C + 24))
    return out


def corta_pe_cor(im, cor, tol=14, zona=140, minimo=None):
    """Selo da questão seguinte (faixa colorida) que sobrou no pé do print: corta a partir do 1º pixel dessa cor nos
    últimos `zona` px, desde que haja uma linha branca logo acima (o selo está separado do texto da questão)."""
    import numpy as np
    a = np.asarray(im.convert('RGB')).astype(int)
    h = a.shape[0]
    z0 = max(0, h - zona)
    m = (np.abs(a[z0:] - np.array(cor)).max(axis=2) <= tol).sum(axis=1) > (minimo or max(6, a.shape[1] // 8))   # faixa, não texto suavizado
    if not m.any():
        return im
    r0 = z0 + int(np.argmax(m))
    branco = (a[:r0] >= 245).all(axis=2).mean(axis=1) > 0.98   # tolera um fio vertical
    k = r0
    for _ in range(3):   # borda suavizada do selo (1–3 linhas de cinza intermediário)
        if k > 0 and not branco[k - 1]:
            k -= 1
    k0 = k
    while k > 0 and branco[k - 1]:
        k -= 1
    if k == k0 or k < 20:
        return im
    return im.crop((0, 0, im.width, k + 6))


def apara(im, com_x=False):
    """Corta faixas brancas em cima e embaixo (mantém margem lateral, para não deslocar o texto)."""
    bg = Image.new('RGB', im.size, 'white')
    diff = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 24 else 0)
    # fios verticais (separador de colunas, moldura da questão) não contam como conteúdo
    if im.height > 60:
        col = diff.resize((im.width, 1), Image.BOX)     # média de cada coluna de pixels
        escuras = [col.getpixel((x, 0)) > 255 * 0.5 for x in range(im.width)]
        fios, x = [], 0
        while x < im.width:              # só faixas finas (até 4 px): uma imagem escura larga não é fio
            if escuras[x]:
                ini = x
                while x < im.width and escuras[x]:
                    x += 1
                # fio de verdade tem ao menos um lado claro (a coluna logo ao lado). Numa imagem alta (unifesp-2025
                # q22–25) a média passa de 50% em faixas finas dentro da própria imagem e o "fio" apagava a margem
                # esquerda do texto inteiro; ali as vizinhas dos dois lados são escuras (12/11/2026)
                viz = [col.getpixel((v, 0)) for v in (ini - 3, x + 2) if 0 <= v < im.width]
                if x - ini <= 4 and any(v < 255 * 0.15 for v in viz):
                    fios += range(ini, x)
            else:
                x += 1
        if fios:
            diff = diff.copy()
            for x in fios:
                diff.paste(0, (max(0, x - 1), 0, min(im.width, x + 2), im.height))
    borda = min(14, im.width // 10)
    miolo = diff.crop((borda, 0, im.width - borda, im.height))
    bb = miolo.getbbox()
    if not bb:
        return None
    _, y0, _, y1 = bb
    bbx = diff.crop((0, y0, im.width, y1)).getbbox()
    x0, x1 = (bbx[0], bbx[2]) if bbx else (0, im.width)
    r_ = im.crop((max(0, x0 - 6), max(0, y0 - 6), min(im.width, x1 + 6), min(im.height, y1 + 6)))
    return (r_, max(0, x0 - 6)) if com_x else r_


def ocr_imagem(img):
    """Texto (para busca) lido por OCR do próprio print: caderno com camada de texto em codificação própria
    (cfg 'texto_ocr_print', ENEM 2021)."""
    b = BytesIO()
    img.convert('RGB').save(b, 'PNG')
    doc = pymupdf.open(stream=b.getvalue(), filetype='png')
    pdf = pymupdf.open('pdf', doc.convert_to_pdf())
    pg = pdf[0]
    t = pg.get_text(textpage=pg.get_textpage_ocr(language='por', dpi=150, full=True))
    t = re.sub(r'[ \t]+', ' ', t)
    return re.sub(r'\n{3,}', '\n\n', t).strip()


_GIRADO_RX = None   # cfg 'apagar_girado' da prova em processamento
# cfg 'texto_em_ordem' da prova em processamento: a camada de texto guarda os blocos fora da ordem de leitura (UEMA:
# o cabeçalho "Questão N", a frase de abertura, a legenda e a fonte vêm depois da alternativa e). Com ele, os blocos de
# cada recorte são lidos de cima para baixo e o rótulo "Questão N" (que está no print) não entra no texto.
_TEXTO_EM_ORDEM = False
_ROTULO_RX = re.compile(r'(?i)\s*quest[ãa]o\s*\d{1,3}\s*')
_SEM_ROTULO = False   # cfg 'texto_sem_rotulo': o rótulo "Questão N" sai do texto (sem mudar a ordem; UERJ 2021)
_TEXTO_APAGAR = ()   # cfg 'texto_apagar': linhas (regex, linha inteira) que são marcas de figura, não texto da questão
# cfg 'linha_na_coluna': o recorte de uma coluna encosta na coluna vizinha (EMESCAM: x1=301, a outra começa em x≈300) e a
# camada de texto trazia a ponta de cada linha de lá ("Q D a" na alternativa D). Com ele, sai o pedaço cuja linha
# inteira tem o centro fora do recorte (transcreve.fora_da_coluna).
_NA_COLUNA = False
# cfg 'ocr_ruido': caderno lido por OCR (FCM-MG 2025/1). O fio do rodapé sai como ">>>—>—>w>w—w—w…" (com um "-" antes) e
# o fio/caixa abaixo da última alternativa como uma letra solta ("O", "4", "A"); com ele, esses pedaços saem do texto.
_OCR_RUIDO = False
# cfg 'num_pagina_topo': número da página no alto, à direita (UEG, logo abaixo de 'topo'): a questão que termina no pé
# da página anterior ganhava um recorte fino no alto da seguinte, só com esse número ("... Sul. 21"). Só sai a linha
# que é igual ao número da página (o número de linha de um texto, na margem esquerda, fica).
_NUM_TOPO = None


def tira_ruido_ocr(s):
    """Tira do texto lido por OCR as linhas de fio (traços e setas) e as linhas de 1–2 caracteres depois da última
    alternativa. O texto da questão e o OCR das figuras no meio dela ficam como estão."""
    def fio(l):
        x = l.strip()
        return bool(x) and (re.fullmatch(r'[\[“"]?[-—–>]+', x) is not None
                            or (len(x) >= 8 and sum(c in '—–->"“”' for c in x) >= 0.4 * len(x)))
    ls = [l for l in s.split('\n') if not fio(l)]
    while ls and len(ls[-1].strip()) <= 2 and not re.fullmatch(r'[A-Ea-e]\)', ls[-1].strip()):
        ls.pop()
    return '\n'.join(ls)


def texto(pdf, segs):
    t = []
    for p, r in segs:
        par = textpage(pdf[p])
        if par:   # o textpage de OCR ignora o clip: filtra as linhas pela posição
            ls = []
            for b in par[0].get_text('dict', textpage=par[1])['blocks']:
                for l in b.get('lines', []):
                    x0, y0, x1, y1 = l['bbox']
                    if r.x0 - 2 <= (x0 + x1) / 2 <= r.x1 + 2 and r.y0 - 2 <= (y0 + y1) / 2 <= r.y1 + 2:
                        ls.append(''.join(s_['text'] for s_ in l['spans']))
            t.append('\n'.join(ls))
        else:
            # só as linhas cujo centro está no recorte (o rótulo da questão seguinte, com fonte alta, encosta na borda)
            ls = []
            blocos = pdf[p].get_text('dict', clip=r)['blocks']
            if _TEXTO_EM_ORDEM:   # ordem de leitura: bloco a bloco, de cima para baixo (sort estável)
                blocos = sorted(blocos, key=lambda b: round(b['bbox'][1]))
            for b in blocos:
                for l in b.get('lines', []):
                    y0_, y1_ = l['bbox'][1], l['bbox'][3]
                    lt = ''.join(s_['text'] for s_ in l['spans'])
                    if _GIRADO_RX and abs(l['dir'][1]) > 0.9 and re.search(_GIRADO_RX, lt):
                        continue   # marca-d'água girada ('apagar_girado'): não é texto da questão
                    if (_TEXTO_EM_ORDEM or _SEM_ROTULO) and _ROTULO_RX.fullmatch(lt):
                        continue   # rótulo "Questão N": fica no print, não no texto
                    if any(re.fullmatch(rx_, lt.strip()) for rx_ in _TEXTO_APAGAR):
                        continue
                    if _NA_COLUNA and fora_da_coluna(pdf[p], l['bbox'], r):
                        continue   # pedaço de linha da coluna vizinha
                    if _NUM_TOPO is not None and lt.strip() == str(p + 1) and y0_ < _NUM_TOPO and l['bbox'][0] > pdf[p].rect.width * 0.8:
                        continue   # número da página no alto, à direita
                    if r.y0 - 1 <= (y0_ + y1_) / 2 <= r.y1 + 1 and not re.fullmatch(r'(?i)\s*quest[ãa]o\s*', lt):
                        ls.append(lt)
            t.append('\n'.join(ls))
    s = '\n'.join(t)
    s = re.sub(r'[ \t]+', ' ', s)
    s = re.sub(r'\n{3,}', '\n\n', s)
    if re.search(r'[˜´`ˆ¸]', s):   # caderno em LaTeX: acento solto ("Hist´oria") junto de novo
        s = unicodedata.normalize('NFC', acentos_latex(s))
    if _OCR_RUIDO:
        s = tira_ruido_ocr(s.strip())
    return s.strip()


def marcas_de_resposta(pdf, glifo):
    """Onde o caderno marca a resposta (ex.: ►B): a letra e o texto da alternativa, e para onde cada um
    deve voltar para ficar igual às outras alternativas. {página: [(y0, y1, xl, xc, al, ac)]} em pontos."""
    out = {}
    for pg in pdf:
        chars = []
        for b in pg.get_text('rawdict')['blocks']:
            for l in b.get('lines', []):
                for s_ in l['spans']:
                    for c in s_['chars']:
                        if c['c'].strip():
                            chars.append(c)

        def conteudo(xmin, y0, y1):
            """x do primeiro caractere à direita de xmin na mesma faixa de altura (o texto da alternativa)."""
            cand = [c['bbox'][0] for c in chars
                    if xmin < c['bbox'][0] < xmin + 60 and min(c['bbox'][3], y1) - max(c['bbox'][1], y0) > 0.25 * (y1 - y0)
                    and c['c'] != glifo]
            return min(cand) if cand else None

        alts = []   # (x letra, x conteúdo, y0, y1, marcada?)
        for b in pg.get_text('rawdict')['blocks']:
            for l in b.get('lines', []):
                cs = [c for s_ in l['spans'] for c in s_['chars']]
                txt = ''.join(c['c'] for c in cs)
                m = re.match(r'^\s*(' + re.escape(glifo) + r')?\s*([A-Ea-e])\)', txt)
                if not m:
                    continue
                letra, par = cs[m.start(2)], cs[m.end() - 1]
                y0, y1 = letra['bbox'][1], letra['bbox'][3]
                alts.append((letra['bbox'][0], conteudo(par['bbox'][2] - 0.5, y0, y1), y0, y1, bool(m.group(1))))
        # recuo típico letra -> texto nesta página (para quando o texto de uma alternativa não é achado)
        recuos = sorted(a[1] - a[0] for a in alts if not a[4] and a[1] is not None)
        recuo = recuos[len(recuos) // 2] if recuos else None
        alts = [(a[0], a[1] if a[1] is not None or a[4] or recuo is None else a[0] + recuo, *a[2:]) for a in alts]
        lista = []
        for xl, xc, y0, y1, marcada in alts:
            if not marcada:
                continue
            viz = [a for a in alts if not a[4] and abs(a[2] - y0) < 400 and a[0] <= xl + 1]
            if not viz:
                continue
            # mesma coluna de alternativas (a seta empurra a letra menos de 25 pt) e, entre elas, a mais próxima na altura: outra
            # questão da página pode ter recuo diferente (22/12/2026: 8 px fora do prumo na UFPR 2020 q14)
            perto = [a for a in viz if xl - a[0] < 25]
            ref = min(perto, key=lambda a: abs(a[2] - y0)) if perto else max(viz, key=lambda a: (round(a[0]), -abs(a[2] - y0)))
            lista.append((y0, y1, xl, xc, ref[0], ref[1]))
        if lista:
            out[pg.number] = lista
    return out


def realinha(im, clip, marcas, escala):
    """Move a letra e o texto da alternativa marcada para o mesmo alinhamento das outras (mesmos pontos). Anda só a tinta da
    própria linha: a perna do "p", do "g" ou do "ç" da linha de cima, que entra na faixa, fica onde está (22/12/2026: em 7
    questões da UFPR ela saía cortada, porque a faixa inteira era apagada)."""
    import numpy as np
    from scipy import ndimage
    orig = np.asarray(im.convert('RGB'))
    sai = orig.copy()
    for y0, y1, xl, xc, al, ac in marcas:
        if y1 < clip.y0 or y0 > clip.y1:
            continue
        top = max(0, round((y0 - clip.y0) * escala) - 1)
        bot = min(im.height, round((y1 - clip.y0) * escala) + 1)
        px = lambda x: round((x - clip.x0) * escala)
        folga = bot - top
        e0, e1 = max(0, top - folga), min(im.height, bot + folga)
        lab, _ = ndimage.label(orig[e0:e1].min(2) < 252, structure=np.ones((3, 3)))
        # linhas muito apertadas: a perna de cima encosta no acento de baixo e as duas letras viram uma peça só; separa na
        # linha com menos tinta, perto da divisa (parêntese ou fração alta, que passa dos dois lados, não se separa)
        for i, (sy, sx) in enumerate(ndimage.find_objects(lab), 1):
            y_, y1_ = e0 + sy.start, e0 + sy.stop
            for divisa, de_cima in ((top, True), (bot, False)):
                fora = divisa - y_ if de_cima else y1_ - divisa
                dentro = min(y1_, bot) - divisa if de_cima else divisa - max(y_, top)
                outro = y1_ - bot if de_cima else top - y_
                if fora > 0.4 * folga and dentro > 0.4 * folga and outro < 0.3 * folga:
                    ls = [k for k in range(divisa - 4 - e0, divisa + 5 - e0) if sy.start < k < sy.stop]
                    corte = min(ls, key=lambda k: ((lab[k, sx] == i).sum(), abs(k + e0 - divisa)))
                    parte = lab[corte:sy.stop, sx]
                    parte[parte == i] = lab.max() + 1
                    break
        andam = []
        for i, (sy, sx) in enumerate(ndimage.find_objects(lab), 1):
            c = e0 + (sy.start + sy.stop) / 2
            if not (top <= c < bot) or sx.stop <= px(xl) - 2:
                continue                                  # tinta de outra linha, ou à esquerda da letra
            if xc is not None and ac is not None and (sx.start + sx.stop) / 2 >= px(xc) - 2:
                dx = px(ac) - px(xc)                       # texto da alternativa
            else:
                dx = px(al) - px(xl)                       # "D)"
            ys, xs = np.nonzero(lab[sy, sx] == i)
            andam.append((ys + e0 + sy.start, xs + sx.start, dx))
        for ys, xs, _ in andam:                            # primeiro apaga tudo o que vai andar, depois põe no lugar novo
            sai[ys, xs] = 255
        for ys, xs, dx in andam:
            nx = xs + dx
            ok = (nx >= 0) & (nx < im.width)
            sai[ys[ok], nx[ok]] = np.minimum(sai[ys[ok], nx[ok]], orig[ys[ok], xs[ok]])
    return Image.fromarray(sai)


def redige(pdf, glifo):
    """Apaga só o glifo indicado (ex.: ► que marca a resposta no caderno da UFPR), sem mexer no resto."""
    n = 0
    for pg in pdf:
        for r in pg.search_for(glifo):
            r = pymupdf.Rect(r.x0, r.y0 + r.height * 0.15, r.x1 - r.width * 0.12, r.y1 - r.height * 0.15)
            pg.add_redact_annot(r, fill=(1, 1, 1))
            n += 1
        pg.apply_redactions(images=pymupdf.PDF_REDACT_IMAGE_NONE, graphics=pymupdf.PDF_REDACT_LINE_ART_NONE)
    return n


def tira_linha_da_materia(estr):
    """Tira da transcrição a linha solta da página "BIOLOGIA – QUESTÕES DE 16 A 30" (CMMG): é do caderno, não da questão.
    "TEXTO PARA AS QUESTÕES 17 E 18" fica: é instrução que o aluno precisa ler (22/12/2026)."""
    def solta(b):
        t = re.sub(r'[*~_]', '', b.get('t', '') if isinstance(b, dict) else '').strip()
        return bool(re.fullmatch(r'(?!TEXTO|LEIA)[A-ZÀ-Ü ]{5,40}\s*[-–]\s*QUESTÕES DE \d+ A \d+', t))
    estr['enun'] = [b for b in estr.get('enun', []) if not solta(b)]
    return estr


def troca(x, pares):
    if isinstance(x, str):
        for a, b in pares:
            x = x.replace(a, b)
        return re.sub(r'[ \t]{2,}', ' ', x).strip() if '\n' not in x else re.sub(r'[ \t]{2,}', ' ', x)
    if isinstance(x, list):
        return [troca(v, pares) for v in x]
    if isinstance(x, dict):
        return {k: troca(v, pares) for k, v in x.items()}
    return x


def rotulo_caderno(cad):
    """Nome do caderno para o aluno, quando a prova junta cadernos de numeração própria (2º dia, período, prova 2)."""
    if cad.get('rotulo'):
        return cad['rotulo']
    a = cad['arquivo']
    m = re.match(r'^d(\d)-', a)
    if m:
        return f'{m.group(1)}º dia'
    m = re.match(r'^p(\d)-', a)
    if m:
        return f'Prova {m.group(1)}'
    for k in ('matutino', 'vespertino', 'noturno'):
        if k in a:
            return f'período {k}'
    return a


def numeros_do_caderno(cads, questoes):
    """Número impresso no caderno oficial (ex.: a 51 da prova = questão 9 do caderno do 2º dia): campo 'nq' de cada
    questão, só nas provas que renumeram um caderno (deslocamento). O 'n' (ordem na prova) e o id não mudam."""
    if not any(c.get('deslocamento') for c in cads):
        return
    for q in questoes:
        for c in cads:
            lo, hi = c.get('questoes', (1, 999))
            if c['arquivo'] == q.get('caderno') and lo <= q['n'] <= hi:
                q['nq'] = f"{q['n'] - c.get('deslocamento', 0)} ({rotulo_caderno(c)})"
                break


def processa(pid, amostra=False, so_texto=False):
    """Recorta a prova. Se parar no meio (aviso de cor ou erro), a pasta q/ e o prova.json que já existiam ficam intactos."""
    try:
        return _processa(pid, amostra, so_texto)
    finally:
        shutil.rmtree(SAIDA / pid / 'q.novo', ignore_errors=True)


def _processa(pid, amostra=False, so_texto=False):
    cfg = PROVAS[pid]
    global _GIRADO_RX, _TEXTO_EM_ORDEM, _SEM_ROTULO, _TEXTO_APAGAR, _NA_COLUNA, _OCR_RUIDO, _NUM_TOPO
    _SEM_ROTULO = bool(cfg.get('texto_sem_rotulo'))
    _NA_COLUNA = bool(cfg.get('linha_na_coluna'))
    _OCR_RUIDO = bool(cfg.get('ocr_ruido'))
    _NUM_TOPO = cfg['topo'] + 12 if cfg.get('num_pagina_topo') else None
    _GIRADO_RX = cfg.get('apagar_girado')
    _TEXTO_APAGAR = tuple(cfg.get('texto_apagar', ()))
    pasta = ENTRADA / pid
    man = json.loads((pasta / 'manifesto.json').read_text())
    destino = SAIDA / pid
    anteriores = {}
    cls_anterior = {}   # classificação já feita (para 'area_da_materia')
    if cfg.get('area_da_materia') and (destino / 'prova.json').exists():
        cls_anterior = {q['n']: q for q in json.loads((destino / 'prova.json').read_text())['questoes']}
    if so_texto:   # refaz só a transcrição, reaproveitando os prints já gerados
        anteriores = {q['n']: q for q in json.loads((destino / 'prova.json').read_text())['questoes']}
    # os prints novos vão para q.novo e só entram no lugar de q/ no fim, sem aviso de cor: se o recorte parar, os prints que
    # estão no ar (vários corrigidos à mão) ficam como estavam. A troca é da pasta inteira: não mistura duas rodadas
    pasta_q = destino / ('q' if so_texto else 'q.novo')
    if not so_texto:
        shutil.rmtree(pasta_q, ignore_errors=True)
    pasta_q.mkdir(parents=True, exist_ok=True)
    questoes = {}
    relatorio = {'sem_gabarito': [], 'anuladas': [], 'faltando': [], 'duplicadas': [], 'suspeitas': []}
    gab = cfg['gabarito'](pasta) if cfg.get('gabarito') else {}
    # princípio 2 (dono, 11/11/2026): prova sem gabarito oficial publicado (ou só com o preliminar) entra com gab None;
    # a letra do preliminar (ou de resolução publicada) vai em gab_preliminar; anulada no preliminar continua fora ('X')
    sem_gab = bool(cfg.get('sem_gabarito_oficial'))
    pre = cfg['gabarito_preliminar'](pasta) if callable(cfg.get('gabarito_preliminar')) else (cfg.get('gabarito_preliminar') or {})
    if callable(cfg.get('_suportes')):   # textos de apoio localizados a partir dos arquivos (UERJ: texto base, texto do inglês)
        cfg['suporte_forcado'] = cfg['_suportes'](pasta)
    if callable(cfg.get('_ancoras')):   # rótulo de questão desenhado (sem camada de texto): âncoras achadas no desenho
        cfg['ancora_forcada'] = cfg['_ancoras'](pasta)
    cads = cfg['cadernos'](pasta) if callable(cfg['cadernos']) else cfg['cadernos']
    # n -> texto de apoio que a questão recebeu (para 'apoio_de'); vale entre cadernos que são o mesmo arquivo
    apoio_de = {}
    avisos_cor = []   # resposta colorida que não deu para limpar com segurança: o recorte da prova falha no fim, com a lista
    for cad in cads:
        arq = pasta / (cad['arquivo'] + '.pdf')
        pdf = pymupdf.open(arq)
        conserta_bbox(pdf)
        _MOLDURAS.clear()
        pdf_print = sem_molduras(arq) if cfg.get('apagar_molduras') else pdf
        _cache_linhas.clear()
        _cache_selos.clear()
        _cache_caixas.clear()
        _cache_faixas.clear()
        _cache_cols.clear()  # chave usa id() do documento: não pode sobreviver de um caderno para outro
        _OCR.clear()
        _OCR_SO_TEXTO.clear()
        if cad.get('ocr_so_texto'):   # camada de texto sem mapa de caracteres: números legíveis, palavras não
            _OCR[id(pdf)] = {}
            _OCR_SO_TEXTO.add(id(pdf))
        sem_texto = sum(1 for pg in pdf if len(pg.get_text().strip()) < 50)
        if cad.get('ocr') or (cad.get('ocr_se_vazio') and sem_texto > len(pdf) / 2):
            _OCR[id(pdf)] = {}   # caderno sem camada de texto: localiza as questões por OCR (o print segue sendo a página)
        coloridos = trechos_coloridos(pdf, cfg['neutralizar_cores']) if cfg.get('neutralizar_cores') else None
        marcas = None
        if cfg.get('redigir'):
            marcas = marcas_de_resposta(pdf, cfg['redigir'])
            redige(pdf, cfg['redigir'])
        faixa_pag = cad.get('paginas')
        cfg['_arquivo'] = cad['arquivo']
        apaga = apagaveis(pdf, cfg)
        ev = eventos_do_pdf(pdf, cfg, faixa_pag)
        if cfg.get('suporte_icone'):
            # ícone pequeno (imagem) ao lado do título "Text for questions 7 to 9": o texto de apoio começa no alto do
            # ícone, que não pode ficar no pé do print da questão anterior (UNIRG 2025/2 q4, q9, q15)
            for e in ev:
                if e['tipo'] not in ('suporte', 'secao'):
                    continue
                pg_ = pdf[e['p']]
                cols_ = colunas_da_pagina(pg_, cfg)
                for im_ in pg_.get_image_info():
                    x0_, y0_, x1_, y1_ = im_['bbox']
                    if y0_ < e['y'] < y1_ and y1_ - y0_ < 40 and coluna_de(x0_, cols_) == e['c']:
                        e['y'] = min(e['y'], y0_ + 2)   # o recorte começa 3 pt acima do evento
        if cfg.get('ancora_dy'):
            # fração no alto da 1ª linha ("Se x = (√5 − √2)/2"): o numerador fica acima da linha da âncora; a questão
            # começa mais acima (e a anterior termina antes dele). Chave: número da questão no site.
            for e in ev:
                if e['tipo'] == 'q' and e['n'] + cad.get('deslocamento', 0) in cfg['ancora_dy']:
                    e['y'] += cfg['ancora_dy'][e['n'] + cad.get('deslocamento', 0)]
        if cad.get('sem_suporte'):   # caderno em que os textos vêm dentro da questão, depois do número
            ev = [e for e in ev if e['tipo'] != 'suporte']
        if cfg.get('suporte_interno'):
            # "Questão 17" seguida logo abaixo de "TEXTO 1": o texto é da própria questão (e os textos seguintes também)
            ok, ult_q, dentro = [], None, False
            for e in ev:
                if e['tipo'] == 'q':
                    # texto colado ao número: os textos seguintes ("Texto 2") também são da questão
                    ult_q, dentro = e, bool(e.get('texto_colado'))
                elif e['tipo'] == 'suporte' and ult_q and (dentro or (e['p'] == ult_q['p'] and e['c'] == ult_q['c'] and 0 <= e['y'] - ult_q['y'] < cfg['suporte_interno'])
                                                           or (not cfg.get('suporte_interno_mesma_pagina') and e['p'] == ult_q['p'] + 1 and ult_q['y'] > pdf[ult_q['p']].rect.height * 0.8
                                                               and e['y'] < topo_de(pdf[e['p']], cfg) + 30)):
                    dentro = True
                    continue
                elif e['tipo'] in ('corte', 'secao'):
                    ult_q, dentro = None, False
                ok.append(e)
            ev = ok
        if cad.get('so_secao'):
            # caderno único com a numeração recomeçando em cada matéria (Unicentro: Biologia 1–9, Física 1–9...):
            # cada matéria é lida como um caderno à parte; os títulos de seção ficam, para encerrar a última questão
            ok, dentro = [], False
            for e in ev:
                if e['tipo'] == 'secao':
                    dentro = e['nome'] == cad['so_secao']
                    ok.append(e)
                elif dentro:
                    ok.append(e)
            ev = ok
        if cfg.get('pular_antes_sequencia'):
            # seção pulada (língua espanhola) sai antes do filtro de sequência: a numeração recomeça no inglês
            ok, pula = [], False
            for e in ev:
                if e['tipo'] == 'secao':
                    pula = e['nome'] in cfg.get('pular_secoes', ())
                if not pula or e['tipo'] == 'secao':
                    ok.append(e)
            ev = ok
        if cfg.get('sequencial'):
            ok, ult = [], (cad['questoes'][0] - cad.get('deslocamento', 0) - 1) if cad.get('questoes') else None
            for e in ev:
                if e['tipo'] == 'q':
                    if e['n'] is None:
                        if ult is None:
                            continue
                        e['n'] = ult + 1   # "Questão" sem o número legível (OCR): é a próxima da sequência
                    if ult is not None and e['n'] != ult + 1:
                        continue
                    ult = e['n']
                ok.append(e)
            ev = ok
        if cfg.get('fim'):
            limpos = []
            for k, e in enumerate(ev):
                if e['tipo'] == 'suporte':
                    prox = next((x for x in ev[k + 1:] if x['tipo'] != 'suporte'), None)
                    if prox and prox['tipo'] == 'fim':
                        continue  # o texto está dentro do enunciado da questão corrente
                    ant = next((x for x in reversed(ev[:k]) if x['tipo'] != 'suporte'), None)
                    if cfg.get('ignora_apos_fim') and ant and ant['tipo'] == 'fim' and not e['faixa']:
                        continue  # frase da justificativa da banca, não é texto de apoio
                limpos.append(e)
            ev = limpos
        vistos = set()
        segs_de = {}
        certas_de = {}   # n -> faixa da alternativa certa (só nos cadernos com a resposta colorida)
        suporte = None
        gerais = []   # instruções gerais de uma faixa larga, que seguem valendo dentro dela
        secao = None
        textos = {}   # suportes numerados da seção ("Texto 1", "Texto 2"), para questões que os mencionam
        liberado = not cad.get('depois_de')
        for i, e in enumerate(ev):
            if e['tipo'] == 'secao':
                secao = e['nome']
                liberado = liberado or secao == cad.get('depois_de')
                suporte = None
                gerais = []
                textos = {}
                continue
            if not liberado or secao in cfg.get('pular_secoes', ()):
                continue
            if e['tipo'] == 'suporte':
                segs_s = segmentos(pdf, cfg, ev, i, faixa_pag)
                # 2º dia que recomeça em 1: "texto para as questões 11 e 12" = 53 e 54 na numeração da prova
                e = dict(e, faixa=[v + cad.get('deslocamento', 0) for v in e['faixa']])
                if suporte and suporte.get('aberto'):
                    f0 = suporte['faixa']
                    if len(f0) >= 2 and len(e['faixa']) >= 2 and f0[0] <= e['faixa'][0] and e['faixa'][1] < f0[1]:
                        # instrução geral ("texto para as questões 10 a 18": constantes, g = 10) seguida de um texto
                        # só de parte delas ("10 a 12"): a geral continua valendo para 13 a 18
                        gerais.append({'segs': list(suporte['segs']), 'faixa': f0})
                    suporte['segs'] += segs_s  # Texto 1 + Texto 2 seguidos: os dois valem
                    if e['faixa']:
                        suporte['faixa'] = e['faixa']   # a indicação mais específica (a última) manda
                else:
                    if suporte and len(suporte['faixa']) >= 2 and suporte['segs'] not in [g_['segs'] for g_ in gerais]:
                        # texto que declara "questões 21 a 27" segue valendo até a 27, mesmo com outro texto no meio
                        gerais.append({'segs': list(suporte['segs']), 'faixa': suporte['faixa']})
                    suporte = {'segs': segs_s, 'faixa': e['faixa'], 'aberto': True, 'singular': e.get('singular')}
                if e.get('num') is not None:
                    for nt in [e['num']] + e.get('outros', []):
                        textos[nt] = segs_s
                continue
            if e['tipo'] == 'corte':
                # texto de apoio não atravessa um corte (troca de seção, opção de língua), salvo quando declara as
                # questões a que serve ("às questões 34 e 35"): aí segue valendo só para elas (ex.: quadro de rascunho no pé da coluna)
                if not (suporte and len(suporte['faixa']) >= 2):
                    suporte = None
                elif suporte:
                    suporte['aberto'] = False
                continue
            if e['tipo'] != 'q':
                continue
            if suporte:
                suporte['aberto'] = False
            n = e['n'] + cad.get('deslocamento', 0)   # 2º dia que recomeça em 1
            lo, hi = cad.get('questoes', (1, 999))
            if not (lo <= n <= hi):
                continue
            if cfg.get('sequencial') and vistos and n != max(vistos) + 1:
                continue  # número solto no meio do texto (fórmula, índice), não é início de questão
            if n in vistos or n in questoes:
                relatorio['duplicadas'].append(n)  # ex.: ENEM 1–5 na opção espanhol (fica a opção inglês)
                suporte = None
                continue
            vistos.add(n)
            segs = segmentos(pdf, cfg, ev, i, faixa_pag)
            sup = []
            if suporte:
                f = suporte['faixa']
                if len(f) >= 2 and f[0] <= n <= f[1]:
                    sup = suporte['segs']
                elif len(f) < 2 and cfg.get('suporte_ate_proximo') and cfg.get('suporte_primeira') and not suporte.get('usado'):
                    sup = suporte['segs']   # o texto logo antes da questão é dela (tirinha, gráfico), mesmo sem citação
                    suporte['usado'] = True
                elif len(f) < 2 and cfg.get('suporte_ate_proximo'):
                    # texto compartilhado só entra na questão que o menciona
                    enun = texto(pdf, segs)
                    citados = textos_citados(enun, cfg)
                    if citados and all(c in textos for c in citados):
                        sup = []
                        for c in sorted(set(citados)):
                            sup += [sg for sg in textos[c] if sg not in sup]
                    elif not citados and not (cfg.get('suporte_cadeia') and suporte.get('quebrado')) \
                            and len(enun) < cfg.get('suporte_cita_max', 700) and re.search(r'(?i)\b(o texto|do texto|no texto|ao texto|crônica|poema|canção|reportagem|artigo|trecho|fragmento|the text|picture|comic|cartoon|tirinha|charge' + cfg.get('suporte_palavras', '') + r')\b', re.sub(r'\s+', ' ', enun)):
                        sup = suporte['segs']
                    if not sup:   # o bloco de questões do texto acabou: as seguintes só o levam se o citarem
                        suporte['quebrado'] = True
                elif len(f) < 2 and cfg.get('suporte_secao') and suporte.get('singular'):
                    # "para responder à questão que a ele se refere" (suporte_singular): só a questão seguinte
                    if not suporte.get('usado'):
                        sup = suporte['segs']
                        suporte['usado'] = True
                elif len(f) < 2 and cfg.get('suporte_secao'):
                    sup = suporte['segs']   # "Texto 1" vale para todas as questões até o próximo texto, corte ou seção
                elif len(f) < 2 and not suporte.get('usado'):
                    sup = suporte['segs']  # sem faixa declarada: vale só para a questão seguinte
                    suporte['usado'] = True
            if (cfg.get('suporte_ate_proximo') or cfg.get('cita_textos')) and textos:
                # questão que cita "Texto 1" / "Text 2" (às vezes com número de linha) leva esses textos, mesmo
                # quando já ganhou o texto logo antes dela; com 'cita_textos', vale também a citação feita na
                # instrução que a questão recebeu ("Para responder à questão 05, considere os textos 1 e 2.")
                cit = textos_citados(texto(pdf, segs), cfg)
                if cfg.get('cita_textos') and sup:
                    cit += textos_citados(texto(pdf, sup), cfg)
                for c in sorted(set(cit)):
                    if c in textos and not all(sg in sup for sg in textos[c]):
                        sup = list(sup) + [sg for sg in textos[c] if sg not in sup]
                if sup:   # ordem de leitura do caderno (Texto 1 antes do Texto 2)
                    sup = sorted(sup, key=lambda sg: (sg[0], sg[1].x0 // 200, sg[1].y0))
            for g_ in reversed(gerais):   # instrução geral da faixa, antes do texto próprio
                if g_['faixa'][0] <= n <= g_['faixa'][1] and not all(sg in sup for sg in g_['segs']):
                    sup = [sg for sg in g_['segs'] if sg not in sup] + list(sup)
            segs_de[n] = segs
            if n in cfg.get('manual', {}):
                # recorte manual conferido no caderno: [(página, x0, y0, x1, y1), ...] na ordem de leitura, já com o texto
                # de apoio — para diagramação que o recorte automático parte (fórmula, tabela ou figura entre faixas)
                segs = [resolve_manual(pdf, cfg, sg) for sg in cfg['manual'][n]]
                sup = []
                segs_de[n] = segs
            if n in cfg.get('sem_apoio', ()):   # conferido no caderno: o texto é da própria questão
                sup = []
            if n in cfg.get('apoio_de', {}):
                # questão que trata do texto inteiro dividido em partes ("Considerando o texto na íntegra (Partes I, II
                # e III)"): leva os textos de apoio das questões indicadas, na ordem do caderno
                extra = [sg for m_ in cfg['apoio_de'][n] for sg in apoio_de.get(m_, [])]
                todos = list(sup) + [sg for sg in extra if sg not in sup]
                sup = sorted(todos, key=lambda sg: (sg[0], sg[1].x0 // 200, sg[1].y0))
            apoio_de[n] = list(sup)
            if n in cfg.get('anexa', {}) and cfg['anexa'][n] in segs_de:
                # "ainda baseado no texto da questão anterior": o texto está dentro da questão citada, que vai junto
                sup = [sg for sg in segs_de[cfg['anexa'][n]] if sg not in sup] + list(sup)
            if so_texto and n in anteriores:
                class _Img:  # medidas do print já existente
                    width, height = anteriores[n]['larg'], anteriores[n]['alt']
                img = _Img()
            elif so_texto:
                continue
            else:
                certas = []
                if coloridos:
                    letra = gab.get(n) if gab.get(n) in tuple('ABCDE') else pre.get(n)
                    try:
                        certas_de[n] = faixas_da_cor(pdf, segs, letra, coloridos, cfg.get('alternativas', 5))
                    except CorForaDaFaixa as e_:
                        avisos_cor.append(f'{pid} questão {n}: {e_}')
                        continue
                    for av_ in confere_tom(pdf, segs, letra, coloridos, certas_de[n], cfg['neutralizar_cores'], cfg.get('alternativas', 5)):
                        relatorio['suspeitas'].append(n)
                        print(f'{pid} questão {n}: {av_}', file=sys.stderr)
                    # questão que leva junto o texto de outra ('anexa'): a resposta da outra também é limpa
                    certas = [ct_ for m_, l_ in certas_de.items() if any(sg in sup + segs for sg in segs_de.get(m_, [])) for ct_ in l_]
                try:
                    lugares = {}
                    img = render(pdf_print, sup + segs, marcas, coloridos, apaga, certas, lugares)
                except CorForaDaFaixa as e_:
                    avisos_cor.append(f'{pid} questão {n}: {e_}')
                    continue
                torto = img is not None and fora_do_prumo(pdf, sup + segs, lugares, img.width, cfg.get('alternativas', 5), marcas)
                if torto:
                    relatorio['suspeitas'].append(n)
                    print(f'{pid} questão {n}: letras das alternativas fora do prumo ({torto} px): conferir', file=sys.stderr)
                if img is not None and cfg.get('pe_cor'):
                    img = corta_pe_cor(img, cfg['pe_cor'], minimo=cfg.get('pe_cor_min'))
                if img is not None and cfg.get('caixa_vazia'):
                    img = corta_caixa_vazia(img)
                    img = encolhe_vazios(img)
                if img is not None and cfg.get('pe_fio'):
                    for _ in range(3):   # fio + acento cortado do título seguinte: um pedaço fino de cada vez
                        antes_ = img.height
                        img = corta_pe_fio(img, vao=cfg.get('pe_fio_vao', 10))
                        if img.height == antes_:
                            break
                if img is not None and cfg.get('aperta_moldura'):
                    img = aperta_moldura(img)
            if img is None:
                relatorio['faltando'].append(n)
                continue
            if img.height > 12000:   # atravessou páginas demais: âncora seguinte não foi achada
                relatorio.setdefault('suspeitas', []).append(n)
                continue
            if not so_texto and (not amostra or len(questoes) < 6):
                img.save(pasta_q / f'{n:03d}.webp', 'WEBP', quality=80, method=6)
            # questão só de texto: transcrição fiel da camada de texto (nunca com figura, fórmula ou OCR)
            # 'sem_transcricao': True (prova toda) ou números do site — a transcrição não fica fiel: fica o print
            st = cfg.get('sem_transcricao')
            # 'texto_em_ordem': True (prova toda) ou números das questões (Cederj: tabela, legenda ou fonte depois da (D))
            eo = cfg.get('texto_em_ordem')
            _TEXTO_EM_ORDEM = eo is True or bool(eo and n in eo)
            estr = None if (st is True or (st and n in st)) else transcreve(pdf, sup + segs, cfg['ancora'], tuple(cfg.get('corte', [])) + tuple(cfg.get('fim', [])) + tuple(cfg.get('apagar', [])),
                              cfg.get('alternativas', 5), ocr=id(pdf) in _OCR, em_ordem=_TEXTO_EM_ORDEM,
                              na_coluna=bool(cfg.get('linha_na_coluna')), num_topo=_NUM_TOPO)
            g = gab.get(n)
            if sem_gab and g in (None, ''):
                g = 'X' if pre.get(n) == 'X' else None
            area_q = cfg['area'](n) if cfg.get('area_do_gabarito') else (secao or cfg['area'](n))
            if cfg.get('area_da_materia') and (cls_anterior.get(n) or {}).get('materia'):
                # caderno sem títulos de matéria: a área do simulado vem da matéria já classificada da questão
                area_q = NOME_MATERIA.get(cls_anterior[n]['materia'], area_q)
            questoes[n] = {
                'n': n, 'area': area_q, 'gab': g,
                'paginas': sorted({p + 1 for p, _ in segs}), 'caderno': cad['arquivo'],
                'texto': texto(pdf, sup + segs),
                'print': f'q/{n:03d}.webp', 'larg': img.width, 'alt': img.height,
            }
            if sem_gab and g is None and pre.get(n) in tuple('ABCDE'):
                questoes[n]['gab_preliminar'] = pre[n]
            if cfg.get('texto_ocr_print') and not so_texto:
                questoes[n]['texto'] = ocr_imagem(img)
            if cfg.get('troca_texto'):   # caractere usado no PDF no lugar do espaço (ex.: "¬" na Fuvest 2026)
                questoes[n]['texto'] = troca(questoes[n]['texto'], cfg['troca_texto'])
                if estr:
                    estr = troca(estr, cfg['troca_texto'])
                    estr['enun'] = [b for b in estr.get('enun', []) if not isinstance(b, dict) or str(b.get('t', 'x')).strip()]
            if estr:
                questoes[n]['transcricao'] = tira_linha_da_materia(estr)
            elif os.environ.get('MOTIVOS'):
                from transcreve import MOTIVO
                print('  sem texto', n, MOTIVO.get('ultimo'))
    if avisos_cor:
        raise CorForaDaFaixa('prova.json não foi gravado. Conferir à mão:\n  ' + '\n  '.join(avisos_cor))
    esperado = cfg['total'] if 'total' in cfg else cfg['total_de'](pasta)
    for n in range(1, esperado + 1):
        if n not in questoes:
            relatorio['faltando'].append(n)
        elif questoes[n]['gab'] in (None, ''):
            if not sem_gab:
                relatorio['sem_gabarito'].append(n)
        elif questoes[n]['gab'] == 'X':
            relatorio['anuladas'].append(n)
    for n in cfg.get('excluir', {}):
        # print que não fica fiel (emenda de colunas/faixas que parte fórmula, tabela ou figura), conferido: fica fora
        # do site até ser refeito à mão ("na dúvida, não entra")
        if n in questoes:
            questoes.pop(n)
            relatorio.setdefault('recorte_imperfeito', []).append(n)
            if n in relatorio['faltando']:
                relatorio['faltando'].remove(n)
    validas = [q for q in questoes.values() if q['gab'] in tuple('ABCDE') or (sem_gab and q['gab'] is None)]
    numeros_do_caderno(cads, validas)
    for q in validas:
        h = hashlib.sha1(f"{man['arquivos'][q['caderno']]['sha256']}:{q['n']}".encode()).hexdigest()[:8]
        q['id'] = 'P' + h
    prova = {
        'id': pid, 'catalogoId': cfg['catalogo'], 'escola': cfg['escola'], 'ano': cfg['ano'], 'fase': cfg.get('fase', ''),
        'titulo': cfg['titulo'], 'banca': cfg.get('banca', ''), 'total_oficial': esperado,
        'duracao_horas': cfg.get('duracao_horas'),
        'alternativas': cfg.get('alternativas', 5),
        'fontes': {k: v['url'] for k, v in man['arquivos'].items()},
        # de onde o arquivo foi baixado, quando não foi da página oficial (registro para o dono; o site mostra 'fontes')
        **({'origem': {k: v['origem'] for k, v in man['arquivos'].items() if v.get('origem')}} if any(v.get('origem') for v in man['arquivos'].values()) else {}),
        'nota': cfg.get('nota', ''),
        'questoes': sorted(validas, key=lambda q: q['n']),
        'fora': {k: sorted(set(v)) for k, v in relatorio.items() if v},
    }
    # classificação já feita (matéria, tema, conteúdo, nível) sobrevive a um novo recorte: o id é estável
    if (destino / 'prova.json').exists():
        antes = {q['id']: q for q in json.loads((destino / 'prova.json').read_text()).get('questoes', []) if q.get('id')}
        for q in prova['questoes']:
            for k in ('materia', 'tema', 'conteudo', 'nivel'):
                if k in antes.get(q['id'], {}):
                    q[k] = antes[q['id']][k]
    if so_texto:   # a lista de fora (anuladas etc.) é a da rodada completa anterior
        prova['fora'] = json.loads((destino / 'prova.json').read_text()).get('fora', {})
    if not so_texto:
        shutil.rmtree(destino / 'q', ignore_errors=True)
        pasta_q.rename(destino / 'q')
    (destino / 'prova.json').write_text(json.dumps(prova, ensure_ascii=False, indent=1) + '\n')
    return prova


if __name__ == '__main__':
    ids = [a for a in sys.argv[1:] if not a.startswith('--')]
    for pid in ids:
        p = processa(pid, amostra='--amostra' in sys.argv, so_texto='--so-texto' in sys.argv)
        nt = sum(1 for q in p['questoes'] if q.get('transcricao'))
        print(f"{pid}: {len(p['questoes'])} de {p['total_oficial']} válidas · {nt} em texto · fora: {p['fora']}")
