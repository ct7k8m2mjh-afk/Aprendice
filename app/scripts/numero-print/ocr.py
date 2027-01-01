"""Lê (Tesseract) o topo de cada print do banco e grava as palavras com a caixa de cada uma.
Uso: python3 ocr.py <app> <saida.jsonl>   (retoma: pula os prints já gravados)"""
import sys, os, json
from multiprocessing import Pool
from PIL import Image
import pytesseract

APP, SAIDA = sys.argv[1], sys.argv[2]
TOPO = 150

def le(p):
    arq = os.path.join(APP, 'conteudo-fonte', p)
    try:
        im = Image.open(arq).convert('L')
    except Exception:
        return {'p': p, 'erro': 1}
    try:
        return le2(p, im)
    except Exception as e:
        return {'p': p, 'erro': str(e)[:80]}

def le2(p, im):
    w, h = im.size
    top = im.crop((0, 0, w, min(h, TOPO)))
    # escala: texto do print com ~2x de ampliação, mas a imagem lida nunca passa de 1600 px de largura
    k = min(2.0, 1600 / w)
    d = pytesseract.image_to_data(top.resize((int(w * k), int(top.size[1] * k))), lang='por', config='--psm 6', output_type=pytesseract.Output.DICT, timeout=20)
    ws = []
    for i, t in enumerate(d['text']):
        t = t.strip()
        if not t:
            continue
        ws.append([t, round(d['left'][i] / k), round(d['top'][i] / k), round(d['width'][i] / k), round(d['height'][i] / k), d['line_num'][i], d['block_num'][i], int(float(d['conf'][i]))])
    return {'p': p, 'w': w, 'h': h, 'ws': ws}

def main():
    feitos = set()
    if os.path.exists(SAIDA):
        for l in open(SAIDA):
            try:
                feitos.add(json.loads(l)['p'])
            except Exception:
                pass
    prints = []
    vistos = set()
    for m in ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs']:
        b = json.load(open(os.path.join(APP, f'public/conteudo/{m}/banco.json'), encoding='utf8'))
        b = b['banco'] if isinstance(b, dict) else b
        for q in b:
            p = q.get('print')
            if p and p not in vistos and p not in feitos and os.path.exists(os.path.join(APP, 'conteudo-fonte', p)):
                vistos.add(p)
                prints.append(p)
    print('faltam', len(prints), flush=True)
    with open(SAIDA, 'a') as f, Pool(4) as pool:
        for i, r in enumerate(pool.imap_unordered(le, prints, chunksize=8)):
            f.write(json.dumps(r, ensure_ascii=False) + '\n')
            if i % 100 == 0:
                f.flush()
                print(i, flush=True)
    print('fim', flush=True)

main()
