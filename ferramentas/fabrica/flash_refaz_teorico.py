#!/usr/bin/env python3
"""Flashcards só de conteúdo teórico (dono, 17/12/2026): passos locais do s9-teorico, entre as lentes (agentes).
  cego G      -> cego-entrada-G.json (só as perguntas dos refeitos)
  fatos G     -> fatos-entrada-G.json (refeitos + leitura cega)
  didatica G  -> aplica fatos-G.json e grava didatica-entrada-G.json
  fatos2 G    -> aplica didatica-G.json e grava fatos2-entrada-G.json
  final G     -> aplica fatos2-G.json e grava os cartões em final/<m>.json (com `ajustes`)"""
import copy, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import conteudo_api as C
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'fabrica_saida', 'conteudo', 'flash-refaz')
S = os.path.join(P, 's9-teorico')
CAMPOS = ('frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum', 'fonte')


def lj(f):
    return json.load(open(os.path.join(S, f), encoding='utf-8'))


def gj(f, o):
    json.dump(o, open(os.path.join(S, f), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def refeitos(g):
    ent = {x['id']: x for x in lj(f'entrada-{g}.json')}
    out = []
    for x in lj(f'{g}.json'):
        if x['decisao'] != 'refazer':
            continue
        e = ent[x['id']]
        c = {k: x[k] for k in CAMPOS}
        c.update(id=x['id'], sub=e['sub'], antes={'frente': e['frente'], 'verso': e['verso']})
        if e.get('figura_png'):
            c['figura_png'] = e['figura_png']
        out.append(c)
    return out


def aplica(cs, vered, etapa):
    vs = {v['id']: v for v in vered}
    for c in cs:
        v = vs.get(c['id'])
        if v is None:
            continue
        c['_' + etapa] = v['veredito']
        if v['veredito'] == 'remover':
            c['_fora'] = f'{etapa}: ' + v.get('motivo', '')
        elif v['veredito'] in ('corrigir', 'melhorar'):
            c['_k'] = 'flash'
            cor = [dict(y, depois=' | '.join(y['depois']) if isinstance(y['depois'], list) else y['depois'])
                   for y in v.get('correcoes', []) if y['campo'] in CAMPOS]
            C.aplica(c, cor, [c['sub']], [], etapa)
            c.pop('_k', None)
        if (v.get('alerta_fato') or '').strip():
            c['_alerta'] = v['alerta_fato']
    return cs


def main(passo, g):
    if passo == 'cego':
        gj(f'cego-entrada-{g}.json', [{'id': c['id'], 'pergunta': c['frente'], **({'figura_png': c['figura_png']} if c.get('figura_png') else {})}
                                     for c in refeitos(g)])
    elif passo == 'fatos':
        cego = {x['id']: {k: v for k, v in x.items() if k != 'id'} for x in lj(f'cego-{g}.json')}
        cs = refeitos(g)
        for c in cs:
            c['leitor_cego'] = cego.get(c['id'], {})
        gj(f'fatos-entrada-{g}.json', cs)
    elif passo == 'didatica':
        cs = aplica(lj(f'fatos-entrada-{g}.json'), lj(f'fatos-{g}.json'), 'fatos')
        gj(f'pos-fatos-{g}.json', cs)
        gj(f'didatica-entrada-{g}.json', [{k: v for k, v in c.items() if not k.startswith('_') and k != 'leitor_cego'}
                                          for c in cs if not c.get('_fora')])
    elif passo == 'fatos2':
        cs = aplica(lj(f'pos-fatos-{g}.json'), lj(f'didatica-{g}.json'), 'didatica')
        gj(f'pos-didatica-{g}.json', cs)
        alvo = [c for c in cs if not c.get('_fora') and (c.get('_alerta') or any(h['etapa'] == 'didatica' for h in c.get('_hist', [])))]
        gj(f'fatos2-entrada-{g}.json', [{**{k: v for k, v in c.items() if not k.startswith('_') and k != 'leitor_cego'},
                                         'historico': [h for h in c.get('_hist', []) if h['etapa'] == 'didatica'],
                                         **({'alerta_fato': c['_alerta']} if c.get('_alerta') else {})} for c in alvo])
        print('para fatos2:', len(alvo))
    elif passo == 'final':
        cs = lj(f'pos-didatica-{g}.json')
        if os.path.exists(os.path.join(S, f'fatos2-{g}.json')):
            cs = aplica(cs, lj(f'fatos2-{g}.json'), 'fatos2')
        finais, fora = {}, []
        for c in cs:
            m = c['id'].split('-')[0]
            if m not in finais:
                finais[m] = json.load(open(f'{P}/final/{m}.json', encoding='utf-8'))
            if c.get('_fora'):
                fora.append((c['id'], c['_fora']))
                continue
            card = next(x for x in finais[m]['cartoes'] if x['id'] == c['id'])
            antes = {k: card.get(k) for k in CAMPOS}
            for k in CAMPOS:
                card[k] = c[k]
            finais[m].setdefault('ajustes', []).append({'id': c['id'], 'campo': 'cartao', 'antes': antes,
                'motivo': 'só conteúdo teórico, sem conta nem fração (dono, 17/12/2026): escritor, leitor cego, fatos, didática e fatos de novo'})
        for m, d in finais.items():
            json.dump(d, open(f'{P}/final/{m}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(g, 'aplicados', len(cs) - len(fora), '· removidos pelas lentes (ficam como estavam):', fora)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
