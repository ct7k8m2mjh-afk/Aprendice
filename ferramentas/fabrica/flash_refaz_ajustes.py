#!/usr/bin/env python3
"""Ajustes mecânicos pedidos pela coordenação depois da conferência no cartão novo (16/12/2026), sobre final/<m>.json:
- tira de `aceita` a forma repetida a menos de acento ou maiúscula (o corretor já tolera acento; fica a forma acentuada);
- tira de `quase` a resposta certa de outro cartão da matéria (um quase não pode ser a resposta de outro cartão);
- aspas retas da pergunta viram curvas.
Cada mudança fica registrada em final/<m>.json, campo `ajustes`."""
import json, os, re, sys, unicodedata
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'fabrica_saida', 'conteudo', 'flash-refaz', 'final')


def sa(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn').strip()


def curvas(s):
    out, aberta = [], True
    for i, ch in enumerate(s):
        if ch == '"':
            out.append('“' if aberta else '”')
            aberta = not aberta
        elif ch == "'":
            a, d = s[i - 1] if i else ' ', s[i + 1] if i + 1 < len(s) else ' '
            out.append('’' if (a.isalnum() and d.isalnum()) or not (a.isspace() or a in '(“[') else '‘')
        else:
            out.append(ch)
    return ''.join(out)


def nao_ascii(s):
    return sum(1 for c in s if ord(c) > 127)


for m in sys.argv[1:]:
    f = os.path.join(P, m + '.json')
    d = json.load(open(f, encoding='utf-8'))
    aj = d.setdefault('ajustes', [])
    versos = {sa(c['verso']): c['id'] for c in d['cartoes']}
    for c in d['cartoes']:
        # aceita: uma forma por chave sem acento; fica a com mais acentos (e o verso conta como já presente)
        chave_v = sa(c['verso'])
        melhor = {}
        for x in c.get('aceita', []):
            k = sa(x)
            if k == chave_v:
                continue
            if k not in melhor or nao_ascii(x) > nao_ascii(melhor[k]):
                melhor[k] = x
        nova = [x for x in c.get('aceita', []) if sa(x) != chave_v and melhor.get(sa(x)) == x]
        nova = list(dict.fromkeys(nova))
        if nova != c.get('aceita', []):
            aj.append({'id': c['id'], 'campo': 'aceita', 'tirado': [x for x in c['aceita'] if x not in nova],
                       'motivo': 'forma repetida a menos de acento/maiúscula (o corretor tolera)'})
            c['aceita'] = nova
        q = [x for x in c.get('quase', []) if versos.get(sa(x), c['id']) == c['id']]
        if q != c.get('quase', []):
            aj.append({'id': c['id'], 'campo': 'quase', 'tirado': [x for x in c['quase'] if x not in q],
                       'motivo': 'é a resposta certa de outro cartão'})
            c['quase'] = q
        fr = curvas(c['frente'])
        if fr != c['frente']:
            aj.append({'id': c['id'], 'campo': 'frente', 'antes': c['frente'], 'motivo': 'aspas curvas'})
            c['frente'] = fr
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    from collections import Counter
    print(m, dict(Counter(a['campo'] for a in aj)))
