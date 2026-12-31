"""Cartões e frases que entregavam a resposta (31/12/2026): aplica fabrica_saida/conteudo/flash-sem-entrega/mudancas.json.

  python3 ferramentas/fabrica/flash_sem_entrega.py            # aplica na fonte e grava antes-depois.json
O `antes` de cada item fica guardado na primeira aplicação; rodar de novo é seguro. Os ids não mudam.
Frases de Bio, Quí, Mat e Por vêm do protótipo (app-atual/, que não se altera): a frase nova fica em
app/conteudo-fonte/flash/<m>.json, campo `completar` ({id: {campos que mudam}}), e o converte.py a põe por cima."""
import json, os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
P = R + '/fabrica_saida/conteudo/flash-sem-entrega/'
le = lambda p: json.load(open(p, encoding='utf-8'))
def fonte(m): return f'{R}/app/conteudo-fonte/' + (f'flash/{m}.json' if m in ('bio', 'qui', 'mat', 'por') else f'materias/{m}.json')
def grava(p, d):
    velho = open(p, encoding='utf-8').read() if os.path.exists(p) else ''
    ind = 1
    for i in (1, 2, 4):
        if velho and json.dumps(json.loads(velho), ensure_ascii=False, indent=i).strip() == velho.strip(): ind = i
    open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=ind) + '\n')
def main():
    mud, pad = le(P + 'mudancas.json'), P + 'antes-depois.json'
    ad = le(pad) if os.path.exists(pad) else {}
    for m in sorted({k.split('-')[0] for k in {**mud['cartoes'], **mud['frases']}}):
        d = le(fonte(m)); por_id = {c['id']: c for c in d['flash'] + (d.get('flash_img') or d.get('flashImg') or [])}
        for k, novo in mud['cartoes'].items():
            if k.split('-')[0] != m: continue
            c = por_id[k]; ad.setdefault(k, {'antes': dict(c)}); c.clear(); c.update({**ad[k]['antes'], **novo}); ad[k]['depois'] = dict(c)
        proto = f'{R}/app-atual/{m}/dados.json'
        base = {f['id']: f for f in (le(proto) if m in ('bio', 'qui', 'mat', 'por') else d)['essencial']['completar']}
        for k, novo in mud['frases'].items():
            if k.split('-')[0] != m: continue
            f = base[k]; ad.setdefault(k, {'antes': dict(f)}); ad[k]['depois'] = {**ad[k]['antes'], **novo}
            if m in ('bio', 'qui', 'mat', 'por'): d.setdefault('completar', {})[k] = novo
            else: f.update(novo)
        grava(fonte(m), d)
    alt = R + '/app/src/dados/desenhos2d.json'; t = open(alt, encoding='utf-8').read(); des = json.loads(t)
    for k, a in mud['descricoes'].items():
        x = des[k]['alt']; ad.setdefault(k + ' (descrição)', {'antes': x})['depois'] = a
        t = t.replace(f'"{k}": {{ "alt": {json.dumps(x, ensure_ascii=False)} }}', f'"{k}": {{ "alt": {json.dumps(a, ensure_ascii=False)} }}')
    assert all(json.loads(t)[k]['alt'] == a for k, a in mud['descricoes'].items())
    open(alt, 'w', encoding='utf-8').write(t); grava(pad, ad); print(len(mud['cartoes']), 'cartões,', len(mud['frases']), 'frases,', len(mud['descricoes']), 'descrições')
if __name__ == '__main__': main()
