#!/usr/bin/env python3
"""Fábrica — refaz os 567 flashcards no formato de uma palavra (proposta "flash-cartao-liso", aprovada pelo dono em
16/12/2026; método em fabrica_saida/conteudo/flash-1palavra-amostra/METODO.md).

Etapas, todas em Message Batches, com estado em disco (roda de novo e continua de onde parou, sem pagar duas vezes):
  1 escritor (Sonnet)            refaz cada cartão com o MESMO id (princípio 7): refazer, trocar (outro fato do mesmo
                                  conteúdo) ou remover (só se nada do conteúdo cabe numa palavra)
  2 leitor cego (Opus)            só as perguntas de toda a matéria: responde e caça a segunda resposta certa e colisões
  3 lente de fatos (Opus)         com o relatório do leitor cego: confere fato, conta, aceita e quase; resolve ambiguidade
  4 lente didática (Opus)         memorizar: curto, uma palavra, sem ambiguidade; "Foi quase" justo
  5 lente de fatos de novo (Opus) em tudo que mudou depois da 3 e nos alertas (também faz o leitor cego da pergunta nova)
  6 dicionário (fis his geo ing fs): escritor (Sonnet) com as formas das respostas -> lente de fatos (Opus)
Os 20 cartões de Fís e His da amostra (flash-1palavra-amostra/final.json) já passaram e não voltam à fábrica.

Teto: US$ 25 (lote flash-refaz-*), registrado em fabrica_saida/gastos.csv como toda a fábrica.

Uso:
  python3 ferramentas/fabrica/flash_refaz_api.py roda <etapa>      (escritor|cego|fatos|didatica|fatos2|dic|dicfatos)
  python3 ferramentas/fabrica/flash_refaz_passos.py monta <m>      (junta a matéria em fabrica_saida/conteudo/flash-refaz/final/<m>.json)
  python3 ferramentas/fabrica/flash_refaz_api.py gasto

ATENÇÃO: lote já rodado, com as instruções de 16/12/2026. REFAZER e EXTRA_FATOS ainda aceitam número com unidade como
resposta, e a regra de 17/12/2026 é só conteúdo teórico para decorar, nunca resposta de conta (os cartões de conta foram
refeitos depois, ver flash_refaz_teorico.py). Antes de rodar de novo, tirar isso das instruções.
"""
import collections
import copy
import json
import os
import re
import sys
import unicodedata

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import resolve_api as R  # noqa: E402
import conteudo_api as C  # noqa: E402

RAIZ = R.RAIZ
SAIDA = os.path.join(RAIZ, 'fabrica_saida', 'conteudo')
R.SAIDA = SAIDA
LOTE = 'flash-refaz'
PASTA = os.path.join(SAIDA, LOTE)
TETO = 25.0
MATERIAS = ['bio', 'qui', 'mat', 'por', 'fis', 'his', 'geo', 'ing', 'fs']
ANTIGAS = ['bio', 'qui', 'mat', 'por']
NOVAS = ['fis', 'his', 'geo', 'ing', 'fs']
AMOSTRA = os.path.join(SAIDA, 'flash-1palavra-amostra', 'final.json')
MAPA = os.path.join(RAIZ, 'docs', 'pesquisa', 'mapa_discursivas.md')
TAM = 15  # cartões por pedido
MODELO_ESCRITOR, MODELO_LENTE = C.MODELO_ESCRITOR, C.MODELO_LENTE
ACOES = ['refazer', 'trocar', 'remover']


def gasto():
    return sum(R.gasto_total(f'{LOTE}-{e}') for e in ETAPAS)


def cabe(lote, est, teto):
    g = gasto()
    if g + est > TETO:
        return f'teto do lote flash-refaz: já gastos US$ {g:.2f} + estimativa US$ {est:.2f} passa de US$ {TETO:.2f}'
    if R.gasto_total() + est > R.TETO_DONO:
        return f'teto do dono: a fábrica já gastou US$ {R.gasto_total():.2f}'
    return None


R.cabe_no_orcamento = cabe
ETAPAS = ['escritor', 'cego', 'fatos', 'didatica', 'fatos2', 'dic', 'dicfatos']


# ---------------------------------------------------------------- dados

def le(f):
    return open(f, encoding='utf-8').read()


def lj(f):
    return json.load(open(f, encoding='utf-8'))


def gj(f, obj):
    os.makedirs(os.path.dirname(f), exist_ok=True)
    tmp = f + '.tmp'
    json.dump(obj, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    os.replace(tmp, f)


def amostra():
    d = lj(AMOSTRA)
    return {c['id']: c for m in d for c in d[m]}


def nomes_subs(m):
    if m in ANTIGAS:
        d = lj(os.path.join(RAIZ, 'app-atual', m, 'dados.json'))
        return dict(d.get('nomesub') or {})
    d = lj(os.path.join(C.MATERIAS_FONTE, m + '.json'))
    return {s['id']: s['nome'] for mo in d['modulos'] for s in mo['subs']}


def velhos(m):
    """Os cartões de hoje (com imagem marcados _img)."""
    if m in ANTIGAS:
        d = lj(os.path.join(RAIZ, 'app-atual', m, 'dados.json'))
        return [dict(c) for c in d['flash']] + [dict(c, _img=True) for c in d.get('flash_img') or []]
    d = lj(os.path.join(C.MATERIAS_FONTE, m + '.json'))
    return [dict(c) for c in d['flash']]


def png(c):
    return f'fabrica_saida/conteudo/flash-refaz/img/{c["img"].replace(".svg", ".png")}'


def pedacos(lst, n=TAM):
    return [lst[i:i + n] for i in range(0, len(lst), n)]


def norm(s):
    s = unicodedata.normalize('NFD', str(s or '').lower())
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    # guarda sinal de menos, índices e expoentes (−7 não é 7; H₂SO₃ não é H₂SO₄): só tira pontuação solta
    s = s.replace('−', '-').replace('–', '-')
    return re.sub(r'\s+', ' ', re.sub(r'[\s"\'“”‘’()\[\]!?;:]+', ' ', s)).strip()


def estado_cartoes():
    """Os cartões depois de cada etapa já colhida (aplicada em ordem)."""
    f = os.path.join(PASTA, 'cartoes.json')
    return lj(f) if os.path.exists(f) else None


# ---------------------------------------------------------------- esquemas

def esq_escritor(ids):
    item = {'type': 'object', 'additionalProperties': False,
            'required': ['id', 'acao', 'motivo', 'tipo', 'frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum',
                         'peso', 'fonte', 'discursiva_ref'],
            'properties': {
                'id': {'type': 'string', 'enum': ids}, 'acao': {'type': 'string', 'enum': ACOES},
                'motivo': {'type': 'string'}, 'tipo': {'type': 'string', 'enum': C.TIPOS_FLASH},
                'frente': {'type': 'string'}, 'verso': {'type': 'string'},
                'essencial': {'type': 'array', 'items': {'type': 'string'}},
                'aceita': {'type': 'array', 'items': {'type': 'string'}},
                'quase': {'type': 'array', 'items': {'type': 'string'}},
                'erro_comum': {'type': 'string'}, 'peso': {'type': 'integer', 'enum': [1, 2, 3]},
                'fonte': {'type': 'string'}, 'discursiva_ref': {'type': 'string'}}}
    return {'type': 'object', 'additionalProperties': False, 'required': ['cartoes'],
            'properties': {'cartoes': {'type': 'array', 'items': item}}}


ESQ_CEGO = {'type': 'object', 'additionalProperties': False, 'required': ['itens'], 'properties': {'itens': {
    'type': 'array', 'items': {'type': 'object', 'additionalProperties': False,
                               'required': ['id', 'minha_resposta', 'outras_respostas_certas', 'unica', 'colide_com',
                                            'problema', 'quase_que_eu_daria'],
                               'properties': {'id': {'type': 'string'}, 'minha_resposta': {'type': 'string'},
                                              'outras_respostas_certas': {'type': 'array', 'items': {'type': 'string'}},
                                              'unica': {'type': 'boolean'},
                                              'colide_com': {'type': 'array', 'items': {'type': 'string'}},
                                              'problema': {'type': 'string'},
                                              'quase_que_eu_daria': {'type': 'array', 'items': {'type': 'string'}}}}}}}


def esq_dic(ids):
    item = {'type': 'object', 'additionalProperties': False,
            'required': ['cartao', 'termo', 'formas', 'def', 'fonte'],
            'properties': {'cartao': {'type': 'string', 'enum': ids}, 'termo': {'type': 'string'},
                           'formas': {'type': 'array', 'items': {'type': 'string'}}, 'def': {'type': 'string'},
                           'fonte': {'type': 'string'}}}
    return {'type': 'object', 'additionalProperties': False, 'required': ['verbetes'],
            'properties': {'verbetes': {'type': 'array', 'items': item}}}


# ---------------------------------------------------------------- textos

def exemplos_amostra():
    linhas = []
    for c in amostra().values():
        d = {k: c[k] for k in ('frente', 'verso', 'aceita', 'quase', 'erro_comum') if k in c}
        linhas.append(json.dumps(d, ensure_ascii=False))
    return '\n'.join(linhas)


REFAZER = """
## Esta encomenda: REFAZER cartões que já existem (dono, 16/12/2026, proposta "cartão liso" aprovada)
Os cartões abaixo estão no ar no formato antigo (verso longo, com explicação). Refaça cada um no formato novo:
- MESMO `id` (o progresso do aluno está preso ao id) e MESMO conteúdo (`sub`, já fixo; não mude).
- `acao`:
  - `refazer`: o mesmo fato do cartão antigo, agora com pergunta curta e resposta de uma palavra ou palavra composta
    (ou número com unidade). É o caso normal.
  - `trocar`: o fato antigo não cabe numa palavra (é uma explicação, uma lista, duas coisas). Escreva outro cartão do
    MESMO conteúdo, sobre o que a prova mais cobra nele, que caiba numa palavra. Diga em `motivo` por que trocou.
  - `remover`: só se nenhum cartão do conteúdo couber numa palavra sem ambiguidade. Diga em `motivo` por quê; os
    demais campos podem ficar vazios.
- Pergunta curta (até ~80 caracteres; em Português, se citar uma frase de exemplo, até ~130), frase completa e
  natural, uma só resposta certa. Teste cada pergunta antes: existe uma segunda resposta certa (outro termo, outro nível
  de detalhe, outro exemplo, a sigla)? Se existe e é sinônimo exato, vai em `aceita`; se é outra coisa, reescreva a
  pergunta até sobrar uma.
- `verso` = só a resposta (com maiúscula inicial quando for palavra; número com unidade "2,5 kWh"). Nada de "porque",
  de parênteses explicando, de segunda frase.
- `essencial` = [a palavra-chave da resposta] (1 item; número: só o número).
- `aceita` amplo (dono: "ampliar o vocabulário"): todas as formas CERTAS e equivalentes (sinônimo, sigla e por extenso,
  plural, nome alternativo, número escrito de outro jeito, com e sem unidade quando a pergunta já fixa a unidade). Nunca
  um número sem unidade se a pergunta não fixa a unidade e a unidade errada mudaria a resposta.
- `quase` (2 a 5 quando houver): respostas aparentadas e ERRADAS que mostram que o aluno chegou perto (o site diz
  "Foi quase"); nunca uma resposta certa, nunca o erro grosseiro ou o oposto. Para número: o mesmo número com a unidade
  errada, ou o erro de conversão típico.
- Não repita a resposta de outro cartão da matéria (a lista dos cartões da matéria vai abaixo, para você ver).
- Cartão com figura (campo `img`): a figura não muda. A pergunta continua apontando a figura ("indicada pelo número 1")
  e a resposta é o nome do que o número 1 aponta (veja a imagem).
- Sem `explica`, sem `exemplo`; o cartão não mostra fonte (o campo `fonte` é só para a lente de fatos conferir).

## Exemplos já aprovados (amostra de Física e História, 16/12/2026)
{EXEMPLOS}
"""


def sistema_escritor(m):
    t = C.monta('conteudo-flash-escritor.md', m)
    t += REFAZER.replace('{EXEMPLOS}', exemplos_amostra())
    if m in ANTIGAS:
        t += '\n\n## Mapa das discursivas (referência do estilo das perguntas)\n' + le(MAPA)
    return t


EXTRA_FATOS = """
## Nesta rodada (refazer os cartões no formato de uma palavra; dono, 16/12/2026)
- Cada item traz `leitor_cego`: o que um professor respondeu vendo SÓ a pergunta. Se ele achou outra resposta certa
  (`outras_respostas_certas`, `unica: false`), se a resposta dele não bate com o verso, ou se a pergunta colide com
  outro cartão (`colide_com`), resolva: reescreva a `frente` com a menor mudança que deixa uma só resposta, ou ponha
  o sinônimo exato em `aceita`. Resposta certa que está em `quase` sai de `quase` e vai para `aceita`.
- `verso` é UMA PALAVRA ou palavra composta (ou número com unidade), sem explicação. Se não estiver, corrija.
- Número: `aceita` não pode ter o número sem unidade quando a pergunta não fixa a unidade (o aluno que erra a unidade
  não pode sair "certo"); o mesmo número com a unidade errada vai em `quase`.
- Cartão com figura: a imagem vem antes do texto; confira que o número 1 aponta mesmo o que o verso diz.
"""

EXTRA_FATOS2 = """
## Nesta rodada (fatos de novo, no que mudou depois da sua primeira conferência)
Antes de ler o verso, responda à `frente` como leitor cego e procure a segunda resposta certa (outro termo, outro nível
de detalhe, a sigla). Se a pergunta mudou e ficou ambígua, corrija a `frente`. Confira cada palavra de `aceita` (todas
certas) e de `quase` (todas aparentadas e erradas). O campo `historico` mostra o que a lente didática mudou e por quê;
`alerta_fato` (se houver) é a dúvida de fato que ela levantou: resolva.
"""

EXTRA_DIDATICA = """
## Nesta rodada (refazer os cartões no formato de uma palavra; dono, 16/12/2026)
O cartão é liso: pergunta e resposta; depois de responder, só "Você acertou", "Foi quase" ou "Você errou" em cima da
resposta certa. `verso` = só a palavra. Pergunta até ~80 caracteres. Cada item traz `leitor_cego` (o que um professor
respondeu só pela pergunta): use para achar ambiguidade que ainda sobrou.
"""


def item_lente(c, com_cego=None):
    d = {k: c[k] for k in ('id', 'sub', 'tipo', 'frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum', 'peso',
                           'fonte') if k in c}
    d['conteudo'] = c.get('_nome_sub', '')
    d['tipo_item'] = 'flashcard com figura' if c.get('_img') else 'flashcard'
    if com_cego is not None and c['id'] in com_cego:
        d['leitor_cego'] = com_cego[c['id']]
    return d


def conteudo_com_imagens(cards, texto):
    partes = []
    for c in cards:
        if c.get('_img'):
            partes.append({'type': 'text', 'text': f'Figura do cartão {c["id"]}:'})
            partes.append(R.imagem(png(c)))
    partes.append({'type': 'text', 'text': texto})
    return partes


# ---------------------------------------------------------------- etapas

def base():
    """Cartões de partida por matéria (sem os da amostra), com o nome do conteúdo."""
    am = amostra()
    out = {}
    for m in MATERIAS:
        ns = nomes_subs(m)
        lst = []
        for c in velhos(m):
            if c['id'] in am:
                continue
            c['_nome_sub'] = ns.get(c['sub'], c['sub'])
            c['_m'] = m
            lst.append(c)
        out[m] = lst
    return out


def grupos(cartoes_m):
    """Pedidos: cartões sem figura em pedaços de TAM; os com figura num pedido só."""
    sem = [c for c in cartoes_m if not c.get('_img')]
    com = [c for c in cartoes_m if c.get('_img')]
    g = pedacos(sem)
    if com:
        g.append(com)
    return g


def lista_materia(m, cards):
    linhas = [f'- {c["id"]} [{c["sub"]}]: {c["frente"]} -> {c["verso"][:80]}' for c in cards]
    for c in amostra().values():
        if c['id'].startswith(m + '-'):
            linhas.append(f'- {c["id"]} [{c["sub"]}] (já aprovado): {c["frente"]} -> {c["verso"]}')
    return '\n'.join(linhas)


def etapa_escritor(cl):
    B = base()
    peds = []
    for m in MATERIAS:
        sist = sistema_escritor(m)
        todos = lista_materia(m, B[m])
        for i, g in enumerate(grupos(B[m]), 1):
            velhos_txt = json.dumps([{k: c[k] for k in ('id', 'sub', 'tipo', 'frente', 'verso', 'essencial', 'aceita',
                                                         'erro_comum', 'peso', 'fonte', 'img') if k in c}
                                     | {'conteudo': c['_nome_sub']} for c in g], ensure_ascii=False, indent=1)
            txt = (f'CARTÕES PARA REFAZER ({len(g)}; devolva exatamente um para cada id):\n```json\n{velhos_txt}\n```\n\n'
                   f'TODOS OS CARTÕES DA MATÉRIA HOJE (só para não repetir resposta):\n{todos}')
            peds.append(R.pedido(f'{m}-{i:02d}', MODELO_ESCRITOR, sist, conteudo_com_imagens(g, txt),
                                 esq_escritor([c['id'] for c in g]), max_tokens=32000, efforto='high'))
    res = R.roda_etapa(cl, f'{LOTE}-escritor', 'escritor', peds, TETO)
    cards = {}
    falta = []
    for m in MATERIAS:
        for i, g in enumerate(grupos(B[m]), 1):
            r = {x['id']: x for x in (res.get(f'{m}-{i:02d}') or {}).get('cartoes', [])}
            for c in g:
                x = r.get(c['id'])
                if not x:
                    falta.append(c['id'])
                    continue
                n = {'id': c['id'], 'mod': c['mod'], 'sub': c['sub'], '_m': m, '_nome_sub': c['_nome_sub'],
                     '_antes': {k: c[k] for k in ('frente', 'verso') if k in c}, '_acao': x['acao'],
                     '_motivo': x['motivo']}
                for k in ('tipo', 'frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum', 'peso', 'fonte',
                          'discursiva_ref'):
                    n[k] = x[k]
                if c.get('_img'):
                    n.update(_img=True, img=c['img'], credito=c.get('credito', ''))
                if x['acao'] == 'remover':
                    n['_fora'] = 'escritor: ' + x['motivo']
                cards[c['id']] = n
    gj(os.path.join(PASTA, 'cartoes.json'), {'cartoes': cards, 'etapas': ['escritor'], 'falta_escritor': falta,
                                              'diario': []})
    cont = collections.Counter((c['_m'], c['_acao']) for c in cards.values())
    print('escritor:', dict(cont), '· sem resposta:', falta)


def vivos(E, m=None):
    return [c for c in E['cartoes'].values() if not c.get('_fora') and (m is None or c['_m'] == m)]


def pedido_cego(cid, m, cards, extra_ctx=''):
    sist = C.monta('conteudo-flash-ambiguidade.md', m)
    perg = [{'id': c['id'], 'conteudo': c['_nome_sub'], 'pergunta': c['frente']} for c in cards]
    txt = (extra_ctx + f'PERGUNTAS ({len(perg)}; matéria {m}):\n```json\n'
           + json.dumps(perg, ensure_ascii=False, indent=1) + '\n```')
    return R.pedido(cid, MODELO_LENTE, sist, conteudo_com_imagens(cards, txt), ESQ_CEGO, max_tokens=32000,
                    efforto='high')


def etapa_cego(cl):
    E = estado_cartoes()
    am = amostra()
    peds = []
    for m in MATERIAS:
        vs = vivos(E, m)
        sem = [c for c in vs if not c.get('_img')]
        # os cartões aprovados da amostra entram como perguntas também (colisão com eles conta)
        for a in am.values():
            if a['id'].startswith(m + '-'):
                sem.append(dict(a, _nome_sub=a['sub']))
        peds.append(pedido_cego(f'{m}', m, sem))
        com = [c for c in vs if c.get('_img')]
        if com:
            peds.append(pedido_cego(f'{m}-img', m, com))
    res = R.roda_etapa(cl, f'{LOTE}-cego', 'cego', peds, TETO)
    cego = {}
    for r in res.values():
        for x in r.get('itens', []):
            cego[x['id']] = {k: x[k] for k in x if k != 'id'}
    E['cego'] = cego
    E['etapas'].append('cego')
    gj(os.path.join(PASTA, 'cartoes.json'), E)
    alertas = [i for i, c in E['cartoes'].items() if not c.get('_fora') and sinal_cego(c, cego.get(i))]
    print(f'cego: {len(cego)} respostas · {len(alertas)} cartões com sinal de ambiguidade')


def sinal_cego(c, x):
    if not x:
        return 'sem leitura'
    certas = {norm(v) for v in [c['verso']] + c.get('aceita', []) + c.get('essencial', [])}
    s = []
    if norm(x['minha_resposta']) not in certas:
        s.append('resposta do leitor não bate')
    if not x['unica']:
        s.append('outra resposta certa')
    if x['colide_com']:
        s.append('colide com ' + ', '.join(x['colide_com']))
    q = {norm(v) for v in c.get('quase', [])}
    if any(norm(o.replace('(sinônimo)', '')) in q for o in x['outras_respostas_certas']):
        s.append('resposta certa listada em quase')
    return '; '.join(s)


def aplica_vereditos(E, res, etapa, so=None):
    subs_ok = None
    mud = set()
    vistos = set()
    for r in res.values():
        for v in r.get('itens', []):
            c = E['cartoes'].get(v['id'])
            if not c or c.get('_fora') or (so is not None and v['id'] not in so):
                continue
            vistos.add(v['id'])
            c['_' + etapa] = v['veredito']
            if v['veredito'] == 'remover':
                c['_fora'] = f'{etapa}: ' + v.get('motivo', '')
                continue
            c['_k'] = 'flash'
            if v['veredito'] in ('corrigir', 'melhorar'):
                if C.aplica(c, [x for x in v['correcoes'] if x['campo'].strip() != 'sub'], subs_ok or [c['sub']],
                            E['diario'], etapa):
                    mud.add(c['id'])
            if (v.get('alerta_fato') or '').strip():
                c['_alerta'] = v['alerta_fato']
                mud.add(c['id'])
            c.pop('_k', None)
    return mud, vistos


def etapa_lente(cl, etapa):
    E = estado_cartoes()
    peds = []
    alvo_ids = None
    if etapa == 'fatos':
        prompt, vered, extra, effort = 'conteudo-flash-fatos.md', ['ok', 'corrigir', 'remover'], EXTRA_FATOS, 'high'
    elif etapa == 'didatica':
        prompt, vered, extra, effort = 'conteudo-flash-didatica.md', ['ok', 'melhorar', 'remover'], EXTRA_DIDATICA, 'medium'
    else:
        prompt, vered, extra, effort = 'conteudo-flash-fatos.md', ['ok', 'corrigir', 'remover'], EXTRA_FATOS2, 'high'
        alvo_ids = set(E.get('mudou_depois_fatos', []))
    for m in MATERIAS:
        vs = vivos(E, m)
        if alvo_ids is not None:
            vs = [c for c in vs if c['id'] in alvo_ids]
        sist = C.monta(prompt, m) + extra
        for i, g in enumerate(grupos(vs), 1):
            itens = []
            for c in g:
                d = item_lente(c, E.get('cego') if etapa != 'fatos2' else None)
                if etapa == 'fatos2':
                    d['historico'] = [h for h in c.get('_hist', []) if h['etapa'] == 'didatica']
                    if c.get('_alerta'):
                        d['alerta_fato'] = c['_alerta']
                itens.append(d)
            txt = (f'ITENS PARA CONFERIR (matéria {m}; {len(itens)} itens):\n```json\n'
                   + json.dumps(itens, ensure_ascii=False, indent=1) + '\n```')
            peds.append(R.pedido(f'{m}-{i:02d}', MODELO_LENTE, sist, conteudo_com_imagens(g, txt),
                                 C.esq_veredito(vered, com_alerta=(etapa == 'didatica')), max_tokens=32000,
                                 efforto=effort))
    res = R.roda_etapa(cl, f'{LOTE}-{etapa}', etapa, peds, TETO)
    mud, vistos = aplica_vereditos(E, res, etapa, alvo_ids)
    enviados = {c['id'] for m in MATERIAS for c in vivos(E, m)} if alvo_ids is None else alvo_ids
    sem = [i for i in enviados if i not in vistos and not E['cartoes'][i].get('_fora')]
    for i in sem:  # sem veredito: o pedido falhou; fica registrado e volta numa nova rodada se preciso
        E['diario'].append(f'{etapa} {i}: sem veredito')
    if etapa == 'fatos':
        E['mudou_fatos'] = sorted(mud)
    if etapa == 'didatica':
        # fatos de novo: o que a didática mudou, os alertas e as frentes que a lente de fatos reescreveu
        fr = {c['id'] for c in E['cartoes'].values() if any(h['etapa'] == 'fatos' and h['campo'] == 'frente'
                                                            for h in c.get('_hist', []))}
        E['mudou_depois_fatos'] = sorted(mud | fr)
    E['etapas'].append(etapa)
    E.setdefault('sem_veredito', {})[etapa] = sem
    gj(os.path.join(PASTA, 'cartoes.json'), E)
    vc = collections.Counter(c.get('_' + etapa) for c in E['cartoes'].values() if ('_' + etapa) in c)
    print(f'{etapa}: {dict(vc)} · mudaram {len(mud)} · sem veredito {len(sem)} · gasto do lote US$ {gasto():.2f}')


# ---------------------------------------------------------------- dicionário (fis his geo ing fs)

SIST_DIC = """Você é o professor especialista da matéria abaixo, na banca do Aprendice. O site corrige a resposta dos
flashcards com tolerância (acento, letra trocada) e usa o dicionário da matéria para reconhecer as formas de cada termo
(dono, 16/12/2026: "vocabulário e dicionário de cada matéria ampliados para reconhecer sinônimos e formas equivalentes,
sem aceitar palavra diferente (mitose não é meiose)").

{{ESPECIALISTA}}

Para cada cartão recebido cuja resposta é um TERMO (não número), escreva um verbete:
- `cartao`: o id do cartão; `termo`: a resposta na forma de dicionário (ex.: "Habeas corpus", "Corrente elétrica").
- `formas`: todas as formas EQUIVALENTES e certas do mesmo termo: singular e plural, masculino e feminino quando
  couber, sigla e por extenso, sinônimo exato usado em livro didático, grafia alternativa aceita (com hífen, sem hífen),
  nome em inglês só se o termo é usado assim no Brasil. NUNCA uma palavra diferente, mais geral, mais específica ou
  aparentada (essas são erro ou "Foi quase"); NUNCA uma resposta listada em `quase` do cartão.
- `def`: definição curta (até 140 caracteres), correta, em português simples.
- `fonte`: obra de referência confiável (livro com edição, site institucional, dicionário Houaiss/Michaelis/Aulete ou
  Cambridge/Oxford, enciclopédia reconhecida); NUNCA site didático (Brasil Escola, Mundo Educação, Toda Matéria,
  Wikipedia...). Não invente endereço: na dúvida, só a obra.
Cartão com resposta numérica: não faça verbete. Um verbete por termo (se dois cartões têm o mesmo termo, um só).
"""

SIST_DICFATOS = """Você é corretor rigoroso de banca, especialista na matéria abaixo. Confira cada verbete do dicionário
que o site usa para reconhecer as formas de cada termo na correção dos flashcards (dono, 16/12/2026: reconhecer
sinônimos e formas equivalentes, sem aceitar palavra diferente: mitose não é meiose).

{{ESPECIALISTA}}

Para cada verbete:
- cada item de `formas` é mesmo o MESMO termo (flexão, sigla, sinônimo exato, grafia aceita)? Tire o que for palavra
  diferente, mais geral, mais específica, aparentada, ou que esteja no `quase` do cartão.
- `def` está certa e curta? `fonte` é confiável (nunca site didático) e trata do termo?
Veredito: `ok` | `corrigir` (campo = formas, def, fonte ou termo; listas com " | ") | `remover`.
Devolva o JSON do esquema com um veredito para cada verbete (o `id` do veredito é o id do cartão do verbete).
"""


def etapa_dic(cl):
    E = estado_cartoes()
    peds = []
    for m in NOVAS:
        cards = [c for c in vivos(E, m)] + [dict(a) for a in amostra().values() if a['id'].startswith(m + '-')]
        termos = [c for c in cards if not re.match(r'^[\d\s,.·^×x/+-]', c['verso'].strip())]
        itens = [{'id': c['id'], 'pergunta': c['frente'], 'resposta': c['verso'], 'aceita': c.get('aceita', []),
                  'quase': c.get('quase', [])} for c in termos]
        sist = SIST_DIC.replace('{{ESPECIALISTA}}', C.especialista(m))
        txt = f'CARTÕES (matéria {m}):\n```json\n' + json.dumps(itens, ensure_ascii=False, indent=1) + '\n```'
        peds.append(R.pedido(m, MODELO_ESCRITOR, sist, [{'type': 'text', 'text': txt}],
                             esq_dic([c['id'] for c in termos]), max_tokens=32000, efforto='high'))
    res = R.roda_etapa(cl, f'{LOTE}-dic', 'dic', peds, TETO)
    E['dic'] = {m: (res.get(m) or {}).get('verbetes', []) for m in NOVAS}
    E['etapas'].append('dic')
    gj(os.path.join(PASTA, 'cartoes.json'), E)
    print('dic:', {m: len(v) for m, v in E['dic'].items()})


def etapa_dicfatos(cl):
    E = estado_cartoes()
    peds = []
    todos = dict(E['cartoes'], **amostra())
    for m in NOVAS:
        itens = [dict(v, id=v['cartao'], quase_do_cartao=todos.get(v['cartao'], {}).get('quase', []),
                      pergunta_do_cartao=todos.get(v['cartao'], {}).get('frente', '')) for v in E['dic'][m]]
        for x in itens:
            x.pop('cartao', None)
        sist = SIST_DICFATOS.replace('{{ESPECIALISTA}}', C.especialista(m))
        txt = f'VERBETES (matéria {m}):\n```json\n' + json.dumps(itens, ensure_ascii=False, indent=1) + '\n```'
        peds.append(R.pedido(m, MODELO_LENTE, sist, [{'type': 'text', 'text': txt}],
                             C.esq_veredito(['ok', 'corrigir', 'remover']), max_tokens=32000, efforto='high'))
    res = R.roda_etapa(cl, f'{LOTE}-dicfatos', 'dicfatos', peds, TETO)
    out = {}
    for m in NOVAS:
        vs = {v['cartao']: dict(v) for v in E['dic'][m]}
        for v in (res.get(m) or {}).get('itens', []):
            x = vs.get(v['id'])
            if not x:
                continue
            x['_v'] = v['veredito']
            if v['veredito'] == 'remover':
                x['_fora'] = v['motivo']
            elif v['veredito'] == 'corrigir':
                for c in v['correcoes']:
                    k = c['campo'].strip()
                    if k == 'formas':
                        x[k] = [s.strip() for s in c['depois'].split('|') if s.strip()]
                    elif k in ('def', 'fonte', 'termo'):
                        x[k] = c['depois']
        out[m] = [x for x in vs.values() if x.get('_v') and not x.get('_fora')]
    E['dic_final'] = out
    E['etapas'].append('dicfatos')
    gj(os.path.join(PASTA, 'cartoes.json'), E)
    print('dicfatos:', {m: len(v) for m, v in out.items()}, f'· gasto do lote US$ {gasto():.2f}')


def main():
    a = sys.argv[1:]
    if not a or a[0] == 'gasto':
        print(f'flash-refaz: US$ {gasto():.2f} (teto {TETO}) · fábrica US$ {R.gasto_total():.2f}')
        return
    if a[0] == 'roda':
        cl = R.cliente()
        e = a[1]
        if e == 'escritor':
            etapa_escritor(cl)
        elif e == 'cego':
            etapa_cego(cl)
        elif e in ('fatos', 'didatica', 'fatos2'):
            etapa_lente(cl, e)
        elif e == 'dic':
            etapa_dic(cl)
        elif e == 'dicfatos':
            etapa_dicfatos(cl)
        else:
            sys.exit('etapa desconhecida')
    else:
        sys.exit('comando desconhecido')


if __name__ == '__main__':
    main()
