"""Decide, para cada print lido (ocr.jsonl), como esconder o número da questão fora do simulado.
  cab  -> "QUESTÃO 12" numa linha só (com traço/enfeite): cortar o topo até o meio do vão branco abaixo
  tampa -> número junto do texto ("12. Leia", "QUESTÃO 12 – texto"): cobrir só o número (e a palavra QUESTÃO)
Só age quando acha a palavra QUESTÃO no topo, ou quando o número lido no começo bate com o número da questão.
Uso: python3 classifica.py <app> <ocr.jsonl> <saida.json>"""
import sys, os, json, re
from PIL import Image

APP, OCR, SAIDA = sys.argv[1:4]
QUEST = re.compile(r'(?i)(quest[aãàâ]o|questao)[\d.:ºª\-–]*')   # só a palavra no singular (fullmatch)
PLURAL = re.compile(r'QUEST[ÕO]ES')   # faixa da matéria, em maiúsculas
NUMERO = re.compile(r'(?i)(n[ºo°.]*|\d{1,3}[.:ºª)\-–]*|[\-–—.:)|]+)')
INSTRUCAO = re.compile(r'(?i)(quest|respond|instru)')
FORA = ('uerj-',)
FORA_ARQ = {'provas/ufjf-pism3-2023/q/012.webp', 'provas/ufpr-2025/q/062.webp', 'provas/saocamilo-2023-2/q/006.webp'}   # formato irregular (número grande separado, avisos e títulos em cima): fica como está
NUMT = re.compile(r'^[(\[]?0*(\d{1,3})[.)\]\-–:°ºª]*$')
PALAVRA = re.compile(r'[a-zà-ú]{3,}')

def mapa_n():
    out = {}
    for m in ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs']:
        b = json.load(open(os.path.join(APP, f'public/conteudo/{m}/banco.json'), encoding='utf8'))
        b = b['banco'] if isinstance(b, dict) else b
        for q in b:
            if q.get('print') and q.get('n'):
                out[q['print']] = str(q['n'])
    return out

def branca(px, w, y):
    for x in range(w):
        if min(px[x, y]) < 235:
            return False
    return True

def tinta_linha(px, w, y):
    n = 0
    for x in range(w):
        r, g, b = px[x, y]
        if min(r, g, b) < 150 and not (b - r > 40):
            n += 1
            if n > 1:
                return True
    return False

def main():
    ns = mapa_n()
    res = {}; cont = {'cab': 0, 'tampa': 0, 'nada': 0, 'erro': 0}
    for l in open(OCR):
        r = json.loads(l)
        p = r['p']
        if p.split('/')[1].startswith(FORA) or p in FORA_ARQ:
            cont['nada'] += 1; continue
        if 'ws' not in r:
            cont['erro'] += 1; continue
        w, h = r['w'], r['h']
        ws = [x for x in r['ws'] if x[2] < 70]
        if not ws:
            cont['nada'] += 1; continue
        topo = min(x[2] for x in ws)
        alt = max(8, min(x[4] for x in ws if x[2] == topo))
        linha = sorted([x for x in ws if abs(x[2] - topo) < max(10, alt * 0.8)], key=lambda x: x[1])
        faixa = any(PLURAL.search(x[0]) for x in linha)
        if faixa:
            # faixa da matéria ("BIOLOGIA - QUESTÕES DE 16 A 30"): o número está na linha de baixo
            resto = [x for x in r['ws'] if x[2] > topo + alt and x[2] < 110]
            if not resto:
                cont['nada'] += 1; continue
            topo = min(x[2] for x in resto)
            alt = max(8, min(x[4] for x in resto if x[2] == topo))
            linha = sorted([x for x in resto if abs(x[2] - topo) < max(10, alt * 0.8)], key=lambda x: x[1])
        n = ns.get(p, '').lstrip('0')
        caixa = None; tipo = None
        iq = next((i for i, x in enumerate(linha[:2]) if QUEST.fullmatch(x[0].strip('|[]()'))), None)
        if iq == 1 and not re.match(r'^\d{1,3}\s*[ªºa°.]?$', linha[0][0]) and re.search(r'[A-Za-zÀ-ú]', linha[0][0]):
            iq = None   # "questão" no meio da frase (enfeite sem letras antes, como o quadradinho da São Camilo, não conta)
        if iq is not None:
            q = linha[iq]
            ate = q
            j = iq + 1
            while j < len(linha) and j <= iq + 4:
                nx = linha[j]
                if nx[1] < ate[1] + ate[3] - 2 and nx is not ate:
                    j += 1; continue   # sobreposto (barra colorida lida como palavra)
                gap = nx[1] - (ate[1] + ate[3])
                if gap < 6 * q[4] and NUMERO.fullmatch(nx[0]):
                    ate = nx; j += 1
                else:
                    break
            ini = q
            if iq > 0 and not re.search(r'[A-Za-zÀ-ú0-9]', linha[0][0]):
                pass   # enfeite: fica fora da caixa (o corte leva junto)
            elif iq > 0 and re.match(r'^\d{1,3}\s*[ªºa°.]?$', linha[iq - 1][0]):   # "35ª QUESTÃO"
                ini = linha[iq - 1]
            # número que a leitura não viu (branco em caixa colorida, FAMERP): segue pela imagem enquanto houver bloco
            # colorido colado, até 4 alturas da linha
            imx = Image.open(os.path.join(APP, 'conteudo-fonte', p)).convert('RGB'); pxx = imx.load()
            ya, yb = max(0, q[2]), min(h, q[2] + q[4])
            xr = ate[1] + ate[3]; lim = min(w, xr + 4 * q[4]); x = xr; vazio = 0; fimx = xr
            while x < lim:
                cheia = sum(1 for yy in range(ya, yb) if max(pxx[x, yy]) - min(pxx[x, yy]) > 40 and min(pxx[x, yy]) < 200)
                if cheia > 0.6 * (yb - ya):
                    fimx = x; vazio = 0
                else:
                    vazio += 1
                    if vazio > 0.8 * q[4]: break
                x += 1
            if fimx > xr + 3:
                ate = [ate[0], ate[1], ate[2], fimx - ate[1] + 4, ate[4] + 3] + list(ate[5:])
            resto = [x for x in linha if x is not q and x is not ate and x is not ini and x[1] > ate[1] + ate[3]]
            if any(PALAVRA.search(x[0]) for x in resto):
                tipo = 'tampa'
            else:
                tipo = 'cab'
            caixa = [min(ini[1], q[1], ate[1]), min(ini[2], q[2], ate[2]), ate[1] + ate[3], max(ini[2] + ini[4], q[2] + q[4], ate[2] + ate[4])]
        else:
            x = linha[0]
            mm = NUMT.match(x[0])
            # número igual ao da questão, ou numeração da página da prova com sinal depois ("15.", "1)", "[1]"),
            # bem no começo da 1ª linha
            pontuado = bool(re.search(r'[.)\]:\-–°ºª]$', x[0]))
            # nunca dentro de instrução ("responda às questões 9 e 10") e só na 1ª faixa de tinta do print
            instr = False
            im0 = Image.open(os.path.join(APP, 'conteudo-fonte', p)).convert('RGB'); px0 = im0.load()
            y0f = 0
            while y0f < min(h, 200) and branca(px0, w, y0f):
                y0f += 1
            na1 = faixa or x[2] - y0f < max(10, x[4])
            if mm and not instr and na1 and x[1] < 0.15 * w and ((n and mm.group(1) == n) or (pontuado and x[1] < 0.08 * w and x[2] < 40)):
                tipo = 'tampa'
                fim = x
                if len(linha) > 1 and re.fullmatch(r'[\-–—.:)|]+', linha[1][0]) and linha[1][1] - (x[1] + x[3]) < 2 * x[4]:
                    fim = linha[1]   # "57 - O fogo": o traço vai junto
                caixa = [x[1], x[2], fim[1] + fim[3], max(x[2] + x[4], fim[2] + fim[4])]
        if not tipo:
            cont['nada'] += 1; continue
        if tipo == 'cab':
            # corta no meio do vão branco abaixo da linha do cabeçalho (medido na imagem)
            im = Image.open(os.path.join(APP, 'conteudo-fonte', p)).convert('RGB'); px = im.load()
            y = caixa[3]
            lim = min(h - 1, caixa[3] + 80)
            while y < lim and not branca(px, w, y):   # termina a linha do cabeçalho (traço, faixa colorida)
                y += 1
            a = y
            while y < lim and branca(px, w, y):
                y += 1
            corte = (a + y) // 2
            # nada do enunciado pode ficar acima do corte
            cab_ids = {id(q), id(ate), id(ini)} if iq is not None else set()
            dentro = [x for x in r['ws'] if id(x) not in cab_ids and x[2] + x[4] * 0.5 < corte and x[2] > min(caixa[1], 999) + 2 and PALAVRA.search(x[0])]
            if y >= lim or y - a < 3 or dentro:
                tipo = 'tampa'   # sem vão claro ou com texto: só cobre
            else:
                res[p] = {'cw': round(corte / w, 5), 'ch': round(corte / h, 5)}
                cont['cab'] += 1
                continue
        pad = 3
        x0 = max(0, caixa[0] - pad); y0 = max(0, caixa[1] - pad)
        x1 = min(w, caixa[2] + pad + 2); y1 = min(h, caixa[3] + pad)
        # não desce sobre a linha de baixo do texto
        abaixo = [x[2] for x in r['ws'] if x[2] > caixa[1] + (caixa[3] - caixa[1]) * 0.6 and x[1] < caixa[2] + 40]
        if abaixo:
            y1 = min(y1, min(abaixo) - 1)
        # não encosta na palavra seguinte da linha
        seg = [x for x in linha if x[1] > caixa[2]]
        if seg:
            x1 = min(x1, seg[0][1] - 1)
        ent = {'m': [round(x0 / w, 5), round(y0 / h, 5), round(x1 / w, 5), round(y1 / h, 5)]}
        # cor do papel sob o número (faixa cinza, pílula colorida): a cor mais comum dentro da caixa; branco = sem cor
        im = Image.open(os.path.join(APP, 'conteudo-fonte', p)).convert('RGB'); px = im.load()
        cores = {}
        for xx in range(x0, max(x0 + 1, x1)):
            for yy in range(y0, max(y0 + 1, y1)):
                c = tuple(v // 8 * 8 for v in px[min(xx, w - 1), min(yy, h - 1)]); cores[c] = cores.get(c, 0) + 1
        ordem = sorted(cores, key=cores.get, reverse=True)
        cor = ordem[0]
        borda = [px[min(xx, w - 1), min(yy, h - 1)] for yy in range(y0, max(y0 + 1, y1)) for xx in (x0 + 1, max(x0 + 1, x1 - 2))]
        borda_escura = sum(1 for c in borda if max(c) < 70) > 0.6 * max(1, len(borda))
        if max(cor) < 70 and len(ordem) > 1 and not borda_escura:
            seg2 = next((c for c in ordem[1:] if max(c) >= 70), None)
            if seg2 and cores[seg2] > 0.15 * sum(cores.values()):
                cor = seg2
        if min(cor) < 240:
            # a tampa não passa da pílula: encolhe até onde há pixel não branco
            perto = lambda c: sum(abs(a - b) for a, b in zip(c, cor)) < 40
            xs = [xx for xx in range(x0, max(x0 + 1, x1)) if sum(1 for yy in range(y0, max(y0 + 1, y1)) if min(px[min(xx, w - 1), min(yy, h - 1)]) < 235) >= 2]
            ys = [yy for yy in range(y0, max(y0 + 1, y1)) if sum(1 for xx in range(x0, max(x0 + 1, x1)) if perto(px[min(xx, w - 1), min(yy, h - 1)])) >= 3]
            if xs and ys:
                x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
                ent['m'] = [round(x0 / w, 5), round(y0 / h, 5), round(x1 / w, 5), round(y1 / h, 5)]
            ent['f'] = '#%02X%02X%02X' % tuple(min(255, v + 4) for v in cor)
        res[p] = ent
        cont['tampa'] += 1
    json.dump(res, open(SAIDA, 'w'), separators=(',', ':'), sort_keys=True)
    print(cont)

main()
