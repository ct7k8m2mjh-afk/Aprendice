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


CAMPOS = ['id', 'mod', 'sub', 'tipo', 'frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum', 'peso', 'fonte',
          'discursiva_ref', 'img', 'credito']


def ultimo(m):
    for e in reversed(ORDEM):
        f = os.path.join(P, e, m + '.json')
        if os.path.exists(f) and (e != 's5-fatos2' or os.path.exists(os.path.join(P, e, m + '-vereditos.json'))):
            return e, lj(f'{e}/{m}.json')
    sys.exit(m + ': sem etapa')


def monta(m):
    """Junta os cartões que passaram pelas lentes (com os da amostra), na ordem de hoje, e grava final/<m>.json."""
    e, cs = ultimo(m)
    if e != 's5-fatos2':
        sys.exit(f'{m}: ainda em {e}')
    por = {c['id']: c for c in cs}
    am = F.amostra()
    out, fora, acoes = [], [], {}
    for v in F.velhos(m):
        c = por.get(v['id']) or am.get(v['id'])
        if c is None or c.get('_fora') or c.get('acao') == 'remover':
            fora.append((v['id'], (c or {}).get('_fora') or (c or {}).get('motivo', '')))
            continue
        acoes[v['id']] = c.get('acao', 'amostra')
        d = {k: c[k] for k in CAMPOS if k in c and c[k] not in (None, '')}
        d['mod'], d['sub'] = v['mod'], v['sub']
        out.append(d)
    # "quase" que é a resposta certa de outro cartão: fica registrado para conferência (as lentes decidiram)
    versos = {F.norm(c['verso']): c['id'] for c in out}
    tirados = []
    for c in out:
        q = [x for x in c.get('quase', []) if versos.get(F.norm(x), c['id']) == c['id']]
        if len(q) != len(c.get('quase', [])):  # só registra: as lentes julgaram que é aparentada
            tirados.append((c['id'], [x for x in c['quase'] if x not in q]))
    gj(f'final/{m}.json', {'cartoes': out, 'removidos': fora, 'acoes': acoes, 'quase_de_outro_cartao': tirados})
    print('quase que é resposta de outro cartão (mantidos):', len(tirados))
    from collections import Counter
    print(m, len(out), 'cartões', dict(Counter(acoes.values())), 'removidos', len(fora))


def grava(m):
    """Grava final/<m>.json no arquivo-fonte que o converte lê (os ids não mudam)."""
    fin = lj(f'final/{m}.json')['cartoes']
    for c in fin:
        if C.proibida(c.get('fonte')):
            sys.exit(f'{c["id"]}: fonte proibida')
    if m in F.ANTIGAS:
        f = os.path.join(F.RAIZ, 'app', 'conteudo-fonte', 'flash', m + '.json')
        obj = {'_sobre': 'Flashcards de uma palavra (dono, 16/12/2026), refeitos pela fábrica com os mesmos ids; '
                         'substituem flash e flash_img de app-atual/' + m + '/dados.json (que não se altera).',
               'flash': [c for c in fin if not c.get('img')], 'flash_img': [c for c in fin if c.get('img')]}
        extra = os.path.join(P, 'final', m + '-dic-extra.json')
        if os.path.exists(extra):
            obj['dic_extra'] = lj(f'final/{m}-dic-extra.json')
        os.makedirs(os.path.dirname(f), exist_ok=True)
        open(f, 'w', encoding='utf-8').write(json.dumps(obj, ensure_ascii=False, indent=1) + '\n')
    else:
        f = os.path.join(C.MATERIAS_FONTE, m + '.json')
        d = json.load(open(f, encoding='utf-8'))
        d['flash'] = fin
        dic = os.path.join(P, 'final', m + '-dic.json')
        if os.path.exists(dic):
            d['dic'] = lj(f'final/{m}-dic.json')
        open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    print(m, 'gravado em', os.path.relpath(f, F.RAIZ))


def dic(m):
    """Aplica os vereditos da lente de fatos ao dicionário e grava final/<m>-dic.json (formato Verbete do site)."""
    vs = {v['id']: v for v in lj(f's6-dic/{m}-vereditos.json')}
    out = []
    for x in lj(f's6-dic/{m}.json'):
        v = vs.get(x['cartao'])
        if v is None:
            sys.exit(f'{x["cartao"]}: verbete sem veredito')
        if v['veredito'] == 'remover':
            continue
        for c in v.get('correcoes', []) if v['veredito'] == 'corrigir' else []:
            k = c['campo'].strip()
            if k == 'formas':
                x[k] = [t.strip() for t in c['depois'].split('|') if t.strip()]
            elif k in ('def', 'fonte', 'termo'):
                x[k] = c['depois'].strip()
        formas = list(dict.fromkeys([x['termo']] + x['formas']))
        out.append({'termo': x['termo'], 'formas': formas, 'def': x['def'], 'fonte': x['fonte']})
    gj(f'final/{m}-dic.json', out)
    print(m, len(out), 'verbetes')


if __name__ == '__main__':
    a = sys.argv[1:]
    {'cego-entrada': lambda: cego_entrada(a[1]), 'aplica-cego': lambda: aplica_cego(a[1]),
     'aplica': lambda: aplica(a[1], a[2]), 'monta': lambda: monta(a[1]), 'grava': lambda: grava(a[1]), 'dic': lambda: dic(a[1])}[a[0]]()
