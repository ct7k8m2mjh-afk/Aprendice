#!/usr/bin/env python3
"""Aplica em final/<m>.json os cartões de resposta longa refeitos (s7-longo/<G>.json, escritor) com as correções da lente
de fatos (s7-longo/fatos-<G>.json). Pedido da coordenação, 16/12/2026. Registra cada mudança em `ajustes`."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import conteudo_api as C
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'fabrica_saida', 'conteudo', 'flash-refaz')
CAMPOS = ('frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum', 'fonte')
finais = {}
pend = []
for g in ('cn', 'lg', 'ch'):
    esc = {x['id']: x for x in json.load(open(f'{P}/s7-longo/{g}.json')) if x['decisao'] == 'refazer'}
    ver = {x['id']: x for x in json.load(open(f'{P}/s7-longo/fatos-{g}.json'))}
    for i, x in esc.items():
        m = i.split('-')[0]
        if m not in finais:
            finais[m] = json.load(open(f'{P}/final/{m}.json'))
        c = next(c for c in finais[m]['cartoes'] if c['id'] == i)
        antes = {k: c.get(k) for k in CAMPOS}
        v = ver.get(i)
        if v is None or v['veredito'] == 'remover':
            pend.append((i, v and v['motivo']))
            continue
        for k in CAMPOS:
            c[k] = x[k]
        if v['veredito'] == 'corrigir':
            c['_k'] = 'flash'
            C.aplica(c, [y for y in v['correcoes'] if y['campo'] in CAMPOS], [c['sub']], [], 'fatos3')
            c.pop('_k', None)
            c.pop('_hist', None)
        finais[m].setdefault('ajustes', []).append({'id': i, 'campo': 'cartao', 'antes': antes,
                                                    'motivo': 'resposta longa refeita (escritor + lente de fatos)'})
for m, d in finais.items():
    json.dump(d, open(f'{P}/final/{m}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('aplicados em', sorted(finais), '· pendentes (remover/sem veredito):', pend)
