#!/usr/bin/env python3
"""Capas das matérias, ícone da matéria e arte do Treino geral (comando 32 do dono, 06/11/2026).

Fonte oficial: docs/capas/<matéria>/<PEÇA>.png (objetos com transparência, originais do Drive do dono, intactos).
As capas montadas pelo dono (REF-CLARO.png, REF-ESCURO.png; Biologia: REFERENCIA-PRINCIPAL.png) são a referência:
cada capa do site é REMONTADA aqui a partir das peças, na posição e no tamanho em que aparecem na referência
(medidos sobre a REF de 2172 x 724 px; o claro e o escuro usam a mesma montagem e mudam só o fundo).

Saída (public/conteudo/capas/, gerada no build; nada disto é versionado):
  (em public/conteudo/revisao/: <m>-<peça>.webp, as peças soltas dos cartazes da aba Revisão; ver PECAS_REVISAO)
  <m>.webp           objetos da capa, recortados na caixa que ocupam, com transparência (o fundo é o "fundo suave"
                     da paleta, posto pelo CSS: no claro e no escuro);
  ic-<m>.webp        ícone da matéria (cartões "Suas matérias", "Hora de revisar", desempenho): uma peça ou um grupo,
                     enquadrado para caber inteiro no círculo claro (mesma regra dos ícones de tema);
  treino-geral.webp  arte do Treino geral de todas as matérias (Início): peças de várias matérias juntas.
  tg-<m>-claro.webp, tg-<m>-escuro.webp
                     arte do cartão "Treino geral de <matéria>" na página da matéria (dono, 10/11/2026): a ilustração
                     exclusiva de cada matéria, uma para o tema claro e outra para o escuro (docs/capas/treino-geral/<m>/),
                     com a transparência recortada e os pontinhos soltos do recorte apagados; sem sombra acrescentada.
E src/dados/capas.ts (versionado): onde a arte fica dentro da faixa da capa, em frações da REF.

Só usa pillow e numpy (o build da Vercel instala pillow, numpy e scipy).
Uso direto (conferência): python3 scripts/capas.py <saida>  -> grava os WebP e uma prancha.
"""
import json, os, sys
from io import BytesIO

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(AQUI)
RAIZ = os.path.dirname(APP)
PASTA = os.path.join(RAIZ, 'docs', 'capas')
sys.path.insert(0, AQUI)
from icones_tema import PASTAS, enquadra  # noqa: E402  (mesmo enquadramento no círculo dos ícones de tema)

REF_W, REF_H = 2172, 724
ESCALA_CAPA = 0.7   # a capa sai com 70% da REF (objetos com ~500 px de altura: nítidos até ~2x num cartão de 280 px)
QUALIDADE = 82
ALFA_RUIDO = 8      # alfa até isto é ruído do recorte (some); vidro e sombra de contato continuam translúcidos

# Montagem de cada capa, de trás para a frente: peça, x, y (canto da caixa do objeto), altura e espelho, em px da REF.
CAPAS = {
    'bio': [('FOLHA', 1570, 60, 460, True), ('MICROSCOPIO', 1603, 14, 674, False), ('CELULA', 1437, 226, 230, False)],
    'qui': [('FRASCO', 1285, 59, 606, False), ('MOLECULA', 1572, 47, 398, False)],
    'mat': [('PIRAMIDE', 1429, 214, 352, False), ('COMPASSO', 1730, 24, 554, False), ('CUBO', 1268, 342, 292, False),
            ('ESFERA', 1628, 400, 262, False)],
    'por': [('PILHA-DE-LIVROS', 1199, 61, 412, False), ('LIVRO-ROXO', 1303, 243, 368, False), ('CANETA', 1770, 231, 421, False)],
    'fis': [('IMA', 1890, 288, 232, False), ('SEM-NOME-e792b5e0', 1323, 131, 502, False), ('LAMPADA', 1218, 236, 348, False)],
    'geo': [('GLOBO-TERRA', 1260, 18, 696, False), ('MONTANHAS', 1708, 230, 362, False), ('BUSSOLA', 1585, 442, 276, False)],
    'his': [('COLUNA-ANTIGA', 1630, 22, 582, False), ('AMPULHETA', 1384, 122, 506, False), ('PERGAMINHO', 1556, 486, 196, False)],
    'ing': [('LIVRO-VERMELHO', 1262, 330, 362, False), ('BALAO-VERMELHO', 1370, 43, 324, False), ('BALAO-ROSE', 1588, 92, 276, False),
            ('BANDEIRA-USA', 1900, 128, 280, False)],
    'fs': [('BALANCA', 1518, 26, 552, False), ('BONECOS', 1708, 382, 284, False), ('CORUJA', 1191, 174, 490, False)],
}

# Sombra de contato no chão (medida nas REF claras, comando 32: o dono pediu sombra e posição iguais às referências).
# As peças trazem só a sombra própria colada no objeto; a REF tem, além dela, uma sombra suave no chão, deslocada
# para a direita (luz do alto à esquerda). Ela é desenhada por peça apoiada no chão: elipse sob a base, desfocada,
# em preto translúcido (escurece o fundo suave por multiplicação; no escuro fica naturalmente discreta, como na REF
# escura). Medidas em fração da largura da base da peça: dx/dy = centro, rx/ry = raios, sigma = desfoque, op = opacidade.
# dono, 09/11/2026: sem nenhuma sombra acrescentada nos ícones e capas (as peças ficam só com o que o PNG original traz)
SEM_SOMBRA = True
SOMBRA = {'dx': 0.15, 'dy': -0.02, 'rx': 0.62, 'ry': 0.06, 'sigma': 0.06, 'op': 0.38}
# História: na REF a luz vem da direita e a sombra de chão vai para a esquerda, atrás da base da ampulheta
SOMBRA_MATERIA = {'his': {'dx': -0.16, 'sigma': 0.09, 'op': 0.3}}
# peças que flutuam ou ficam atrás de outra na REF: sem sombra de chão
SOLTAS = {('bio', 'CELULA'), ('bio', 'FOLHA'), ('qui', 'MOLECULA'), ('ing', 'BALAO-VERMELHO'), ('ing', 'BALAO-ROSE'),
          ('ing', 'BANDEIRA-USA')}

# Ícone da matéria (referência da aba principal: um objeto por matéria no círculo): as peças da capa que entram.
ICONE = {
    'bio': ['CELULA'], 'qui': ['FRASCO'], 'mat': ['PIRAMIDE', 'CUBO', 'ESFERA'], 'por': ['LIVRO-ROXO', 'CANETA'],
    'fis': ['LAMPADA'], 'geo': ['GLOBO-TERRA'], 'his': ['AMPULHETA'], 'ing': ['BALAO-VERMELHO', 'BALAO-ROSE'], 'fs': ['CORUJA'],
}

# Arte do Treino geral (todas as matérias), como na referência: livro aberto, folha, molécula e cubo.
# (matéria, peça, x, y, altura, espelho) numa tela de 1200 x 900, de trás para a frente.
TREINO = [('bio', 'FOLHA', 300, 0, 360, True), ('por', 'LIVRO-ROXO', 0, 300, 470, False),
          ('qui', 'MOLECULA', 640, 60, 400, False), ('mat', 'CUBO', 620, 500, 300, False)]

PASTA_DE = {m: p for p, m in PASTAS.items()}


def _peca(m, nome):
    from PIL import Image
    import numpy as np
    im = Image.open(os.path.join(PASTA, PASTA_DE[m], nome + '.png')).convert('RGBA')
    a = np.array(im)
    a[..., 3][a[..., 3] <= ALFA_RUIDO] = 0
    im = Image.fromarray(a, 'RGBA')
    caixa = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    return im.crop(caixa)


def _cola(tela, m, nome, x, y, alt, esp, k=1.0):
    from PIL import Image
    im = _peca(m, nome)
    if esp:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    h = max(1, round(alt * k))
    w = max(1, round(im.width * h / im.height))
    tela.alpha_composite(im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'), (round(x * k), round(y * k)))


def _sombra(tela, m, nome, x, y, alt, esp, k=1.0, sempre=False):
    """Sombra de contato da peça no chão, desenhada em `tela` (antes da peça). sempre: também nas peças que flutuam
    (ícone da matéria: na referência da aba principal todo objeto do círculo tem a sombra suave embaixo)."""
    if SEM_SOMBRA:
        return
    if (m, nome) in SOLTAS and not sempre:
        return
    import numpy as np
    from PIL import Image, ImageDraw, ImageFilter
    p = {**SOMBRA, **SOMBRA_MATERIA.get(m, {})}
    im = _peca(m, nome)
    if esp:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    esc = alt / im.height
    a = np.asarray(im.getchannel('A')) > 200
    linhas = np.nonzero(a.any(1))[0]
    yb = linhas.max()
    cols = np.nonzero(a[max(0, yb - max(2, a.shape[0] // 30)):yb + 1].any(0))[0]
    base_w = (cols.max() - cols.min()) * esc
    cx = x + (cols.min() + cols.max()) / 2 * esc + p['dx'] * base_w
    cy = y + yb * esc + p['dy'] * base_w
    base_w, cx, cy = float(base_w), float(cx), float(cy)
    rx, ry, sg = p['rx'] * base_w, max(1.5, p['ry'] * base_w), max(1.0, p['sigma'] * base_w)
    pad = int(3 * sg + 4)
    W, H = int(2 * (rx + pad)), int(2 * (ry + pad))
    camada = Image.new('L', (max(1, round(W * k)), max(1, round(H * k))), 0)
    ImageDraw.Draw(camada).ellipse([pad * k, pad * k, (W - pad) * k, (H - pad) * k], fill=round(255 * p['op']))
    camada = camada.filter(ImageFilter.GaussianBlur(sg * k))
    sombra = Image.new('RGBA', camada.size, (0, 0, 0, 0))
    sombra.putalpha(camada)
    tela.alpha_composite(sombra, (round((cx - W / 2) * k), round((cy - H / 2) * k)))


# Reflexo no vidro (dono, 29/11/2026: "sombra 100% realista de acordo com a geometria dos objetos ... mais parecida com
# um reflexo; imagine que a base onde eles estão é um vidro"). Cada peça é espelhada na linha do chão em que toca:
# a peça apoiada reflete a partir da própria base (o ponto de contato); a que flutua (SOLTAS) reflete abaixo do chão
# da cena (a base mais baixa das peças apoiadas), à mesma distância em que está acima dele, como num espelho. O reflexo
# some para baixo (REFLEXO_OP no contato, zero em REFLEXO_LEN da altura da peça) e é levemente desfocado (vidro).
# Uma sombra de contato fina e escura sob a base das peças apoiadas assenta o objeto no vidro.
REFLEXO = True
REFLEXO_OP = 0.32
REFLEXO_SAT = 0.45     # cor do reflexo: 45% da saturação do objeto (vidro fosco; dono, 29/11: "mais opacas e menos forte")
REFLEXO_LEN = 0.3
REFLEXO_BLUR = 0.8      # px (na escala da capa)
CONTATO_OP = 0.22


def _redim(m, nome, alt, esp, k):
    from PIL import Image
    im = _peca(m, nome)
    if esp:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    h = max(1, round(alt * k))
    w = max(1, round(im.width * h / im.height))
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')


def _base(im):
    """Linha (px, a partir do topo da peça) do ponto de contato: a última linha com desenho firme."""
    import numpy as np
    a = np.asarray(im.getchannel('A')) > 160
    linhas = np.nonzero(a.any(1))[0]
    return int(linhas.max()) if len(linhas) else im.height - 1


def _chao(m, k):
    """Chão da cena: a base mais baixa das peças apoiadas (px na escala k)."""
    ys = []
    for nome, x, y, alt, esp in CAPAS[m]:
        if (m, nome) in SOLTAS:
            continue
        ys.append(round(y * k) + _base(_redim(m, nome, alt, esp, k)))
    return max(ys) if ys else None


# Contato de cada peça com o vidro (vista uma a uma, dono 29/11/2026), em fração da altura da peça: as colunas cuja
# base fica até esta distância do ponto mais baixo encostam no vidro (base reta: cubo, frasco, livros, pés e bases);
# perto de 0: a peça toca num ponto só ou tem base redonda (esfera, frasco, lâmpada, ampulheta, globo, coruja):
# espelho reto no ponto mais baixo, sem deformar (dono, 29/11: "reflexo esticado, sem sentido"). O reflexo de cada coluna é espelhado na
# linha de contato daquela coluna; fora do contato a linha continua reta (o vidro), e o que está acima dela aparece
# abaixo, à mesma distância.
CONTATO = {
    ('mat', 'ESFERA'): 0.02, ('mat', 'COMPASSO'): 0.02, ('mat', 'CUBO'): 0.32, ('mat', 'PIRAMIDE'): 0.3,
    ('qui', 'FRASCO'): 0.02, ('bio', 'MICROSCOPIO'): 0.12, ('por', 'CANETA'): 0.02, ('por', 'PILHA-DE-LIVROS'): 0.3,
    ('por', 'LIVRO-ROXO'): 0.3, ('fis', 'IMA'): 0.02, ('fis', 'SEM-NOME-e792b5e0'): 0.3, ('fis', 'LAMPADA'): 0.02,
    ('geo', 'GLOBO-TERRA'): 0.02, ('geo', 'MONTANHAS'): 0.3, ('geo', 'BUSSOLA'): 0.02, ('his', 'COLUNA-ANTIGA'): 0.3,
    ('his', 'AMPULHETA'): 0.02, ('his', 'PERGAMINHO'): 0.3, ('ing', 'LIVRO-VERMELHO'): 0.3, ('fs', 'BALANCA'): 0.2,
    ('fs', 'BONECOS'): 0.3, ('fs', 'CORUJA'): 0.02,
}


def _linha_contato(al, tol):
    """Linha do vidro sob a peça, coluna a coluna (px a partir do topo): a base da coluna onde ela encosta; nas outras,
    o valor da coluna de contato mais próxima (o vidro é plano)."""
    import numpy as np
    H, W = al.shape
    tem = al.any(0)
    b = np.where(tem, H - 1 - np.argmax(al[::-1], 0), -1).astype(np.float32)
    ymax = b.max()
    toca = tem & (b >= ymax - max(2, tol * H))
    xs = np.nonzero(toca)[0]
    f = np.interp(np.arange(W), xs, b[xs]) if len(xs) else np.full(W, ymax)
    # suaviza o serrilhado da borda (média de 5 colunas) sem tirar a linha do contato
    if W > 5:
        f = np.convolve(np.pad(f, 2, mode='edge'), np.ones(5) / 5, mode='valid')
    return f


def _reflexo(tela, m, nome, x, y, alt, esp, k, chao):
    import numpy as np
    from PIL import Image, ImageFilter, ImageDraw
    im = _redim(m, nome, alt, esp, k)
    x0, y0 = round(x * k), round(y * k)
    a = np.asarray(im, dtype=np.float32)
    al = a[..., 3] > 160
    H, W = al.shape
    solta = (m, nome) in SOLTAS
    if solta:
        if chao is None:
            return
        f = np.full(W, float(chao - y0))          # flutua: o vidro é o chão da cena
    else:
        f = _linha_contato(al, CONTATO.get((m, nome), 0.25))
    L = max(8.0, REFLEXO_LEN * H)
    D = int(L + (f.max() - f.min()) + (0 if not solta else chao - y0 - f.min()) + 4)
    D = int(min(D, 3 * H))
    ref = np.zeros((int(f.max()) + D + 2, W, 4), np.float32)
    cols = np.arange(W)
    for d in range(D):
        src = np.round(f - d).astype(int)          # linha da peça d px acima do vidro
        dst = np.round(f + 1 + d).astype(int)      # sua imagem d px abaixo
        ok = (src >= 0) & (src < H) & (dst < ref.shape[0])
        if not ok.any():
            continue
        px = a[src[ok], cols[ok]].copy()
        cinza = px[:, :3] @ np.array([0.299, 0.587, 0.114], np.float32)
        px[:, :3] = cinza[:, None] + (px[:, :3] - cinza[:, None]) * REFLEXO_SAT
        px[:, 3] *= max(0.0, 1 - d / L) ** 1.6 * REFLEXO_OP
        ref[dst[ok], cols[ok]] = px
    img = Image.fromarray(ref.clip(0, 255).astype('uint8'), 'RGBA').filter(ImageFilter.GaussianBlur(REFLEXO_BLUR * k / 0.7))
    tela.alpha_composite(img, (x0, y0))
    if not solta:
        # sombra de contato: faixa fina e escura ao longo da linha onde a peça encosta no vidro
        tol = CONTATO.get((m, nome), 0.25)
        b = np.where(al.any(0), H - 1 - np.argmax(al[::-1], 0), -1)
        toca = al.any(0) & (b >= b.max() - max(2, tol * H))
        cam = Image.new('L', (W, H + 20), 0)
        dr = ImageDraw.Draw(cam)
        r = max(2.0, H * 0.012)
        for cx in np.nonzero(toca)[0][::2]:
            dr.ellipse([cx - r, f[cx] - r * 0.6, cx + r, f[cx] + r * 0.6], fill=round(255 * CONTATO_OP))
        cam = cam.filter(ImageFilter.GaussianBlur(r))
        som = Image.new('RGBA', cam.size, (0, 0, 0, 0))
        som.putalpha(cam)
        tela.alpha_composite(som, (x0, y0))


def _webp(img, q=QUALIDADE):
    b = BytesIO()
    img.save(b, 'WEBP', quality=q, alpha_quality=90, method=6)
    return b.getvalue()


def capa(m):
    """(bytes do WebP dos objetos, caixa em frações da REF: esquerda, topo, direita, base)."""
    from PIL import Image
    k = ESCALA_CAPA
    W, H = round(REF_W * k), round(REF_H * k)
    tela = Image.new('RGBA', (W, round(H * 1.6)), (0, 0, 0, 0))   # espaço embaixo para o reflexo
    if REFLEXO:
        chao = _chao(m, k)
        for nome, x, y, alt, esp in CAPAS[m]:
            _reflexo(tela, m, nome, x, y, alt, esp, k, chao)
    for nome, x, y, alt, esp in CAPAS[m]:
        _sombra(tela, m, nome, x, y, alt, esp, k)
        _cola(tela, m, nome, x, y, alt, esp, k)
    x0, y0, x1, y1 = tela.getchannel('A').getbbox()
    frac = [x0 / W, y0 / H, x1 / W, y1 / H]
    # com o reflexo a arte fica mais alta: se passar da base da faixa, encolhe (presa ao topo e à direita) até caber
    # (no máximo 12% menor: o resto do reflexo, já bem apagado, passa da borda da faixa, como o vidro que continua)
    if frac[3] > 0.99:
        e = max(0.6, (0.99 - frac[1]) / (frac[3] - frac[1]))
        frac = [frac[2] - (frac[2] - frac[0]) * e, frac[1], frac[2], frac[1] + (frac[3] - frac[1]) * e]
    return _webp(tela.crop((x0, y0, x1, y1))), tuple(round(v, 4) for v in frac)


def icone(m, lado=320):
    from PIL import Image
    tela = Image.new('RGBA', (REF_W, REF_H), (0, 0, 0, 0))
    for nome, x, y, alt, esp in CAPAS[m]:
        if nome in ICONE[m]:
            _sombra(tela, m, nome, x, y, alt, esp, sempre=True)
            _cola(tela, m, nome, x, y, alt, esp)
    return _webp(enquadra(tela.crop(tela.getchannel('A').getbbox()), lado), 84)


def treino_geral():
    from PIL import Image
    tela = Image.new('RGBA', (1200, 900), (0, 0, 0, 0))
    for m, nome, x, y, alt, esp in TREINO:
        _sombra(tela, m, nome, x, y, alt, esp)
        _cola(tela, m, nome, x, y, alt, esp)
    tela = tela.crop(tela.getchannel('A').getbbox())
    tela.thumbnail((720, 720), Image.LANCZOS)
    return _webp(tela)


PASTA_TG = os.path.join(PASTA, 'treino-geral')
TG_LARGURA = 680     # o cartão mostra a arte com até ~320 px de largura: nítida até ~2x
TG_ALFA = 40         # acima disto é desenho; o que fica abaixo e longe do desenho é ruído do recorte
TG_MARGEM = 6        # px (no original) de borda suave mantida em volta do desenho


TG_FEITAS = {}       # matéria -> (largura, altura) da arte clara gravada por gera()


def treino_materia(m, tema):
    """WebP da arte do Treino geral da matéria (docs/capas/treino-geral/<m>/<tema>.png) ou None se não houver PNG."""
    import numpy as np
    from PIL import Image
    from scipy import ndimage
    pasta = os.path.join(PASTA_TG, m)
    if not os.path.isdir(pasta):
        return None
    nomes = {f.lower(): f for f in os.listdir(pasta)}
    if tema + '.png' not in nomes:
        return None
    im = Image.open(os.path.join(pasta, nomes[tema + '.png'])).convert('RGBA')
    a = np.array(im)
    desenho = a[..., 3] > TG_ALFA
    perto = ndimage.binary_dilation(desenho, iterations=TG_MARGEM)
    a[..., 3][~perto | (a[..., 3] <= ALFA_RUIDO)] = 0
    im = Image.fromarray(a, 'RGBA')
    im = im.crop(Image.fromarray((desenho * 255).astype('uint8')).getbbox())
    if im.width > TG_LARGURA:
        h = round(im.height * TG_LARGURA / im.width)
        im = im.convert('RGBa').resize((TG_LARGURA, h), Image.LANCZOS).convert('RGBA')
    return _webp(im)


# Peças soltas dos cartazes da aba Revisão (maquete aprovada pelo dono, 03/12/2026): cada peça sai sozinha, no quadro
# do PNG original (recorte no que tem desenho, alfa > 0), com até 720 px no maior lado, em <destino>/revisao/<m>-<peça>.webp.
# A posição de cada uma dentro do cartaz mora em src/telas/Revisao.tsx (CARTAZES) e src/estilo/revisao.css.
PECAS_REVISAO = {
    'mat': {'compasso': 'COMPASSO', 'piramide': 'PIRAMIDE', 'esfera': 'ESFERA'},
    'por': {'maquina-de-escrever': 'MAQUINA-DE-ESCREVER', 'porta-tinta': 'PORTA-TINTA', 'caneta': 'CANETA'},
    'qui': {'frasco': 'FRASCO', 'cristal': 'CRISTAL', 'molecula': 'MOLECULA'},
    'bio': {'microscopio': 'MICROSCOPIO', 'borboleta': 'BORBOLETA', 'planta': 'PLANTA'},
    'fis': {'pendulo': 'SEM-NOME-e792b5e0', 'lampada': 'LAMPADA'},
    'his': {'coluna-antiga': 'COLUNA-ANTIGA', 'ampulheta': 'AMPULHETA'},
    'geo': {'globo-terra': 'GLOBO-TERRA', 'bussola': 'BUSSOLA'},
    'ing': {'balao-vermelho': 'BALAO-VERMELHO', 'balao-rose': 'BALAO-ROSE'},
    'fs': {'coruja': 'CORUJA', 'balanca': 'BALANCA'},
}
PECA_REVISAO_LADO = 560


def pecas_revisao(destino):
    """Grava as peças dos cartazes da Revisão em <destino>/revisao/ e devolve os nomes dos arquivos."""
    from PIL import Image
    pasta = os.path.join(destino, 'revisao')
    os.makedirs(pasta, exist_ok=True)
    feitos = []
    for m, pecas in PECAS_REVISAO.items():
        for nome, arq in pecas.items():
            im = Image.open(os.path.join(PASTA, PASTA_DE[m], arq + '.png')).convert('RGBA')
            im = im.crop(im.getbbox())
            im.thumbnail((PECA_REVISAO_LADO, PECA_REVISAO_LADO), Image.LANCZOS)
            alvo = f'{m}-{nome}.webp'
            with open(os.path.join(pasta, alvo), 'wb') as f:
                f.write(_webp(im))
            feitos.append(alvo)
    return feitos


def gera(destino):
    """Grava os WebP em <destino>/capas/ e devolve {m: caixa} (frações da REF)."""
    pasta = os.path.join(destino, 'capas')
    os.makedirs(pasta, exist_ok=True)
    caixas = {}
    for m in CAPAS:
        b, caixa = capa(m)
        caixas[m] = caixa
        with open(os.path.join(pasta, m + '.webp'), 'wb') as f:
            f.write(b)
        with open(os.path.join(pasta, 'ic-' + m + '.webp'), 'wb') as f:
            f.write(icone(m))
    with open(os.path.join(pasta, 'treino-geral.webp'), 'wb') as f:
        f.write(treino_geral())
    pecas_revisao(destino)
    for m in CAPAS:
        for tema in ('claro', 'escuro'):
            b = treino_materia(m, tema)
            alvo = os.path.join(pasta, f'tg-{m}-{tema}.webp')
            if b:
                with open(alvo, 'wb') as f:
                    f.write(b)
                if tema == 'claro':
                    from PIL import Image
                    TG_FEITAS[m] = Image.open(BytesIO(b)).size
            elif os.path.exists(alvo):
                os.remove(alvo)
    return caixas


def gera_ts(caixas):
    """src/dados/capas.ts: a caixa da arte dentro da faixa da capa (frações da REF, 3:1)."""
    alvo = os.path.join(APP, 'src', 'dados', 'capas.ts')
    with open(alvo, 'w', encoding='utf-8') as f:
        f.write('// Gerado por scripts/capas.py a partir de docs/capas/<matéria>/ (comando 32 do dono).\n')
        f.write('// Caixa ocupada pelos objetos na capa de referência (2172 x 724, 3:1), em frações: esquerda, topo, direita, base.\n')
        f.write('export const CAIXA_CAPA: Record<string, readonly [number, number, number, number]> = '
                + json.dumps({m: list(c) for m, c in sorted(caixas.items())}) + ';\n')
        f.write('// Arte do cartão "Treino geral de <matéria>" (docs/capas/treino-geral/<m>/): matérias que têm a arte, com\n'
                '// largura e altura do WebP (capas/tg-<m>-claro.webp e tg-<m>-escuro.webp). Matéria fora daqui: arte da matéria.\n')
        f.write('export const ARTE_TREINO: Record<string, readonly [number, number]> = '
                + json.dumps({m: list(v) for m, v in sorted(TG_FEITAS.items())}) + ';\n')


if __name__ == '__main__':
    from PIL import Image
    saida = sys.argv[1]
    cx = gera(saida)
    print(json.dumps(cx))
    for f in sorted(os.listdir(os.path.join(saida, 'capas'))):
        print(f, os.path.getsize(os.path.join(saida, 'capas', f)) // 1024, 'KB')
