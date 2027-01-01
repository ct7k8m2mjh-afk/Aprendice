#!/usr/bin/env python3
"""Aplica em final/<m>.json a revisão pedagógica (ramo flash-revisao-pedagogica, 17/12/2026): os cartões novos de
s8-pedagogica/<G>.json com as correções da lente de fatos (s8-pedagogica/fatos-<G>.json). O dic_extra vai para
final/<m>-dic-extra.json (Bio, Quí, Mat, Por) ou para final/<m>-dic.json (as outras). Registra tudo em `ajustes`."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import conteudo_api as C
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'fabrica_saida', 'conteudo', 'flash-refaz')
CAMPOS = ('frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum', 'fonte')
ANTIGAS = ('bio', 'qui', 'mat', 'por')
finais, dics, pend = {}, {}, []
for g in ('cn', 'his', 'lg', 'gf'):
    novos = {x['id']: x for x in json.load(open(f'{P}/s8-pedagogica/{g}.json'))}
    ver = {x['id']: x for x in json.load(open(f'{P}/s8-pedagogica/fatos-{g}.json'))}
    for i, x in novos.items():
        m = i.split('-')[0]
        if m not in finais:
            finais[m] = json.load(open(f'{P}/final/{m}.json'))
        c = next(c for c in finais[m]['cartoes'] if c['id'] == i)
        antes = {k: c.get(k) for k in CAMPOS}
        v = ver.get(i)
        if v is None or v['veredito'] == 'remover':
            pend.append((i, v and v.get('motivo')))
            continue
        for k in CAMPOS:
            if k in x and x[k] is not None:
                c[k] = x[k]
        if v['veredito'] == 'corrigir':
            c['_k'] = 'flash'
            C.aplica(c, [y for y in v.get('correcoes', []) if y['campo'] in CAMPOS], [c['sub']], [], 'fatos4')
            c.pop('_k', None)
            c.pop('_hist', None)
        if x.get('dic_extra'):
            dics.setdefault(m, []).extend(x['dic_extra'])
        finais[m].setdefault('ajustes', []).append({'id': i, 'campo': 'cartao', 'antes': antes,
                                                    'motivo': 'revisão pedagógica: ' + x.get('o_que_mudou', '')})
for m, d in finais.items():
    json.dump(d, open(f'{P}/final/{m}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for m, extra in dics.items():
    f = f'{P}/final/{m}-dic-extra.json' if m in ANTIGAS else f'{P}/final/{m}-dic.json'
    atual = json.load(open(f)) if os.path.exists(f) else []
    termos = {v['termo'] for v in atual}
    atual += [{'termo': v['termo'], 'formas': v['formas'], 'def': v.get('def', ''), 'fonte': v.get('fonte', 'revisão pedagógica')}
              for v in extra if v['termo'] not in termos]
    json.dump(atual, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('aplicados:', {m: len(d['cartoes']) for m, d in finais.items()}, '· dic:', {m: len(v) for m, v in dics.items()}, '· pendentes:', pend)
