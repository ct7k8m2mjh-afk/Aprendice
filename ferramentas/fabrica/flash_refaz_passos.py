#!/usr/bin/env python3
"""Passos locais do flash-refaz quando as lentes rodam com agentes do Claude Code (a chave da API foi recusada em
16/12/2026): prepara a entrada de cada lente e aplica os vereditos. Uso:
  cego-entrada <m>    -> s2-cego/entrada-<m>.json (só perguntas; com as da amostra)
  aplica-cego <m>     -> s2-cego/<m>-sinais.json (cartões do escritor + leitura cega + sinais)
  aplica <etapa> <m>  -> aplica s<n>-<etapa>/<m>-vereditos.json sobre o estado anterior e grava s<n>-<etapa>/<m>.json
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import flash_refaz_api as F
import conteudo_api as C

P = F.PASTA
ORDEM = ['s1-escritor', 's3-fatos', 's4-didatica', 's5-fatos2']


def lj(f):
    return json.load(open(os.path.join(P, f), encoding='utf-8'))


def gj(f, o):
    F.gj(os.path.join(P, f), o)


def cego_entrada(m):
    cs = [c for c in lj(f's1-escritor/{m}.json') if c['acao'] != 'remover']
    ent = [{'id': c['id'], 'conteudo': c.get('conteudo') or c['sub'], 'pergunta': c['frente'],
            **({'figura_png': F.png(c)} if c.get('img') else {})} for c in cs]
    ent += [{'id': a['id'], 'conteudo': a['sub'], 'pergunta': a['frente']} for a in F.amostra().values()
            if a['id'].startswith(m + '-')]
    gj(f's2-cego/entrada-{m}.json', ent)
    print(len(ent), 'perguntas')


def aplica_cego(m):
    cs = lj(f's1-escritor/{m}.json')
    cego = {x['id']: x for x in lj(f's2-cego/{m}.json')}
    out = []
    for c in cs:
        if c['acao'] == 'remover':
            continue
        x = cego.get(c['id'])
        d = dict(c)
        d['leitor_cego'] = {k: v for k, v in (x or {}).items() if k != 'id'}
        d['sinal'] = F.sinal_cego(c, x)
        out.append(d)
    gj(f's2-cego/{m}-sinais.json', out)
    print(sum(1 for d in out if d['sinal']), 'de', len(out), 'com sinal')


def anterior(etapa, m):
    i = ORDEM.index(etapa)
    if etapa == 's3-fatos':
        return lj(f's2-cego/{m}-sinais.json')
    return lj(f'{ORDEM[i - 1]}/{m}.json')


def aplica(etapa, m):
    cs = anterior(etapa, m)
    vs = {v['id']: v for v in lj(f'{etapa}/{m}-vereditos.json')}
    out, diario = [], []
    nome = etapa.split('-')[1]
    for c in cs:
        c = dict(c)
        v = vs.get(c['id'])
        if v is None:
            if etapa == 's5-fatos2':
                out.append(c)  # não foi para esta lente (não mudou)
                continue
            sys.exit(f'{c["id"]}: sem veredito em {etapa}')
        c['_' + nome] = v['veredito']
        if v['veredito'] == 'remover':
            c['_fora'] = f'{nome}: ' + v.get('motivo', '')
            out.append(c)
            continue
        if v['veredito'] in ('corrigir', 'melhorar'):
            c['_k'] = 'flash'
            C.aplica(c, [x for x in v.get('correcoes', []) if x['campo'] not in ('sub', 'mod', 'id')], [c['sub']],
                     diario, nome)
            c.pop('_k', None)
        if (v.get('alerta_fato') or '').strip():
            c['_alerta'] = v['alerta_fato']
        out.append(c)
    gj(f'{etapa}/{m}.json', out)
    vivos = [c for c in out if not c.get('_fora')]
    if etapa == 's4-didatica':
        # fatos de novo: o que a didática mudou, os alertas e as frentes que a lente de fatos reescreveu
        alvo = [c for c in vivos if c.get('_alerta') or any(h['etapa'] in ('didatica',) or
                (h['etapa'] == 'fatos' and h['campo'] == 'frente') for h in c.get('_hist', []))]
        ent = []
        for c in alvo:
            d = {k: c[k] for k in ('id', 'sub', 'conteudo', 'tipo', 'frente', 'verso', 'essencial', 'aceita', 'quase',
                                   'erro_comum', 'fonte', 'img') if k in c}
            d['historico'] = [h for h in c.get('_hist', []) if h['etapa'] in ('fatos', 'didatica')]
            if c.get('_alerta'):
                d['alerta_fato'] = c['_alerta']
            if c.get('img'):
                d['figura_png'] = F.png(c)
            ent.append(d)
        gj(f's5-fatos2/entrada-{m}.json', ent)
        print('para fatos2:', len(ent))
    from collections import Counter
    print(etapa, m, dict(Counter(c.get('_' + nome) for c in out)), 'diário:', len(diario))
    for x in diario:
        print('  ', x)


if __name__ == '__main__':
    a = sys.argv[1:]
    {'cego-entrada': lambda: cego_entrada(a[1]), 'aplica-cego': lambda: aplica_cego(a[1]),
     'aplica': lambda: aplica(a[1], a[2])}[a[0]]()
