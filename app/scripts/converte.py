#!/usr/bin/env python3
"""Converte o conteúdo do protótipo (app-atual/) para o formato do app (app/public/conteudo/).

Regras:
- Ids de questão, conteúdo, módulo e cartão NÃO mudam (princípio 7).
- Nada de conteúdo é criado: só se copia, normaliza tipos e separa arquivos.
- Itens pessoais do protótipo são neutralizados (nome do aluno em texto de resolução).

Uso:
  python3 scripts/converte.py            # conteúdo completo em public/conteudo
  python3 scripts/converte.py --amostra  # amostra pequena embutida em src/previa/dados.json (prévia de arquivo único)
"""
import base64, collections, glob, json, os, re, shutil, sys, hashlib, unicodedata
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import icones_tema  # noqa: E402  (ícones de tema do dono: docs/icones/)
import capas  # noqa: E402  (capas e ícone da matéria do dono: docs/capas/, comando 32)
import revisao  # noqa: E402  (revisão em slides: docs/revisao/<m>/<TEMA>.json, comandos 24 e 26)
from entrega import alternativas, entrega  # noqa: E402  (nome do conteúdo ou conceito que traz a certa, 31/12/2026)
import resolucao_irma  # noqa: E402  (resolução da questão antiga na prova completa, 30/12/2026)

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(AQUI)
ORIGEM = os.path.join(os.path.dirname(APP), 'app-atual')
DESTINO = os.path.join(APP, 'public', 'conteudo')
AMOSTRA = '--amostra' in sys.argv

MATERIAS = ['bio', 'qui', 'mat', 'por']
# Matérias novas: estrutura (temas) em conteudo-fonte/materias/<m>.json; questões chegam com as provas completas.
NOVAS = ['fis', 'geo', 'his', 'fs', 'ing']
# Filosofia e Sociologia viraram uma matéria só, 'fs' (comando 18 do dono). Ids de temas e questões não mudam;
# as provas classificadas antes com 'fil'/'soc' passam a contar como 'fs' na saída (a fonte não é alterada).
MATERIA_UNIDA = {'fil': 'fs', 'soc': 'fs'}
FONTE_NOVAS = os.path.join(APP, 'conteudo-fonte', 'materias')
ESCOLA_NORMAL = {'Mundo Educacao': 'Mundo Educação', 'FMJ': 'FMJ (Jundiaí)'}
FASE_NORMAL = {'1fase': '1ª fase', '2fase': '2ª fase'}
PESSOAL = [(re.compile(r'\bVitor\b'), 'você')]
# Comando 21 do dono: questões copiadas de sites didáticos (tipo "site") não vão ao site. A triagem
# (scripts/triagem_site.py) diz qual questão de prova ocupa o lugar de cada uma, quando existe.
TRIAGEM = os.path.join(os.path.dirname(APP), 'docs', 'provas', 'triagem-questoes-site.json')
# Decisão do dono (13/11/2026): questão de prova cuja matéria real não é nenhuma das 9 do site (Artes, Educação Física...)
# não aparece nos temas das matérias, só no simulado da prova inteira. Lista única: conteudo-fonte/outra-materia.json.
OUTRA_MATERIA = os.path.join(APP, 'conteudo-fonte', 'outra-materia.json')
# Decisão do dono (13/11/2026): "questão anulada pelo Aprendice" (gabarito oficial contra os fatos, enunciado com erro ou
# dado faltando) vale como anulada pela banca: fora do site e, no simulado da prova inteira, contada como anulada.
# Lista única: conteudo-fonte/anuladas-aprendice.json.
ANULADAS_APRENDICE = os.path.join(APP, 'conteudo-fonte', 'anuladas-aprendice.json')
# Decisão do dono (19/11/2026): questão em que a banca do Aprendice acha o gabarito oficial errado (sem errata) fica no
# site como "Questão indisponível": aparece na lista do conteúdo com o print, sem responder nem corrigir, e fica fora de
# treinos, simulados, revisão e contagens. Lista única: conteudo-fonte/indisponiveis.json.
INDISPONIVEIS = os.path.join(APP, 'conteudo-fonte', 'indisponiveis.json')
# Decisão do dono (20/11/2026, revisão de 19/11, itens 10 e 11): nomes de temas e conteúdos corrigidos e cada tema em UMA
# área só. As fontes (app-atual/ e conteudo-fonte/materias/) não mudam; a correção fica em conteudo-fonte/ajustes-temas.json
# e entra aqui ao montar cada matéria. Só textos e agrupamento mudam; ids nunca (princípio 7).
AJUSTES_TEMAS = os.path.join(APP, 'conteudo-fonte', 'ajustes-temas.json')


def ajustes_temas(m):
    if not os.path.exists(AJUSTES_TEMAS):
        return {}
    return ler(AJUSTES_TEMAS).get(m) or {}


# Revisão de 21/11/2026 (matérias N1): figuras de teoria com fração empilhada e expoente sobrescrito no texto desenhado
# (CLAUDE.md, "Fração sempre empilhada"). app-atual/ não muda: a figura refeita fica em
# conteudo-fonte/figuras-corrigidas/<m>/<tema>.json (gerada por scripts/figuras_fracao.cjs a partir de marcacao.json) e
# entra aqui no lugar da original, casada pelo título. "orig" é o começo do sha256 da figura original: se o protótipo
# mudar a figura, a correção para de valer e o programa avisa (refazer com o figuras_fracao.cjs).
FIGURAS_CORRIGIDAS = os.path.join(APP, 'conteudo-fonte', 'figuras-corrigidas')
# Decisão d07 (dono, 02/12/2026): figura redesenhada inteira (posições abertas), gerada por um programa próprio em
# scripts/ (ex.: figura_glicose.py). Mesmo formato e mesma conferência por "orig"; aplicada depois das corrigidas.
FIGURAS_REDESENHADAS = os.path.join(APP, 'conteudo-fonte', 'figuras-redesenhadas')


def figuras_corrigidas(m, mod, lst):
    for pasta in (FIGURAS_CORRIGIDAS, FIGURAS_REDESENHADAS):
        lst = _aplica_figuras(pasta, m, mod, lst)
    if (m, mod) == ('mat', 'M11'):
        return [dict(x, u=sem_faceta_solta(x['u'])) for x in lst]
    if (m, mod) == ('qui', 'Q08'):
        return [dict(x, u=traco_curto(x['u'])) if x.get('t') == 'Escala de pH com exemplos' else x for x in lst]
    return lst


def traco_curto(u):
    """escala de pH (22/12/2026): o traço de cada exemplo entrava na 1ª letra do rótulo ("HCl", "café"); acaba 6 pontos antes"""
    pre = 'data:image/svg+xml;base64,'
    svg = base64.b64decode(u[len(pre):]).decode('utf-8')
    novo = re.sub(r'(M ([\d.]+) 132\.\d+ *\nL \2 )([\d.]+)', lambda a: a[1] + f'{float(a[3]) - 6:g}', svg)
    return pre + base64.b64encode(novo.encode('utf-8')).decode('ascii')


# Varredura de 22/12/2026: cilindro, cone, esfera e tronco são feitos de facetas coladas, do claro ao escuro. Na original, algumas
# perderam o tom: ficaram na cor pura da matéria (#3F51D6: quadradinhos escuros soltos) ou no cinza-claro (#C9CEEA: a sombra vira um
# buraco serrilhado). A primeira toma a cor da faceta anterior; a segunda, o tom mais escuro da própria figura.
FACETA = re.compile(r'(<path\b[^>]*?\bstroke=")(#[0-9A-Fa-f]{6})("\s+stroke-width="0\.[78]"[^>]*?\bfill=")(#[0-9A-Fa-f]{6})(")')


def sem_faceta_solta(u):
    pre = 'data:image/svg+xml;base64,'
    if not u.startswith(pre):
        return u
    svg = base64.b64decode(u[len(pre):]).decode('utf-8')
    tons = [f[3] for f in FACETA.findall(svg) if f[1] == f[3] == f[3].lower()]
    if len(tons) < 10:
        return u
    sombra = min(tons, key=lambda c: sum(int(c[i:i + 2], 16) * k for i, k in ((1, .3), (3, .59), (5, .11))))
    antes = [tons[0]]

    def troca(a):
        if a[2] == a[4] and a[2] in ('#3F51D6', '#C9CEEA'):
            cor = sombra if a[2] == '#C9CEEA' else antes[0]
            return a[1] + cor + a[3] + cor + a[5]
        if a[2] == a[4]:
            antes[0] = a[2]
        return a[0]
    novo = FACETA.sub(troca, svg)
    return u if novo == svg else pre + base64.b64encode(novo.encode('utf-8')).decode('ascii')


def _aplica_figuras(pasta, m, mod, lst):
    arq = os.path.join(pasta, m, mod + '.json')
    if not os.path.exists(arq):
        return lst
    novas = {c['t']: c for c in ler(arq)}
    usadas = set()
    saida = []
    for x in lst:
        c = novas.get(x.get('t', ''))
        if c:
            if hashlib.sha256(x.get('u', '').encode('utf-8')).hexdigest()[:16] != c['orig']:
                raise SystemExit(f'{m}/{mod}: a figura "{x.get("t")}" mudou em app-atual; refaça a correção (scripts/figuras_fracao.cjs ou scripts/figura_*.py)')
            x = dict(x, u=c['u'])
            usadas.add(c['t'])
        saida.append(x)
    sobra = set(novas) - usadas
    if sobra:
        raise SystemExit(f'{m}/{mod}: figura corrigida sem original: {sorted(sobra)}')
    return saida


def aplica_ajustes_temas(m, materia):
    """20/11/2026: aplica conteudo-fonte/ajustes-temas.json (nomes por id e áreas) no materia.json montado."""
    aj = ajustes_temas(m)
    temas, conteudos = aj.get('temas', {}), aj.get('conteudos', {})
    for mod in materia['modulos']:
        mod['nome'] = temas.get(mod['id'], mod['nome'])
        for s in mod['subs']:
            s['nome'] = conteudos.get(s['id'], s['nome'])
    # 31/12/2026: cartão da Teoria que dizia a resposta de uma questão ("conteúdo|título" -> campos trocados)
    faltam = dict(aj.get('cartoes', {}))
    for mod in materia['modulos']:
        mod['cartoes'] = [{**c, **faltam.pop(f"{c.get('sub')}|{c.get('titulo')}", {})} for c in mod.get('cartoes', [])]
    if faltam:
        raise SystemExit(f'{m}: cartões de Teoria que não existem (conteudo-fonte/ajustes-temas.json): {sorted(faltam)}')
    fora = set(aj.get('areas_fora', []))
    materia['areas'] = [{**a, **aj.get('areas', {}).get(a['id'], {})} for a in materia.get('areas', []) if a['id'] not in fora]
    # cada tema em uma área só (item 10): para a conversão se o ajuste deixar tema repetido
    vistos = {}
    for a in materia['areas']:
        for mid in a['mods']:
            if mid in vistos:
                raise SystemExit(f'{m}: tema {mid} nas áreas {vistos[mid]} e {a["id"]} (conteudo-fonte/ajustes-temas.json)')
            vistos[mid] = a['id']
    return materia


def aplica_ajustes_revisao():
    """20/11/2026: a revisão em slides (docs/revisao/<m>/<tema>.json) traz o nome do tema; vale o nome corrigido."""
    n = 0
    for m in MATERIAS + NOVAS:
        temas = ajustes_temas(m).get('temas', {})
        pasta = os.path.join(DESTINO, m, 'revisao')
        pi = os.path.join(pasta, 'indice.json')
        if not temas or not os.path.exists(pi):
            continue
        indice = ler(pi)
        for tid, nome in temas.items():
            if tid in indice['temas']:
                indice['temas'][tid]['nome'] = nome
            p = os.path.join(pasta, tid + '.json')
            if os.path.exists(p):
                d = ler(p)
                d['nome'] = nome
                gravar(p, d)
                n += 1
        gravar(pi, indice)
    return n


def triagem():
    """id da questão de site -> {'m', 'sub', 'dif', 'para': (matéria, id) | None} (para = questão de prova equivalente)."""
    out = {}
    for i in ler(TRIAGEM)['itens']:
        e = i.get('equivalente') if i['destino'].startswith('questao_de_prova:') else None
        out[i['id']] = {'m': i['materia'], 'sub': i['sub'], 'dif': i['dif'], 'para': (e['materia'], e['id']) if e else None}
    return out


_TRIAGEM = None


def tri():
    global _TRIAGEM
    if _TRIAGEM is None:
        _TRIAGEM = triagem()
    return _TRIAGEM


def sub_troca():
    """Questão de prova que ocupa o lugar de uma de site da MESMA matéria vai para o conteúdo (sub) dela.
    Questão que recebe mais de uma (de matérias diferentes) fica no conteúdo da de mesma matéria."""
    out = {}
    for sid, t in tri().items():
        if t['para'] and t['para'][0] == t['m']:
            out.setdefault(t['para'][1], t['sub'])
    return out


def ler(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def gravar(p, obj):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    # json.dumps (escrito em C) e não json.dump (em Python, pedaço por pedaço): mesmo texto, cerca de 8x mais rápido
    texto = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    with open(p, 'w', encoding='utf-8') as f:
        f.write(texto)


def neutro(x):
    """Remove menções pessoais em qualquer texto aninhado."""
    if isinstance(x, str):
        for rx, sub in PESSOAL:
            x = rx.sub(sub, x)
        # "O que você precisa" sobrou com maiúscula certa; ajusta início de frase
        return x
    if isinstance(x, list):
        return [neutro(v) for v in x]
    if isinstance(x, dict):
        return {k: neutro(v) for k, v in x.items()}
    return x


def data_uri_bytes(s):
    if s.startswith('data:'):
        s = s.split(',', 1)[1]
    return base64.b64decode(s)


def inteiro(v, padrao=0):
    try:
        return int(str(v).strip())
    except Exception:
        return padrao


def bool_(v):
    return str(v).strip().lower() in ('true', '1', 'sim')


# quem fez a prova, onde o banco antigo trazia outra banca (01/01/2027): 135 da Fatec apareciam como "© Vunesp", com o link
# dela, e uma da Famema 2022 também; 11 das 23 do Sírio-Libanês, feitas pela Vunesp (concursos HSLI2501, HSLI2505 e HSLI2604),
# levavam o nome da faculdade. Chave: escola, ou (escola, ano); vale só para as questões antigas
BANCA_CERTA = {'Fatec': 'Centro Paula Souza', 'Sírio-Libanês': 'Vunesp', ('Famema', '2022'): 'FGV'}


def questao(q):
    escola = ESCOLA_NORMAL.get(q.get('escola', ''), q.get('escola', ''))
    tipo = q.get('tipo') or 'prova'
    return {
        'id': q['id'],
        'escola': escola,
        'ano': str(q.get('ano', '')),
        'n': str(q.get('n', '')),
        'banca': BANCA_CERTA.get((escola, str(q.get('ano', '')))) or BANCA_CERTA.get(escola) or q.get('banca') or '',
        'fase': FASE_NORMAL.get((q.get('fase') or '').strip(), (q.get('fase') or '').strip()),
        'enun': q.get('enun') or '',
        'alts': q.get('alts') or {},
        'gab': q['gab'],
        'modulo': q['modulo'],
        'sub': q['sub'],
        'dif': inteiro(q.get('dif'), 5),
        'degrau': inteiro(q.get('degrau'), 0),
        'conceito': q.get('conceito') or '',
        'pista': q.get('pista') or '',
        'url': q.get('url') or '',
        # prova = caderno oficial; site = lista pública de exercícios; texto/imagem = formatos antigos de Mat (provas)
        'origem': 'site' if tipo == 'site' else 'prova',
        'figura': bool_(q.get('figura')),
        # princípio 1: sem link da fonte a questão não vai ao ar (fica no arquivo, escondida no app)
        **({'pendente': 'sem link da fonte'} if not (q.get('url') or '').startswith('http') else {}),
    }


def url_do_caderno(banco):
    """Questão antiga cujo print saiu do caderno original: a url é a do caderno, não a da resolução do cursinho (01/01/2027)."""
    d = ler(os.path.join(APP, 'conteudo-fonte', 'cadernos-originais.json'))
    for q in banco:
        if q['id'] in d['questoes']:
            q['url'] = d['cadernos'][d['questoes'][q['id']]]


# o PDF perde o º: "3.o parágrafo", "1o verso", "(3.0 parágrafo)" (28 questões de Português, 01/01/2027)
ORDINAL = re.compile(r'\b(\d{1,2})(?:\.?([oa])|\.0)(?=\s(?:e\s\d{1,2}\.?[oa]\s)?(?:parágrafo|verso|estrofe|quadrinho|quadro|período|linha)s?\b)')


def ordinais(t):
    return ORDINAL.sub(lambda g: g[1] + ('ª' if g[2] == 'a' else 'º'), t) if isinstance(t, str) else t


def banco_antigo(m, d=None):
    """As questões de prova do protótipo no formato do site, com o texto da prova corrigido."""
    d = d or ler(os.path.join(ORIGEM, m, 'dados.json'))
    # comando 21: as questões de sites didáticos ficam só em app-atual/ (não vão ao site)
    banco = [questao(q) for q in d['banco'] if (q.get('tipo') or 'prova') != 'site']
    # super revisão SR-T (03/12/2026): texto da prova (enunciado/alternativas) corrigido contra o print, para as questões
    # antigas; app-atual/ não se altera, a correção fica em conteudo-fonte/correcoes-enun/<m>.json ({id: {enun?, alts?, pista?, conceito?}});
    # a pista entrou em 31/12/2026: três dicas antigas entregavam a letra certa; a transcrição também, para a questão só de
    # texto cujo print saiu sem o poema: ela aparece escrita, como as das provas completas
    # a dica da questão antiga fica no banco, e o site mostra essa antes da que está na resolução: quando a super revisão
    # refez a resolução, vale a dica refeita (31/12/2026: 115 dicas revisadas não chegavam ao aluno)
    f_res = os.path.join(APP, 'conteudo-fonte', 'correcoes-res', m + '.json')
    if os.path.exists(f_res):
        corr_res = ler(f_res)
        for q in banco:
            if q['pista'] and (corr_res.get(q['id']) or {}).get('pista'):
                q['pista'] = corr_res[q['id']]['pista']
    f_enun = os.path.join(APP, 'conteudo-fonte', 'correcoes-enun', m + '.json')
    if os.path.exists(f_enun):
        corr_enun = ler(f_enun)
        for q in banco:
            c = corr_enun.get(q['id'])
            if c:
                q.update({k: v for k, v in c.items() if k in ('enun', 'alts', 'pista', 'transcricao', 'conceito')})
    url_do_caderno(banco)
    for q in banco:
        q['enun'] = ordinais(q['enun'])
        q['alts'] = {k: ordinais(v) for k, v in q['alts'].items()}
    return banco


def troca_prints_corrigidos(m, prints):
    """31/12/2026: print do protótipo que saiu sem o texto comum ou a figura de que a pergunta depende. O print refeito com o
    recorte da própria prova fica em conteudo-fonte/prints-corrigidos/<m>/<id>.webp e entra no lugar do antigo; app-atual/ não
    se altera. Arquivo com id que não tem print antigo é engano de nome: a conversão para."""
    pasta = os.path.join(APP, 'conteudo-fonte', 'prints-corrigidos', m)
    for f in sorted(os.listdir(pasta)) if os.path.isdir(pasta) else []:
        qid, ext = os.path.splitext(f)
        if ext != '.webp':
            continue
        if qid not in prints:
            raise SystemExit(f'prints-corrigidos/{m}/{f}: a questão {qid} não tem print antigo para trocar')
        with open(os.path.join(pasta, f), 'rb') as arq:
            prints[qid] = 'data:image/webp;base64,' + base64.b64encode(arq.read()).decode()
    return prints


def resolucoes_das_irmas(saida=None):
    """30/12/2026: a questão da prova completa que ficou no banco com o id antigo recebe a resolução dele, só quando as
    duas são a mesma questão com as alternativas na mesma ordem (scripts/resolucao_irma.py). `fora` é a lista das que não
    bateram ou não puderam ser conferidas pelo texto: elas continuam com o aviso de resolução em revisão."""
    antigas = {f"{m}/{q['id']}": q for m in MATERIAS for q in banco_antigo(m)}
    return resolucao_irma.embute(DESTINO, antigas, saida)


def converte_materia(m, amostra_ids=None):
    src = os.path.join(ORIGEM, m)
    d = ler(os.path.join(src, 'dados.json'))
    banco = banco_antigo(m, d)
    troca = sub_troca()
    sub_antes = {}
    for q in banco:
        # comando 22 do dono: as 40 questões de geometria básica do ENEM ficam nos conteúdos criados para elas
        if q['id'] in troca and troca[q['id']] != q['sub'] and q['sub'] not in ('M08.6', 'M11.6'):
            sub_antes[q['id']] = q['sub']
            q['sub'], q['modulo'] = troca[q['id']], troca[q['id']].split('.')[0]
    ids = {q['id'] for q in banco}
    saida = os.path.join(DESTINO, m)

    # resoluções por conteúdo, sem o print (que vira arquivo)
    res_por_sub, prints = {}, {}
    pasta_res = os.path.join(src, 'res')
    f_corr = os.path.join(APP, 'conteudo-fonte', 'correcoes-res', m + '.json')
    corrigidas = ler(f_corr) if os.path.exists(f_corr) else {}
    for f in sorted(os.listdir(pasta_res)):
        if not f.endswith('.json'):
            continue
        sub = f[:-5]
        bruto = ler(os.path.join(pasta_res, f))
        limpo = {}
        for qid, r in bruto.items():
            if qid not in ids:
                continue  # resolução de questão retirada do banco (corte_500)
            r = dict(r)
            img = r.pop('img', '')
            if img:
                prints[qid] = img
            r.pop('id', None)
            limpo[qid] = neutro(r)
            if qid in corrigidas:
                # super revisão (23/11/2026): a resolução antiga corrigida (app-atual/ não se altera)
                limpo[qid] = corrigidas[qid]
        if limpo:
            res_por_sub[sub] = limpo
    # questão que mudou de conteúdo (sub_troca): a resolução vai junto para o arquivo do conteúdo novo
    for qid, velho in sub_antes.items():
        r = res_por_sub.get(velho, {}).pop(qid, None)
        if r is not None:
            novo = next(q['sub'] for q in banco if q['id'] == qid)
            res_por_sub.setdefault(novo, {})[qid] = r
    res_por_sub = {k: v for k, v in res_por_sub.items() if v}
    troca_prints_corrigidos(m, prints)

    # ícones: só os de tema enviados pelo dono (docs/icones/); os antigos (ic.json do protótipo) não entram no site
    icones = icones_da_materia(m)

    # figuras de teoria por módulo
    figuras = {}
    pasta_img = os.path.join(src, 'img')
    if os.path.isdir(pasta_img):
        for f in sorted(os.listdir(pasta_img)):
            if f.endswith('.json'):
                lst = figuras_corrigidas(m, f[:-5], ler(os.path.join(pasta_img, f)))
                figuras[f[:-5]] = [{'t': x.get('t', ''), 'u': x.get('u', ''), 'subs': x.get('sub') if isinstance(x.get('sub'), list) else [], 'fonte': x.get('f', ''), 'licenca': x.get('l', '')} for x in lst]

    # módulos e conteúdos
    teoria = d.get('teoria') or {}
    nomesub = d.get('nomesub') or {}
    modulos = []
    for mid in sorted(teoria.keys()):
        t = teoria[mid]
        # conteúdos que só tinham questões de site continuam no tema (vazios até chegar a questão de prova ou Aprendice)
        subs = sorted({q['sub'] for q in banco if q['modulo'] == mid} | {s for s in nomesub if s.split('.')[0] == mid}
                      | {q['sub'] for q in d['banco'] if q['modulo'] == mid}, key=lambda s: (s.split('.')[0], inteiro(s.split('.')[-1], 999)))
        modulos.append({
            'id': mid, 'nome': t.get('nome', mid), 'resumo': t.get('resumo', ''),
            'formulas': t.get('formulas', []), 'erro': t.get('erro', ''),
            'cartoes': t.get('cartoes', []),
            'subs': [{'id': s, 'nome': nomesub.get(s, s)} for s in subs],
        })

    flash_img = d.get('flash_img') or []
    flash = d.get('flash') or []
    # flashcards de uma palavra (dono, 16/12/2026): app-atual/ não se altera; os cartões refeitos, com os mesmos ids,
    # ficam em conteudo-fonte/flash/<m>.json ({flash, flash_img}); a figura de cada cartão com imagem continua a mesma
    f_flash = os.path.join(APP, 'conteudo-fonte', 'flash', m + '.json')
    if os.path.exists(f_flash):
        novo = ler(f_flash)
        flash = novo.get('flash', flash)
        flash_img = novo.get('flash_img', flash_img)
        dic_extra = novo.get('dic_extra') or []  # formas novas para o corretor (revisão pedagógica, 17/12/2026)
        # frases para completar reescritas (31/12/2026): o protótipo não se altera; {id: {campos que mudam}} vai por cima
        for f in (d.get('essencial') or {}).get('completar') or []:
            f.update((novo.get('completar') or {}).get(f['id']) or {})
    else:
        dic_extra = []
    materia = {
        'id': m,
        'modulos': modulos,
        'areas': d.get('areas') or [],
        'glossario': d.get('glossario') or {},
        'dic': (d.get('dic') or []) + dic_extra,
        'flash': flash,
        'flashImg': flash_img,
        'essencial': d.get('essencial') or {'abc': [], 'completar': []},
        'alias': d.get('alias') or {},
    }
    aplica_ajustes_temas(m, materia)  # 20/11/2026: nomes e áreas corrigidos (conteudo-fonte/ajustes-temas.json)

    if amostra_ids is not None:
        return banco, materia, res_por_sub, prints, icones, figuras

    # grava
    if os.path.isdir(saida):
        shutil.rmtree(saida)
    gravar(os.path.join(saida, 'materia.json'), materia)
    gravar(os.path.join(saida, 'banco.json'), banco)
    for sub, r in res_por_sub.items():
        gravar(os.path.join(saida, 'res', sub + '.json'), r)
    os.makedirs(os.path.join(saida, 'prints'), exist_ok=True)
    for qid, img in prints.items():
        with open(os.path.join(saida, 'prints', qid + '.webp'), 'wb') as f:
            f.write(data_uri_bytes(img))
    os.makedirs(os.path.join(saida, 'ic'), exist_ok=True)
    for k, v in icones.items():
        with open(os.path.join(saida, 'ic', k + '.webp'), 'wb') as f:
            f.write(data_uri_bytes(v))
    gravar(os.path.join(saida, 'figuras.json'), figuras)
    pasta_fi = os.path.join(ORIGEM, 'design', 'flash_img', m)
    if os.path.isdir(pasta_fi):
        os.makedirs(os.path.join(saida, 'flash_img'), exist_ok=True)
        for c in flash_img:
            p = os.path.join(pasta_fi, c['img'])
            if os.path.exists(p):
                shutil.copy(p, os.path.join(saida, 'flash_img', c['img']))
    return {
        'questoes': len(banco), 'resolucoes': sum(len(v) for v in res_por_sub.values()),
        'prints': len(prints), 'icones': len(icones), 'flash': len(materia['flash']),
        'completar': len(materia['essencial'].get('completar', [])),
    }


_CACHE_TEMA = {}


def icones_da_materia(m):
    """Ícones de tema enviados pelo dono (docs/icones/<matéria>/, comandos 19 e 23) são os ÚNICOS ícones da matéria
    no site: os antigos (de tema e de subtema, do protótipo ou das pranchas) não entram. Todo tema precisa ter o seu."""
    if m not in _CACHE_TEMA:
        _CACHE_TEMA[m] = {k: base64.b64encode(v).decode() for k, v in icones_tema.icones_materia(m).items()}
    return dict(_CACHE_TEMA[m])


def gera_icones_tema_ts():
    """src/dados/iconesTema.ts: temas que têm o ícone novo (o site desenha esses dentro do círculo claro)."""
    mapa = {m: sorted(icones_tema.arquivos_materia(m)) for m in icones_tema.materias_com_icones()}
    alvo = os.path.join(APP, 'src', 'dados', 'iconesTema.ts')
    with open(alvo, 'w', encoding='utf-8') as f:
        f.write('// Gerado por scripts/converte.py a partir de docs/icones/<matéria>/<id do tema>-<nome>.png (comandos 19 e 23 do dono).\n')
        f.write('// Temas com ícone novo: o arquivo é public/conteudo/<m>/ic/<id>.webp e aparece inteiro dentro do círculo claro.\n')
        f.write('export const ICONES_TEMA: Record<string, readonly string[]> = ' + json.dumps(mapa, ensure_ascii=False) + ';\n')


def converte_nova(m, amostra_ids=None):
    """Física, Geografia...: temas definidos, sem questões ainda (entram com as provas completas)."""
    materia = ler(os.path.join(FONTE_NOVAS, m + '.json'))
    materia.pop('_sobre', None)
    aplica_ajustes_temas(m, materia)  # 20/11/2026: nomes e áreas corrigidos (conteudo-fonte/ajustes-temas.json)
    banco = []
    icones = icones_da_materia(m)
    if amostra_ids is not None:
        return banco, materia, {}, {}, icones, {}
    saida = os.path.join(DESTINO, m)
    if os.path.isdir(saida):
        shutil.rmtree(saida)
    gravar(os.path.join(saida, 'materia.json'), materia)
    gravar(os.path.join(saida, 'banco.json'), banco)
    gravar(os.path.join(saida, 'figuras.json'), {})
    os.makedirs(os.path.join(saida, 'ic'), exist_ok=True)
    for k, v in icones.items():
        with open(os.path.join(saida, 'ic', k + '.webp'), 'wb') as f:
            f.write(base64.b64decode(v))
    return {'questoes': 0, 'temas': len(materia['modulos']), 'icones': len(icones)}


FONTE_PROVAS = os.path.join(APP, 'conteudo-fonte', 'provas')


def provas_fonte():
    """Provas completas recortadas (ferramentas/ingestao/recorta.py): metadados + questões válidas."""
    out = []
    if not os.path.isdir(FONTE_PROVAS):
        return out
    for pid in sorted(os.listdir(FONTE_PROVAS)):
        f = os.path.join(FONTE_PROVAS, pid, 'prova.json')
        if os.path.exists(f):
            p = ler(f)
            # prova ainda sendo gravada (outro processo recortando): sem todos os prints, fica para a próxima conversão
            falta = [q['print'] for q in p['questoes'] if not os.path.exists(os.path.join(FONTE_PROVAS, pid, q['print']))]
            if falta:
                print(f'  prova {pid} ignorada: {len(falta)} prints ainda não gravados')
                continue
            # resoluções aprovadas pela banca (resolvedor + corretor de fatos + corretor de didática + fatos de novo)
            # resolucoes.json (lotes antigos) + resolucoes-<matéria>.json (um por matéria, sessões em paralelo)
            res, res_mat = {}, {}
            for fr in sorted(glob.glob(os.path.join(FONTE_PROVAS, pid, 'resolucoes*.json'))):
                d = ler(fr)
                res.update(d)
                mm = re.match(r'resolucoes-([a-z]+)\.json$', os.path.basename(fr))
                if mm:
                    res_mat[mm.group(1)] = d
            if res:
                for q in p['questoes']:
                    # questão que mudou de matéria (19/11): vale a resolução da matéria atual, se já existir
                    rm = res_mat.get(q.get('materia'), {}).get(q['id'])
                    r = rm if rm and rm.get('aprovada') else res.get(q['id'])
                    if r and r.get('aprovada'):
                        q['res'] = dict(r['resolucao'])
                        for k in ('quadro', 'caminhos', 'visual'):
                            if r.get(k):
                                q['res'][k] = r[k]
                        for k in ('materia', 'tema', 'conteudo', 'nivel', 'conceito'):
                            if r.get(k) is not None:
                                q[k] = r[k]
                        # gabarito do Aprendice (princípio 2): sem gabarito publicado, a letra confirmada por dois
                        # especialistas às cegas fica gravada com a resolução (lote.py grava); o oficial, se houver, vale
                        ga = r.get('gabarito_aprendice') or {}
                        if not q.get('gab') and ga.get('letra'):
                            q['gab'], q['gab_fonte'] = ga['letra'], 'aprendice'
            for q in p['questoes']:
                if q.get('materia') in MATERIA_UNIDA:
                    q['materia'] = MATERIA_UNIDA[q['materia']]
            out.append(p)
    return out


def entrada_indice(p):
    # só as questões com gabarito entram no simulado (as sem gabarito, anuladas pela banca, ficam de fora: revisão
    # funcional de 15/12/2026); sem_gabarito guarda quantas são, para o tempo oficial continuar o da prova inteira
    com_gab = [q for q in p['questoes'] if q.get('gab')]
    areas = {}
    for q in com_gab:
        areas[q['area']] = areas.get(q['area'], 0) + 1
    e = {k: p.get(k) for k in ('id', 'catalogoId', 'escola', 'ano', 'fase', 'titulo', 'banca', 'duracao_horas',
                               'alternativas', 'total_oficial')} | {'questoes': len(com_gab), 'areas': areas}
    if len(com_gab) < len(p['questoes']):
        e['sem_gabarito'] = len(p['questoes']) - len(com_gab)
    return e


def anuladas_aprendice():
    """id da questão de prova -> motivo (conteudo-fonte/anuladas-aprendice.json)."""
    if not os.path.exists(ANULADAS_APRENDICE):
        return {}
    return {qid: v['motivo'] for qid, v in ler(ANULADAS_APRENDICE)['questoes'].items()}


def marca_anuladas_aprendice(provas):
    """Marca anuladaAprendice (motivo) na questão da prova completa. Questão antiga do banco sem a prova completa no site
    (31/12/2026) também pode estar na lista: quem a tira do ar é aplica_anuladas_aprendice. Id que não existe em nenhuma
    prova nem no banco antigo para a conversão com erro (lista desatualizada)."""
    an = anuladas_aprendice()
    achou = set()
    for p in provas:
        for pq in p['questoes']:
            if pq['id'] in an:
                pq['anuladaAprendice'] = an[pq['id']]
                achou.add(pq['id'])
    falta = set(an) - achou
    if falta:
        falta -= {q['id'] for m in MATERIAS for q in ler(os.path.join(ORIGEM, m, 'dados.json'))['banco']}
    if falta:
        raise SystemExit(f'anuladas-aprendice.json: ids que não estão em nenhuma prova nem no banco antigo: {sorted(falta)}')
    return len(achou)


def indisponiveis():
    """id da questão de prova -> motivo (conteudo-fonte/indisponiveis.json; decisão do dono de 19/11/2026)."""
    if not os.path.exists(INDISPONIVEIS):
        return {}
    return {qid: v['motivo'] for qid, v in ler(INDISPONIVEIS)['questoes'].items()}


def marca_indisponiveis(provas):
    """Marca indisponivelDono na questão da prova completa (sai do simulado da prova inteira). Não usa a chave
    'indisponivel' da fonte, que tira a questão do ar (pendente). Id da lista que não existe em nenhuma prova para a
    conversão com erro (lista desatualizada)."""
    ind = indisponiveis()
    achou = set()
    for p in provas:
        for pq in p['questoes']:
            if pq['id'] in ind:
                pq['indisponivelDono'] = ind[pq['id']]
                achou.add(pq['id'])
    falta = sorted(set(ind) - achou)
    if falta:
        raise SystemExit(f'indisponiveis.json: ids que não estão em nenhuma prova: {falta}')
    return len(achou)


# Nota da prova para o aluno (revisão de 21/11/2026, dados N2). O `nota` da fonte (conteudo-fonte/provas/<id>/prova.json)
# é o registro da coleta para o dono (de onde veio cada arquivo, cópias, acessos) e não muda; o `origem` continua com os
# endereços usados. No site vai só o que serve ao aluno: o nome de site didático (CLAUDE.md, "Questões de sites didáticos
# saem": nem nome) e os detalhes internos da coleta ("acesso automático", "link do dono", "cópia pública"...) saem.
NOTA_INTERNA = re.compile(
    r'brasil\s*escola|brasilescola|mundo\s*educa|prepara\s*enem|infoescola|estrat[eé]gia|curso[\s-]objetivo|'
    r'acesso autom|\bdono\b|\bdrive\b|c[oó]pia|daqui|n[aã]o respond|gab_preliminar|pacote|sess[aã]o d|tirad[oa] d|'
    r'\bocr\b|\btls\b|rob[oô]s|web\.archive|https?:|\w\.(?:br|com|org)\b|\bachad[oa]|apagad|reconferir|'
    r'n[aã]o conferid|arquivo|\blink\b|baixad|obtid|bloqueia|nota de rodap[eé]|no p[eé] da p[aá]gina', re.I)
# a nota aparece logo acima de "Começar simulado": número de questão com a letra do gabarito é a resposta por escrito
# (31/12/2026, varredura "resposta antes da hora": 9 questões em 8 provas)
NOTA_LETRA = re.compile(r'\b[Gg]abarito\s+(?:[ée]\s+)?[A-E]\b|\b[Qq]\.?\s*\d+\s*[=:]\s*[A-E]\b|\b(?:de|do)\s+[A-E]\s+para\s+(?:[oa]\s+)?[A-E]\b|'
                        r'\b[A-E]\s+(?:passou|mudou|foi)\s+(?:a|para)\s+[A-E]\b|\b(?:letra|alternativa|resposta)\s+[A-E]\b')

# reescritas de frases da coleta que têm uma parte útil ao aluno (aplicadas antes do filtro)
NOTA_REESCRITA = [
    (re.compile(r'\bNo pacote, só o gabarito'), 'Só o gabarito'),
    (re.compile(r'O arquivo "[^"]*" da Acafe é o gabarito PRELIMINAR'), 'Gabarito PRELIMINAR da Acafe'),
    (re.compile(r'O arquivo publicado como "gabarito oficial" traz o gabarito PRELIMINAR'),
     'O gabarito publicado como oficial é o PRELIMINAR'),
    (re.compile(r'O gabarito do pacote saiu'), 'O gabarito usado saiu'),
    (re.compile(r' de gabaritos do pacote '), ' de gabaritos '),
    (re.compile(r' foi achado \('), ' ('),
    (re.compile(r'^A notícia do Estratégia .*voltaram\.$'), ''),
    (re.compile(r'^Caderno [^.:]*: questões localizadas por OCR \(o print é a página original\)\.$'), ''),
    (re.compile(r'Gabarito definitivo/oficial não publicado ou não localizado; a questão entra com o gabarito do Aprendice '
                r'\(([^()]*)\) e fica fora do ar até lá\.'),
     r'Gabarito definitivo não publicado ou não localizado: vale o gabarito do Aprendice (\1).'),
]


def _sem_parenteses_internos(s):
    """Tira os parênteses (sem aninhar) que trazem detalhe interno."""
    while True:
        novo = re.sub(r'\s*\(([^()]*)\)', lambda m: '' if NOTA_INTERNA.search(m.group(1)) or NOTA_LETRA.search(m.group(1)) else m.group(0).replace('(', '\0').replace(')', '\1'), s)
        if novo == s:
            return s.replace('\0', '(').replace('\1', ')')
        s = novo


def _divide_fora_de_parenteses(s, sep):
    partes, nivel, atual, i = [], 0, '', 0
    while i < len(s):
        c = s[i]
        nivel += (c == '(') - (c == ')')
        if nivel == 0 and s.startswith(sep, i):
            partes.append(atual)
            atual, i = '', i + len(sep)
            continue
        atual += c
        i += 1
    return partes + [atual]


# Frases do registro sobre o gabarito que dependem do que o banco usa (revisão de 21/11/2026, dados R2): o registro
# conta a história da coleta ("no pacote, só o preliminar"; "definitivo não publicado ou não localizado"), e a nota
# para o aluno diz só o que vale hoje.
NOTA_SO_PRELIMINAR = re.compile(r'^No pacote, só o gabarito PRELIMINAR')
NOTA_SEM_DEFINITIVO = re.compile(r'^Gabarito definitivo/oficial não publicado ou não localizado; a questão entra com o '
                                 r'gabarito do Aprendice \(([^()]*)\) e fica fora do ar até lá\.?$')
NOTA_DEFINITIVO_PUBLICADO = re.compile(r'(?:definitivo|oficial após recursos|oficial pós-recursos)[^.]*foi publicado|'
                                       r'Gabarito oficial definitivo:', re.I)


def _frases_nota(nota):
    return re.split(r'(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9"(])', (nota or '').strip())


def _nota_conforme_gabarito(nota, prova):
    """Ajusta ao gabarito em uso as frases do registro que se contradizem quando o definitivo foi publicado:
    - o banco usa o oficial em todas (nenhuma com gabarito do Aprendice): saem "só o preliminar" e "definitivo não
      publicado... vale o gabarito do Aprendice" (ufrr-2024);
    - o definitivo foi publicado, mas ainda não foi conferido e vale o gabarito do Aprendice: a nota diz isso, em vez
      de "não publicado ou não localizado" (ime-2024, ime-2025, ufrr-2025, ufrr-2026)."""
    if not prova or not NOTA_DEFINITIVO_PUBLICADO.search(nota or ''):
        return nota
    usa_aprendice = any(q.get('gab_fonte') == 'aprendice' for q in prova.get('questoes', []))
    out = []
    for f in _frases_nota(nota):
        if NOTA_SO_PRELIMINAR.search(f):
            continue
        m = NOTA_SEM_DEFINITIVO.search(f)
        if m:
            if usa_aprendice:
                out.append('O gabarito definitivo foi publicado pela banca, mas ainda não foi conferido pelo Aprendice; '
                           f'até lá, vale o gabarito do Aprendice ({m.group(1)}).')
            continue
        out.append(f)
    return ' '.join(out)


def nota_aluno(nota, prova=None):
    """Texto da nota para o aluno: frase a frase, cada trecho com detalhe interno sai (o trecho útil antes de ', ' ou
    ': ' fica); frase que fica vazia sai inteira. Com a prova, as frases do gabarito seguem o que o banco usa."""
    frases = _frases_nota(_nota_conforme_gabarito(nota, prova))
    out = []
    for f in frases:
        for rx, novo in NOTA_REESCRITA:
            f = rx.sub(novo, f)
        f = _sem_parenteses_internos(f.strip().rstrip('.'))
        trechos = []
        for t in _divide_fora_de_parenteses(f, '; '):
            m = NOTA_LETRA.search(t)
            if m:
                # sem a letra, o que vem antes da vírgula fica solto ("a 32, na mesma página"): só vale o trecho antes de ': '
                k = t.rfind(': ', 0, m.start())
                e = t.rfind(' e ', max(k, 0), m.start())
                # "a questão 16 foi anulada e a 36 mudou de B para D": a primeira oração, inteira, fica
                k = e if k > 0 and e > 0 and re.search(r'\bfo(?:i|ram)\b', t[k:e]) else k
                t = t[:k] if k > 0 else ''
            m = NOTA_INTERNA.search(t)
            if m:
                # corta no último ', ' ou ': ' (fora de parênteses) antes do detalhe interno
                antes = t[:m.start()]
                cortes = [i for i in (antes.rfind(', '), antes.rfind(': ')) if i > 0]
                t = antes[:max(cortes)] if cortes else ''
                if NOTA_INTERNA.search(t) or t.count('(') != t.count(')'):
                    t = ''
            t = re.sub(r'\s+([;,.:])', r'\1', t).strip(' ,;:')
            if t:
                trechos.append(t)
        if trechos:
            s = '; '.join(trechos)
            out.append(s[0].upper() + s[1:] + '.')
    texto = ' '.join(out)
    assert not NOTA_INTERNA.search(texto) and not NOTA_LETRA.search(texto), texto
    return texto


def prova_publicada(p):
    """A prova como vai ao site: a anulada pelo Aprendice sai, como a anulada pela banca (que o recorte já tira), e o
    número dela fica em fora.anuladas_aprendice; a indisponível (dono, 19/11/2026) também sai, com o número em
    fora.indisponiveis. A nota vai só com o texto para o aluno (nota_aluno). A fonte não muda."""
    p = dict(p, nota=nota_aluno(p.get('nota'), p))
    p.pop('nota_revisoes', None)  # registro das correções da nota, só para o dono
    fora_ap = [q['n'] for q in p['questoes'] if q.get('anuladaAprendice')]
    fora_ind = [q['n'] for q in p['questoes'] if q.get('indisponivelDono') and not q.get('anuladaAprendice')]
    if not fora_ap and not fora_ind:
        return p
    out = dict(p)
    out['questoes'] = [q for q in p['questoes'] if not q.get('anuladaAprendice') and not q.get('indisponivelDono')]
    fora = dict(p.get('fora') or {})
    if fora_ap:
        fora['anuladas_aprendice'] = sorted(fora_ap)
    if fora_ind:
        fora['indisponiveis'] = sorted(fora_ind)
    out['fora'] = fora
    return out


def copia_provas(provas=None):
    """App completo: public/conteudo/provas/<id>/prova.json + q/<n>.webp e o índice."""
    destino = os.path.join(DESTINO, 'provas')
    if os.path.isdir(destino):
        shutil.rmtree(destino)
    indice, copias = [], []
    for p in (provas if provas is not None else provas_fonte()):
        d = os.path.join(destino, p['id'])
        os.makedirs(os.path.join(d, 'q'), exist_ok=True)
        # todos os prints, inclusive os da anulada pelo Aprendice (a questão continua no banco, fora do ar, com o print)
        copias += [(os.path.join(FONTE_PROVAS, p['id'], q['print']), os.path.join(d, q['print'])) for q in p['questoes']]
        p = prova_publicada(p)
        gravar(os.path.join(d, 'prova.json'), p)
        indice.append(entrada_indice(p))
    # são ~27 mil prints: copiados em paralelo (o tempo é todo do disco); erro em qualquer cópia para a conversão
    with ThreadPoolExecutor(8) as ex:
        for _ in ex.map(lambda par: shutil.copy(*par), copias, chunksize=64):
            pass
    gravar(os.path.join(destino, 'indice.json'), indice)
    return {'provas': len(indice), 'questoes': sum(x['questoes'] for x in indice)}


# ---------------------------------------------------------------------------------------------------------------
# Questões das provas completas nos exercícios das matérias (comando 14 do dono: "para simulados e exercícios").
# Cada questão de prova classificada (materia, tema, conteudo, nivel) entra no banco da matéria com o id da prova
# (estável), a fonte (caderno oficial), o print e o gabarito oficial. A questão que JÁ existe no banco antigo
# (mesma prova, mesmo número e mesmo texto) não entra de novo: fica a antiga, com o id dela (princípio 7) e a
# resolução aprovada. Texto e transcrição (pesados) ficam em <m>/txt/<conteúdo>.json, lidos com a questão.

# escola do banco antigo -> id do catálogo (o mesmo de src/dados/provas.ts, mais a Fatec)
CATALOGO_ESCOLA = {'Fuvest': 'fuvest', 'Unesp': 'unesp', 'Santa Casa (FCMSCSP)': 'santacasa', 'Albert Einstein': 'einstein',
                   'São Camilo': 'saocamilo', 'Famema': 'famema', 'FMJ (Jundiaí)': 'fmj', 'ENEM': 'enem', 'Enem': 'enem',
                   'Fatec': 'fatec'}
LETRAS = 'ABCDE'


def palavras(s):
    import unicodedata
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    return {w for w in re.findall(r'[a-z0-9]+', s) if len(w) >= 4}


def parecido(a, b):
    """Quanto do texto menor aparece no maior (0 a 1)."""
    return len(a & b) / min(len(a), len(b)) if a and b else 0.0


def acha_duplicatas(provas, antigos):
    """Questão de prova -> questão do banco antigo que é a mesma. Mesma instituição e ano, e:
    mesmo número com texto parecido (>= 0,5), ou texto quase igual (>= 0,9) e mesmo gabarito
    (cadernos com numeração diferente, como as cores do ENEM). Um para um, do par mais parecido ao menos.
    Questões que só dividem o texto-base (63, 64, 65 sobre o mesmo poema) têm números e gabaritos diferentes."""
    por_chave = {}
    for m, banco in antigos.items():
        for q in banco:
            q = dict(q, _m=m, _w=palavras(q['enun'] + ' ' + ' '.join(q['alts'].values())))
            for esc in {CATALOGO_ESCOLA.get(q['escola'], q['escola']), q['escola']}:
                por_chave.setdefault((esc, q['ano'][:4]), []).append(q)
    pares = []
    for p in provas:
        cand = {id(q): q for esc in (p.get('catalogoId'), p['escola']) for q in por_chave.get((esc, str(p['ano'])[:4]), [])}.values()
        if not cand:
            continue
        for pq in p['questoes']:
            w = palavras(pq.get('texto', ''))
            for q in cand:
                s = parecido(w, q['_w'])
                if (q['n'] == str(pq['n']) and s >= 0.5) or (s >= 0.9 and q['gab'] == pq['gab']):
                    pares.append((s + (1 if q['n'] == str(pq['n']) else 0), pq['id'], q['id'], q['_m'], q['gab'] == pq['gab']))
    dup, usados = {}, set()
    for _, pid, qid, m, mesmo_gab in sorted(pares, reverse=True):
        if pid in dup or qid in usados:
            continue
        dup[pid] = {'m': m, 'id': qid, 'mesmo_gab': mesmo_gab}
        usados.add(qid)
    return dup


def questao_da_prova(p, pq):
    """Questão de prova no formato do banco (leve) e o texto dela (vai para txt/<conteúdo>.json)."""
    caderno = (pq.get('caderno') and p['fontes'].get(pq['caderno'])) or next(iter(p['fontes'].values()), '')
    tr = pq.get('transcricao')
    q = {
        'id': pq['id'], 'escola': p['escola'], 'ano': str(p['ano']), 'n': str(pq['n']), 'banca': p.get('banca') or '',
        'fase': p.get('fase') or '', 'enun': '', 'alts': {l: '' for l in LETRAS[:p.get('alternativas') or 5]},
        'gab': pq.get('gab') or '', 'modulo': pq['tema'], 'sub': pq['conteudo'], 'dif': inteiro(pq.get('nivel'), 5), 'degrau': 0,
        'conceito': pq.get('conceito') or '', 'pista': '', 'url': caderno, 'origem': 'prova', 'figura': not tr,
        'print': 'provas/' + p['id'] + '/' + pq['print'], 'prova': p['id'], 'txt': 1,
    }
    if pq.get('nq'):   # número impresso no caderno oficial, com o dia/caderno (ex.: "9 (2º dia)"); 'n' segue a ordem da prova
        q['nq'] = pq['nq']
    if not caderno.startswith('http'):
        q['pendente'] = 'sem link da fonte'
    # princípio 2 (dono, 11/11/2026): sem gabarito publicado (ou só preliminar), a questão fica fora do ar até ganhar o
    # gabarito do Aprendice (dois especialistas, às cegas, na mesma letra; e a do preliminar, se houver)
    if pq.get('gab_fonte') in ('aprendice', 'resolucao'):
        q['gabFonte'] = pq['gab_fonte']
    if not pq.get('gab'):
        q['gab'] = ''
        q['pendente'] = 'gabarito do Aprendice em preparação'
    # decisão do dono (11/11/2026): questão marcada como indisponível na prova sai do ar (nada é apagado; tirar a marca a devolve)
    if pq.get('indisponivel'):
        q['pendente'] = 'indisponível: ' + str(pq['indisponivel'])
    texto = {'enun': pq.get('texto') or ''}
    if tr:
        texto['transcricao'] = tr
    return q, texto


def liga_provas(provas):
    """Grava as questões das provas no banco de cada matéria (depois de converter as matérias e copiar as provas)."""
    todas = MATERIAS + NOVAS
    bancos = {m: ler(os.path.join(DESTINO, m, 'banco.json')) for m in todas}
    subs = {m: {s['id'] for x in ler(os.path.join(DESTINO, m, 'materia.json'))['modulos'] for s in x['subs']} for m in todas}
    dup = acha_duplicatas(provas, {m: bancos[m] for m in MATERIAS})
    ids = {q['id'] for b in bancos.values() for q in b}
    antes = {m: len(bancos[m]) for m in todas}
    textos = {m: {} for m in todas}
    res_novas = {m: {} for m in todas}
    res_antigas = {}  # resolução aprovada da prova para a questão antiga que ainda não tem
    fora = {'sem_classificacao': 0, 'conteudo_desconhecido': 0, 'gabarito_invalido': 0}
    oficiais = []  # duplicatas: (prova, questão da prova, questão antiga que fica)
    troca = sub_troca()
    for p in provas:
        for pq in p['questoes']:
            m = pq.get('materia')
            if pq['id'] in troca and pq.get('conteudo') and troca[pq['id']].split('.')[0][0] == pq['conteudo'][0]:
                # comando 21: ocupa o lugar de uma questão de site, no mesmo conteúdo dela (a fonte não muda)
                pq = dict(pq, conteudo=troca[pq['id']], tema=troca[pq['id']].split('.')[0])
            if pq['id'] in dup:
                d = dup[pq['id']]
                if pq.get('res'):
                    res_antigas[d['id']] = (d['m'], pq['res'])
                oficiais.append((p, pq, d))
                continue
            if m not in bancos or not pq.get('tema') or not pq.get('conteudo') or not pq.get('nivel'):
                fora['sem_classificacao'] += 1
                continue
            if pq['conteudo'] not in subs[m]:
                fora['conteudo_desconhecido'] += 1
                continue
            if pq.get('gab') not in (None, '') and pq.get('gab') not in LETRAS:
                fora['gabarito_invalido'] += 1   # sem gabarito (None) entra fora do ar, à espera do gabarito do Aprendice
                continue
            if pq['id'] in ids:
                raise SystemExit(f"id repetido entre o banco e a prova {p['id']}: {pq['id']}")
            ids.add(pq['id'])
            q, texto = questao_da_prova(p, pq)
            bancos[m].append(q)
            textos[m].setdefault(q['sub'], {})[q['id']] = texto
            if pq.get('res'):
                res_novas[m].setdefault(q['sub'], {})[q['id']] = pq['res']
    # Duplicata: fica o id antigo (progresso, resolução e classificação), mas o que o aluno vê passa a ser o da prova
    # oficial: print do PDF oficial, texto da camada de texto, transcrição, número e link (pedido do coordenador no
    # comando 21: a antiga 7fa8608d, Fatec 2020 q4, tinha a alternativa E transcrita errada; a versão da prova vale).
    por_id = {(m, q['id']): q for m in MATERIAS for q in bancos[m]}
    for p, pq, d in oficiais:
        q = por_id[(d['m'], d['id'])]
        # a classificação é a da antiga (a duplicata pode nem ter sido classificada)
        qn, texto = questao_da_prova(p, dict(pq, tema=q['modulo'], conteudo=q['sub'], nivel=q['dif']))
        for k in ('escola', 'ano', 'n', 'banca', 'fase', 'enun', 'alts', 'url', 'origem', 'figura', 'print', 'txt'):
            q[k] = qn[k]
        q['provaOficial'] = p['id']  # não usa 'prova': o id continua sendo o antigo, que não está no prova.json
        q.pop('pendente', None)
        if qn.get('pendente'):
            q['pendente'] = qn['pendente']
        textos[d['m']].setdefault(q['sub'], {})[q['id']] = texto
    # resoluções aprovadas da prova para questões antigas sem resolução (mesma questão, id antigo)
    sub_antigo = {q['id']: q['sub'] for m in MATERIAS for q in bancos[m]}
    n_res_antigas = 0
    for qid, (m, r) in res_antigas.items():
        f = os.path.join(DESTINO, m, 'res', sub_antigo[qid] + '.json')
        atual = ler(f) if os.path.exists(f) else {}
        if qid not in atual:
            atual[qid] = r
            gravar(f, atual)
            n_res_antigas += 1
    for m in todas:
        gravar(os.path.join(DESTINO, m, 'banco.json'), bancos[m])
        pasta = os.path.join(DESTINO, m, 'txt')
        if os.path.isdir(pasta):
            shutil.rmtree(pasta)
        for sub, t in textos[m].items():
            gravar(os.path.join(pasta, sub + '.json'), t)
        for sub, r in res_novas[m].items():
            f = os.path.join(DESTINO, m, 'res', sub + '.json')
            atual = ler(f) if os.path.exists(f) else {}
            atual.update(r)
            gravar(f, atual)
    rel = {m: {'antes': antes[m], 'depois': len(bancos[m])} for m in todas}
    rel['duplicatas'] = len(dup)
    rel['duplicatas_gabarito_diferente'] = sorted(pid for pid, d in dup.items() if not d['mesmo_gab'])
    rel['resolucoes_para_antigas'] = n_res_antigas
    rel['duplicatas_com_conteudo_oficial'] = len(oficiais)
    rel['fora'] = fora
    # registro: questão da prova -> questão do banco antigo que ficou no lugar dela (o teste confere)
    gravar(os.path.join(DESTINO, 'duplicatas-provas.json'), {pid: d['m'] + '/' + d['id'] for pid, d in sorted(dup.items())})
    return rel


# ---------------------------------------------------------------------------------------------------------------
# Região da prova de cada questão (pedido do dono, 09/11/2026: "o aluno que vai fazer prova no Sul pratica com provas do
# Sul; o de São Paulo, com provas de São Paulo"). Regiões de prática: nac (ENEM), sp (São Paulo, separado do Sudeste),
# se (RJ, MG, ES), sul, ne, no, co. Cada questão do banco ganha 'rg' (região) e 'uf' (estado da prova; ENEM sem uf).
# De onde vem: a prova completa da questão (prova.json -> catalogoId -> catálogo); a escola do banco antigo
# (CATALOGO_ESCOLA -> catálogo); ou a tabela ESCOLA_UF abaixo, para provas que não estão no catálogo.
REGIAO_DA_UF = {
    'SP': 'sp', 'RJ': 'se', 'MG': 'se', 'ES': 'se', 'PR': 'sul', 'SC': 'sul', 'RS': 'sul',
    'BA': 'ne', 'SE': 'ne', 'AL': 'ne', 'PE': 'ne', 'PB': 'ne', 'RN': 'ne', 'CE': 'ne', 'PI': 'ne', 'MA': 'ne',
    'AM': 'no', 'PA': 'no', 'AC': 'no', 'RO': 'no', 'RR': 'no', 'AP': 'no', 'TO': 'no',
    'GO': 'co', 'MT': 'co', 'MS': 'co', 'DF': 'co',
}
# provas fora do catálogo nacional (catalogoId sem ficha) ou escolas antigas sem catalogoId
ESCOLA_UF = {'Fema': 'SP', 'fema': 'SP', 'Sírio-Libanês': 'SP', 'FMJ (Jundiaí)': 'SP', 'Fatec': 'SP', 'uemg': 'MG', 'anhembi': 'SP', 'Anhembi Morumbi': 'SP'}
CATALOGO_ARQ = os.path.join(APP, 'conteudo-fonte', 'catalogo-vestibulares.json')


def regiao_de(uf, regiao_catalogo=None):
    """(rg, uf) a partir do estado; ENEM (regiao 'Nacional' no catálogo) -> nac, sem uf."""
    if regiao_catalogo == 'Nacional':
        return 'nac', None
    rg = REGIAO_DA_UF.get((uf or '').upper())
    return (rg, uf.upper()) if rg else (None, None)


def marca_regioes():
    """Grava 'rg' e 'uf' em toda questão no ar do banco de cada matéria. Questão sem região derrubaria o filtro do aluno:
    a conversão para com erro se alguma ficar sem (as retiradas, que nunca aparecem, não precisam)."""
    cat = {p['id']: p for p in ler(CATALOGO_ARQ)['provas']}
    cat_prova = {}
    if os.path.isdir(FONTE_PROVAS):
        for pid in os.listdir(FONTE_PROVAS):
            f = os.path.join(FONTE_PROVAS, pid, 'prova.json')
            if os.path.exists(f):
                cat_prova[pid] = ler(f).get('catalogoId')

    def de_catalogo(cid):
        c = cat.get(cid)
        if c:
            return regiao_de(c.get('uf'), c.get('regiao'))
        return regiao_de(ESCOLA_UF.get(cid or ''))

    rel, sem = {}, []
    for m in MATERIAS + NOVAS:
        arq = os.path.join(DESTINO, m, 'banco.json')
        if not os.path.exists(arq):
            continue
        banco = ler(arq)
        conta = {}
        for q in banco:
            rg = uf = None
            pv = q.get('prova') or q.get('provaOficial')
            if pv:
                rg, uf = de_catalogo(cat_prova.get(pv) or pv.rsplit('-', 1)[0])
            if not rg:
                rg, uf = de_catalogo(CATALOGO_ESCOLA.get(q['escola']))
            if not rg:
                rg, uf = regiao_de(ESCOLA_UF.get(q['escola']))
            q.pop('rg', None)
            q.pop('uf', None)
            if rg:
                q['rg'] = rg
                if uf:
                    q['uf'] = uf
                conta[rg] = conta.get(rg, 0) + 1
            elif not q.get('retirada') and not q.get('pendente'):
                sem.append(f"{m}/{q['id']} ({q['escola']} {q['ano']})")
        gravar(arq, banco)
        rel[m] = dict(sorted(conta.items()))
    if sem:
        raise SystemExit(f'{len(sem)} questões sem região da prova (ajuste ESCOLA_UF em converte.py): ' + ', '.join(sem[:20]))
    return rel


def aplica_retiradas():
    """Comando 21, depois de montar os bancos: (1) confere que nenhuma questão de site entrou; (2) o treino geral
    (essencial.abc) troca cada id de site pela questão de prova equivalente da mesma matéria, ou tira da lista;
    (3) grava src/dados/questoesRetiradas.ts, que a migração do progresso (src/estado/migracao.ts) e o desempenho usam."""
    bancos = {m: ler(os.path.join(DESTINO, m, 'banco.json')) for m in MATERIAS + NOVAS}
    no_ar = {(m, q['id']): q for m, b in bancos.items() for q in b if not q.get('pendente')}
    for (m, qid), q in no_ar.items():
        if q.get('origem') == 'site' or q['escola'] in ('Brasil Escola', 'Mundo Educação', 'Mundo Educacao', 'Prepara Enem', 'InfoEscola'):
            raise SystemExit(f'questão de site no banco do site: {m}/{qid}')
    t = tri()
    destino = {}
    for sid, x in t.items():
        if (x['m'], sid) in no_ar:
            raise SystemExit(f'questão de site no banco do site: {sid}')
        p = x['para']
        destino[sid] = p if p and p in no_ar else None
    rel = {'retiradas': len(t), 'com_equivalente': sum(1 for v in destino.values() if v),
           'sem_equivalente_no_ar': sorted(sid for sid, x in t.items() if x['para'] and not destino[sid]), 'essencial': {}}
    for m in MATERIAS:
        f = os.path.join(DESTINO, m, 'materia.json')
        mat = ler(f)
        abc, novo = mat['essencial'].get('abc', []), []
        for qid in abc:
            if qid in t:
                d = destino[qid]
                qid = d[1] if d and d[0] == m else None
            if qid and qid not in novo:
                novo.append(qid)
        rel['essencial'][m] = {'antes': len(abc), 'depois': len(novo)}
        mat['essencial']['abc'] = novo
        gravar(f, mat)
    por_m = {}
    for sid, x in sorted(t.items()):
        v = [x['sub'], x['dif']] + (list(destino[sid]) if destino[sid] else [])
        por_m.setdefault(x['m'], {})[sid] = v
    alvo = os.path.join(APP, 'src', 'dados', 'questoesRetiradas.ts')
    with open(alvo, 'w', encoding='utf-8') as f:
        f.write('// Gerado por scripts/converte.py a partir de docs/provas/triagem-questoes-site.json (comando 21 do dono).\n')
        f.write('// Questões de sites didáticos que saíram do site: id -> [conteúdo, dificuldade, matéria e id da questão de prova\n')
        f.write('// equivalente (quando existe)]. O progresso do aluno nesses ids não se perde (src/estado/migracao.ts).\n')
        f.write("import type { MateriaId } from './tipos';\n\n")
        f.write('export type RetiradaBruta = [sub: string, dif: number, m?: MateriaId, id?: string];\n')
        f.write('export const RETIRADAS: Partial<Record<MateriaId, Record<string, RetiradaBruta>>> = ')
        f.write(json.dumps(por_m, ensure_ascii=False, separators=(',', ':')) + ';\n')
    return rel


def outra_materia():
    """id da questão de prova -> nome da matéria real, fora das 9 do site (conteudo-fonte/outra-materia.json)."""
    if not os.path.exists(OUTRA_MATERIA):
        return {}
    return {qid: v['materia'] for qid, v in ler(OUTRA_MATERIA)['questoes'].items()}


def marca_outra_materia_provas(provas):
    """Marca outraMateria na questão da prova completa (o simulado da prova inteira continua com todas, na posição e no
    número originais). Id da lista que não existe em nenhuma prova para a conversão com erro (lista desatualizada)."""
    om = outra_materia()
    achou = set()
    for p in provas:
        for pq in p['questoes']:
            if pq['id'] in om:
                pq['outraMateria'] = om[pq['id']]
                achou.add(pq['id'])
    falta = sorted(set(om) - achou)
    if falta:
        raise SystemExit(f'outra-materia.json: ids que não estão em nenhuma prova: {falta}')
    return len(achou)


def aplica_outra_materia():
    """Decisão do dono (13/11/2026), depois de ligar as provas: a questão de outra matéria (fora das 9) fica no banco
    com outraMateria e pendente 'outra matéria: <nome>' (o site tira as pendentes de toda listagem por matéria: temas,
    conteúdos, treinos, treino geral, revisão, busca, simulado por conteúdo e contagens) e sai do treino geral
    (essencial.abc). Nada é apagado e o id não muda (princípio 7). Vale também para a questão antiga do banco que ficou
    no lugar de uma duplicata da prova (duplicatas-provas.json)."""
    om = outra_materia()
    dup = ler(os.path.join(DESTINO, 'duplicatas-provas.json')) if os.path.exists(os.path.join(DESTINO, 'duplicatas-provas.json')) else {}
    alvo = dict(om)
    for pid, nome in om.items():
        if pid in dup:
            alvo[dup[pid].split('/', 1)[1]] = nome
    rel = {'lista': len(om), 'no_banco': {}, 'por_materia_real': {}}
    for m in MATERIAS + NOVAS:
        f = os.path.join(DESTINO, m, 'banco.json')
        if not os.path.exists(f):
            continue
        banco, n = ler(f), 0
        for q in banco:
            nome = alvo.get(q['id'])
            if nome:
                q['outraMateria'] = nome
                q['pendente'] = 'outra matéria: ' + nome
                n += 1
                rel['por_materia_real'][nome] = rel['por_materia_real'].get(nome, 0) + 1
        if n:
            gravar(f, banco)
            rel['no_banco'][m] = n
        fm = os.path.join(DESTINO, m, 'materia.json')
        mat = ler(fm)
        abc = mat.get('essencial', {}).get('abc') or []
        if any(i in alvo for i in abc):
            mat['essencial']['abc'] = [i for i in abc if i not in alvo]
            gravar(fm, mat)
    return rel


def aplica_anuladas_aprendice():
    """Decisão do dono (13/11/2026): a questão anulada pelo Aprendice fica no banco com anuladaAprendice (motivo) e
    pendente 'anulada pelo Aprendice: <motivo>' (o site tira as pendentes de toda listagem por matéria) e sai do treino
    geral (essencial.abc). Vale também para a questão antiga do banco que ficou no lugar de uma duplicata da prova.
    Nada é apagado e o id não muda (princípio 7)."""
    an = anuladas_aprendice()
    dup = ler(os.path.join(DESTINO, 'duplicatas-provas.json')) if os.path.exists(os.path.join(DESTINO, 'duplicatas-provas.json')) else {}
    alvo = dict(an)
    for pid, motivo in an.items():
        if pid in dup:
            alvo[dup[pid].split('/', 1)[1]] = motivo
    rel = {'lista': len(an), 'no_banco': {}}
    for m in MATERIAS + NOVAS:
        f = os.path.join(DESTINO, m, 'banco.json')
        if not os.path.exists(f):
            continue
        banco, n = ler(f), 0
        for q in banco:
            motivo = alvo.get(q['id'])
            if motivo:
                q['anuladaAprendice'] = motivo
                q['pendente'] = 'anulada pelo Aprendice: ' + motivo
                n += 1
        if n:
            gravar(f, banco)
            rel['no_banco'][m] = n
        fm = os.path.join(DESTINO, m, 'materia.json')
        mat = ler(fm)
        abc = mat.get('essencial', {}).get('abc') or []
        if any(i in alvo for i in abc):
            mat['essencial']['abc'] = [i for i in abc if i not in alvo]
            gravar(fm, mat)
    return rel


def aplica_indisponiveis():
    """Decisão do dono (19/11/2026): a questão indisponível fica no banco com indisponivel: true e sem gabarito (o site
    mostra o print com o selo "Questão indisponível", sem responder nem corrigir) e sai do treino geral (essencial.abc).
    Vale também para a questão antiga do banco que ficou no lugar de uma duplicata da prova. A pendência só de gabarito
    (gabarito do Aprendice em preparação) dá lugar ao selo; as outras (ex.: sem link da fonte) continuam fora do ar.
    Nada é apagado e o id não muda (princípio 7)."""
    ind = indisponiveis()
    dup = ler(os.path.join(DESTINO, 'duplicatas-provas.json')) if os.path.exists(os.path.join(DESTINO, 'duplicatas-provas.json')) else {}
    alvo = dict(ind)
    for pid, motivo in ind.items():
        if pid in dup:
            alvo[dup[pid].split('/', 1)[1]] = motivo
    rel = {'lista': len(ind), 'no_banco': {}}
    for m in MATERIAS + NOVAS:
        f = os.path.join(DESTINO, m, 'banco.json')
        if not os.path.exists(f):
            continue
        banco, n = ler(f), 0
        for q in banco:
            if q['id'] in alvo and not q.get('anuladaAprendice'):
                q['indisponivel'] = True
                q['gab'] = ''
                q.pop('gabFonte', None)
                q.pop('res', None)
                if str(q.get('pendente') or '').startswith('gabarito do Aprendice'):
                    del q['pendente']
                n += 1
        if n:
            gravar(f, banco)
            rel['no_banco'][m] = n
        fm = os.path.join(DESTINO, m, 'materia.json')
        mat = ler(fm)
        abc = mat.get('essencial', {}).get('abc') or []
        if any(i in alvo for i in abc):
            mat['essencial']['abc'] = [i for i in abc if i not in alvo]
            gravar(fm, mat)
    if sum(rel['no_banco'].values()) < len(ind):
        raise SystemExit(f"indisponiveis.json: {len(ind)} na lista, {sum(rel['no_banco'].values())} no banco")
    return rel


def pacotes_provas(pasta):
    """Prévia publicada: provas/indice.json + provas/<id>.json com os prints embutidos (reduzidos),
    servidos ao lado do HTML e lidos sob demanda."""
    from io import BytesIO
    from PIL import Image
    destino = os.path.join(pasta, 'provas')
    os.makedirs(destino, exist_ok=True)
    indice = []
    provas = provas_fonte()
    marca_outra_materia_provas(provas)
    marca_anuladas_aprendice(provas)
    marca_indisponiveis(provas)
    for p in map(prova_publicada, provas):
        prints = {}
        for q in p['questoes']:
            im = Image.open(os.path.join(FONTE_PROVAS, p['id'], q['print'])).convert('RGB')
            if im.width > 760:
                im = im.resize((760, round(im.height * 760 / im.width)), Image.LANCZOS)
            b = BytesIO()
            im.save(b, 'WEBP', quality=60, method=6)
            prints[q['id']] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
        pacote = dict(p)
        pacote['prints'] = prints
        alvo = os.path.join(destino, p['id'] + '.json')
        with open(alvo, 'w', encoding='utf-8') as f:
            json.dump(pacote, f, ensure_ascii=False, separators=(',', ':'))
        indice.append(entrada_indice(p))
        print(f"  pacote {p['id']}: {os.path.getsize(alvo) / 1e6:.1f} MB")
    gravar(os.path.join(destino, 'indice.json'), indice)


def copia_comuns():
    """Logos de provas (as fontes ficam em src/assets/fontes, versionadas)."""
    os.makedirs(os.path.join(DESTINO, 'logos'), exist_ok=True)
    for f in ('fuvest.png', 'saocamilo.jpg'):
        shutil.copy(os.path.join(ORIGEM, 'design', 'logos', f), os.path.join(DESTINO, 'logos', f))


def gera_logo_ts():
    """Antigo: gerava src/ui/logo-path.ts do logo do protótipo. Não é mais chamado (logo novo de 03/12/2026)."""
    lg = ler(os.path.join(ORIGEM, 'design', 'marca', 'logo.json'))
    alvo = os.path.join(APP, 'src', 'ui', 'logo-path.ts')
    os.makedirs(os.path.dirname(alvo), exist_ok=True)
    with open(alvo, 'w', encoding='utf-8') as f:
        f.write('// Gerado por scripts/converte.py a partir de app-atual/design/marca/logo.json (logo manuscrito do APRENDICE).\n')
        f.write('export const LOGO = ' + json.dumps({'W': lg['W'], 'H': lg['H'], 'd': lg['d']}) + ' as const;\n')


def reduz(data_uri_ou_b64, larg, qual=72):
    """Só para a prévia de arquivo único: reduz a imagem (o app completo usa os arquivos originais)."""
    from io import BytesIO
    from PIL import Image
    im = Image.open(BytesIO(data_uri_bytes(data_uri_ou_b64)))
    if im.width > larg:
        im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    out = BytesIO()
    im.save(out, 'WEBP', quality=qual, method=6)
    return base64.b64encode(out.getvalue()).decode()


def amostra():
    """Prévia de arquivo único: todas as matérias com metadados completos, mas prints/resoluções só de
    alguns conteúdos, para o HTML caber em poucos MB."""
    pacote = {'materias': {}}
    for m in MATERIAS:
        banco, materia, res, prints, icones, figuras = converte_materia(m, amostra_ids=True)
        # 2 conteúdos por matéria: os de escada mais longa no 1º módulo e num módulo do meio
        por_sub = {}
        for q in banco:
            por_sub.setdefault(q['sub'], []).append(q)
        mods = [x['id'] for x in materia['modulos']]
        escolhidos = []
        for mid in (mods[0], mods[len(mods) // 2]):
            subs = sorted((s for s in por_sub if s.startswith(mid + '.')), key=lambda s: -len(por_sub[s]))
            if subs:
                escolhidos.append(subs[0])
        ids_print = {q['id'] for s in escolhidos for q in por_sub[s][:8]}
        # questões do treino geral também (primeiras 8)
        ids_print |= set(materia['essencial'].get('abc', [])[:6])
        pacote['materias'][m] = {
            'banco': banco,
            'materia': materia,
            'res': {s: {k: v for k, v in r.items() if k in ids_print} for s, r in res.items() if any(k in ids_print for k in r)},
            'prints': {k: 'data:image/webp;base64,' + reduz(v, 680, 58) for k, v in prints.items() if k in ids_print},
            'icones': {k: reduz(v, 112, 78) for k, v in icones.items()},
            'figuras': {},
            'amostra': escolhidos,
        }
    for m in NOVAS:
        banco, materia, res, prints, icones, figuras = converte_nova(m, amostra_ids=True)
        pacote['materias'][m] = {'banco': banco, 'materia': materia, 'res': {}, 'prints': {},
                                 'icones': {k: reduz(v, 112, 78) for k, v in icones.items()}, 'figuras': {}, 'amostra': []}
    alvo = os.path.join(APP, 'src', 'previa', 'dados.json')
    gravar(alvo, pacote)
    print('amostra gravada:', alvo, round(os.path.getsize(alvo) / 1e6, 1), 'MB')


def marca_resolvidas():
    """Treino geral de todas as matérias (comando 32): marca no banco (cr = 1) as questões que já têm resolução comentada
    em res/<conteúdo>.json, para o sorteio preferir as que mostram a correção em 4 blocos. Roda por último (as resoluções
    mudam de lugar ao ligar provas e retirar questões de site)."""
    total = {}
    for m in MATERIAS + NOVAS:
        pasta = os.path.join(DESTINO, m)
        arq = os.path.join(pasta, 'banco.json')
        if not os.path.exists(arq):
            continue
        com = set()
        pr = os.path.join(pasta, 'res')
        if os.path.isdir(pr):
            for f in os.listdir(pr):
                if f.endswith('.json'):
                    com |= set(ler(os.path.join(pr, f)).keys())
        banco = ler(arq)
        for q in banco:
            if q['id'] in com or q.get('res'):
                q['cr'] = 1
            else:
                q.pop('cr', None)
        gravar(arq, banco)
        total[m] = sum(1 for q in banco if q.get('cr'))
    return total


TREINO_N = 40          # questões do treino geral por matéria nova
TREINO_COBERTURA = 0.6  # temas que mais caem: os de maior frequência no banco até cobrir 60% das questões (no mínimo 4)


def treino_geral_novas():
    """Treino geral das matérias novas (Física, Geografia, História, Inglês, Filosofia e Sociologia): só conteúdo já
    aprovado. Questões: ~40 questões reais de prova do banco, dos temas que mais caem (frequência no banco), níveis 1-6
    (metade básico, metade intermediário), preferindo as que têm resolução; escolha determinística (hash do id), sem
    mudar id nenhum. Os flashcards e as frases para completar não são feitos aqui: vêm prontos de
    conteudo-fonte/materias/<m>.json (`flash` e `essencial.completar`), e converte_nova já os levou para o materia.json.
    Os campos 'flashcards', 'frases' e 'obs' do relatório são de antes disso e não contam o que vem da fonte. Roda depois
    de marca_resolvidas (usa cr)."""
    rel = {}
    for m in NOVAS:
        f = os.path.join(DESTINO, m, 'materia.json')
        if not os.path.exists(f):
            continue
        mat, banco = ler(f), ler(os.path.join(DESTINO, m, 'banco.json'))
        if mat['essencial'].get('abc'):
            rel[m] = {'questoes': len(mat['essencial']['abc']), 'obs': 'lista já existente mantida'}
            continue

        def valida(q):
            g = q.get('gab') or ''
            return (q.get('origem') == 'prova' and not q.get('pendente') and not q.get('retirada') and not q.get('indisponivel') and len(g) == 1
                    and g in 'ABCDE' and 'ABCDE'.index(g) < len(q.get('alts') or []))
        validas = [q for q in banco if valida(q)]
        freq = {}
        for q in validas:
            freq[q['modulo']] = freq.get(q['modulo'], 0) + 1
        ordem = sorted(freq, key=lambda k: (-freq[k], k))
        temas, soma = [], 0
        for k in ordem:
            if len(temas) >= 4 and soma >= TREINO_COBERTURA * len(validas):
                break
            temas.append(k)
            soma += freq[k]
        # vagas por tema, proporcionais à frequência (maiores restos), no mínimo 2
        alvo = {k: TREINO_N * freq[k] / soma for k in temas}
        vagas = {k: max(2, int(alvo[k])) for k in temas}
        for k in sorted(temas, key=lambda k: (-(alvo[k] - int(alvo[k])), k)):
            if sum(vagas.values()) >= TREINO_N:
                break
            vagas[k] += 1
        while sum(vagas.values()) > TREINO_N:
            k = max(temas, key=lambda k: (vagas[k] - alvo[k], k))
            vagas[k] -= 1
        h = lambda q: hashlib.md5(q['id'].encode()).hexdigest()
        escolhidas = {}
        for k in temas:
            qs = [q for q in validas if q['modulo'] == k and 1 <= int(q.get('dif') or 0) <= 6]
            # por conteúdo (o que mais cai primeiro), cada um com a fila básico / intermediário
            por_sub = {}
            for q in qs:
                por_sub.setdefault(q['sub'], {'b': [], 'i': []})['b' if int(q['dif']) <= 3 else 'i'].append(q)
            for v in por_sub.values():
                for l in v.values():
                    l.sort(key=lambda q: (0 if q.get('cr') else 1, h(q)))
            subs = sorted(por_sub, key=lambda s: (-sum(len(l) for l in por_sub[s].values()), s))
            lista, nivel = [], 0
            while len(lista) < vagas[k] and any(l for v in por_sub.values() for l in v.values()):
                for s in subs:
                    if len(lista) >= vagas[k]:
                        break
                    fila = por_sub[s]['bi'[nivel % 2]] or por_sub[s]['ib'[nivel % 2]]
                    if fila:
                        lista.append(fila.pop(0))
                        nivel += 1
            escolhidas[k] = lista
        # intercala os temas (a ordem final é sorteada no site a cada rodada)
        abc = []
        while any(escolhidas.values()):
            for k in temas:
                if escolhidas[k]:
                    abc.append(escolhidas[k].pop(0)['id'])
        mat['essencial']['abc'] = abc
        gravar(f, mat)
        porid = {q['id']: q for q in banco}
        rel[m] = {'questoes': len(abc), 'temas': temas, 'basico': sum(1 for i in abc if int(porid[i]['dif']) <= 3),
                  'intermediario': sum(1 for i in abc if int(porid[i]['dif']) >= 4), 'com_resolucao': sum(1 for i in abc if porid[i].get('cr')),
                  'flashcards': 0, 'frases': 0,
                  'obs': 'sem flashcards e sem frases: os cartões e os slides "fixe" da revisão não têm o formato (pergunta curta / '
                         'resposta de uma frase; lacuna de um termo) sem escrever texto novo'}
    return rel


def marca_numero_print():
    """Onde está o número da questão dentro do print (dono, 07/12/2026: o número aparece só nos simulados da prova
    inteira; nas questões abertas pela aba Matérias o print não mostra o número). Mapa em
    conteudo-fonte/provas/numero-print.json, feito pelo leitor de imagem e conferido: {print: {"c": corte do topo em
    fração da largura} ou {"m": [x0, y0, x1, y1] em fração da largura e da altura}}. Vai para o banco como `np`."""
    arq = os.path.join(FONTE_PROVAS, 'numero-print.json')
    if not os.path.exists(arq):
        return 0
    mapa = ler(arq)
    n = 0
    for m in MATERIAS + NOVAS:
        f = os.path.join(DESTINO, m, 'banco.json')
        if not os.path.exists(f):
            continue
        banco = ler(f)
        muda = False
        for q in banco:
            v = mapa.get(q.get('print') or f"{m}/prints/{q['id']}.webp")  # sem `print`: o do protótipo (res/ de app-atual)
            if v:
                q['np'] = v
                n += 1
                muda = True
        if muda:
            gravar(f, banco)
    return n


CAIU_DESDE = '2020'    # provas de 2020 em diante (raio-x: dono, 09/11/2026)
CAIU_MIN = 20          # a mesma régua de MIN_QUESTOES_PROVA (src/logica/hoje.ts): com menos que isto a prova não pesa


def marca_caiu(m='mat'):
    """"Tenho pouco tempo" no tabuleiro da Revisão (Aprovo do dono, 28/12/2026): quantas questões de cada capítulo caíram
    em cada prova do catálogo, contadas no banco que o aluno vê. Vai em <m>/revisao/geral.json como `caiu`:
    {"caps": [capítulos], "provas": {id do catálogo: [quantas em cada capítulo]}}. O conteúdo da questão leva ao capítulo do
    tópico de mesmo id ou, sem ele, do primeiro tópico que o cita. Os números não aparecem em tela nenhuma."""
    arq = os.path.join(DESTINO, m, 'revisao', 'geral.json')
    g = ler(arq)
    cap = {}
    for t in g['topicos']:
        for s in t['subs']:
            cap.setdefault(s, t['capitulo'])
    for t in g['topicos']:
        if t['id'] in cap:
            cap[t['id']] = t['capitulo']
    caps = list(dict.fromkeys(t['capitulo'] for t in g['topicos']))
    cat = {p['id'] for p in ler(CATALOGO_ARQ)['provas']}
    cat_prova = {}
    for pid in (os.listdir(FONTE_PROVAS) if os.path.isdir(FONTE_PROVAS) else []):
        f = os.path.join(FONTE_PROVAS, pid, 'prova.json')
        if os.path.exists(f):
            cat_prova[pid] = ler(f).get('catalogoId')
    provas = {}
    for q in ler(os.path.join(DESTINO, m, 'banco.json')):
        if any(q.get(k) for k in ('pendente', 'retirada', 'outraMateria', 'anuladaAprendice', 'indisponivel')) or q.get('origem') != 'prova':
            continue
        if str(q['ano'])[:4] < CAIU_DESDE or q['sub'] not in cap:
            continue
        pv = q.get('prova') or q.get('provaOficial')
        pid = CATALOGO_ESCOLA.get(q['escola']) or (pv and (cat_prova.get(pv) or pv.rsplit('-', 1)[0])) or q['escola'].lower()
        if pid in cat:
            provas.setdefault(pid, [0] * len(caps))[caps.index(cap[q['sub']])] += 1
    g['caiu'] = {'caps': caps, 'provas': {p: v for p, v in sorted(provas.items()) if sum(v) >= CAIU_MIN}}
    gravar(arq, g)
    return {p: sum(v) for p, v in g['caiu']['provas'].items()}


def marca_entrega():
    """Nome do conteúdo ou conceito que traz a alternativa certa e nenhuma outra: 'ent' na questão (scripts/entrega.py). Nas listas,
    enquanto ela espera ser refeita, a fonte aparece no lugar (app/src/logica/escada.ts)."""
    rel = {'lidas': 0, 'conteudo': 0, 'conceito': 0}
    for m in MATERIAS + NOVAS:
        arq = os.path.join(DESTINO, m, 'banco.json')
        if not os.path.exists(arq):
            continue
        banco, textos = ler(arq), {}
        for f in glob.glob(os.path.join(DESTINO, m, 'txt', '*.json')):
            textos.update(ler(f))
        nome = {s['id']: s['nome'] for x in ler(os.path.join(DESTINO, m, 'materia.json'))['modulos'] for s in x['subs']}
        for q in banco:
            q.pop('ent', None)
            if q.get('pendente') or q.get('outraMateria') or q.get('indisponivel') or not q.get('gab'):
                continue
            t = textos.get(q['id']) or {}
            alts = alternativas({**(q.get('alts') or {}), **((t.get('transcricao') or {}).get('alts') or {})}, t.get('enun') or q.get('enun'))
            if not alts:
                continue
            c, k = entrega(nome.get(q['sub'], ''), alts, q['gab']), entrega(q.get('conceito'), alts, q['gab'])
            rel['lidas'] += 1
            rel['conteudo'] += c
            rel['conceito'] += k
            if c or k:
                q['ent'] = c + 2 * k
        gravar(arq, banco)
    return rel


def marca_repetidas():
    """A mesma questão em dois cadernos da mesma prova (UEA por área, Unitins caderno 1 e 2) ou repetida em outra prova: as
    cópias ganham 'rep' (o id da que fica) e o site não mostra as duas na mesma lista (semRepetidas, logica/regiao.ts).
    Nada se apaga: cada id continua abrindo, com o que o aluno já respondeu, e a prova inteira mostra a dela.
    É a mesma quando o texto todo (enunciado e alternativas, em qualquer ordem) coincide; perguntas sobre o mesmo texto-base
    ficam abaixo de 0,95, e as do mesmo caderno nunca se comparam. Limites medidos nas publicadas em 31/12/2026. Fica a
    que tem resolução e, entre elas, a do caderno oficial (a P113600a, de um blog, escondia a da prova; 01/01/2027)."""
    def palavras_de(x):
        x = unicodedata.normalize('NFD', re.sub(r'[~*_]', '', x)).encode('ascii', 'ignore').decode().lower()
        return re.findall(r'[a-z0-9]+', x)

    def igual(a, b):
        return 2 * sum((a & b).values()) / (sum(a.values()) + sum(b.values()))

    rel = {}
    for m in MATERIAS + NOVAS:
        arq = os.path.join(DESTINO, m, 'banco.json')
        if not os.path.exists(arq):
            continue
        banco, textos = ler(arq), {}
        for f in glob.glob(os.path.join(DESTINO, m, 'txt', '*.json')):
            textos.update(ler(f))
        no_ar = {}
        for q in banco:
            q.pop('rep', None)
            if q.get('pendente') or q.get('retirada') or q.get('indisponivel') or q.get('outraMateria') or q.get('anuladaAprendice'):
                continue
            t = textos.get(q['id']) or {}
            alts = t.get('alts') or q.get('alts') or {}
            w = palavras_de((t.get('enun') or q.get('enun') or '') + ' ' + ' '.join(map(str, alts.values() if isinstance(alts, dict) else alts)))
            if len(w) >= 25:
                no_ar[q['id']] = (q, w, collections.Counter(w), q.get('prova') or q.get('provaOficial') or f"{q['escola']}|{q['ano']}|{q.get('fase') or ''}")
        # só se comparam as que dividem uma das palavras mais raras de cada uma
        quantas = collections.Counter(x for _, w, _, _ in no_ar.values() for x in set(w))
        por_palavra = collections.defaultdict(list)
        for i, (_, w, _, _) in no_ar.items():
            for x in sorted(set(w), key=lambda x: (quantas[x], x))[:8]:
                por_palavra[x].append(i)
        dono, vistos = {i: i for i in no_ar}, set()

        def raiz(i):
            while dono[i] != i:
                i = dono[i]
            return i
        for l in por_palavra.values():
            if len(l) > 40:
                continue
            for i, a in enumerate(l):
                for b in l[i + 1:]:
                    if (a, b) in vistos or no_ar[a][3] == no_ar[b][3]:
                        continue
                    vistos.add((a, b))
                    (qa, wa, ca, _), (qb, wb, cb, _) = no_ar[a], no_ar[b]
                    if min(len(wa), len(wb)) < 0.85 * max(len(wa), len(wb)):
                        continue
                    s = igual(ca, cb)
                    if s < 0.92:
                        continue
                    n = min(45, max(18, min(len(wa), len(wb)) // 3))   # a pergunta e as alternativas, no fim do texto
                    fim = igual(collections.Counter(wa[-n:]), collections.Counter(wb[-n:]))
                    mesmo_lugar = (qa['escola'], qa['ano'], qa['n']) == (qb['escola'], qb['ano'], qb['n'])
                    if s >= 0.965 or fim >= 0.95 or (mesmo_lugar and fim >= 0.6):
                        dono[raiz(a)] = raiz(b)
        grupos = collections.defaultdict(list)
        for i in no_ar:
            grupos[raiz(i)].append(no_ar[i][0])
        n = 0
        for g in grupos.values():
            if len(g) > 1:
                fica = min(g, key=lambda q: (not q.get('cr'), not (q.get('prova') or q.get('provaOficial')), q['ano'], q['id']))
                for q in g:
                    if q is not fica:
                        q['rep'] = fica['id']
                        n += 1
        if n:
            gravar(arq, banco)
        rel[m] = n
    return rel


def gera_indice_inicio():
    """Índice leve do Início (designer do Início + coordenação, 07/12/2026): só o que a Revisão de hoje precisa, para o
    Início não baixar o banco inteiro das 9 matérias. Por matéria, as questões que entram no banco do aluno (as mesmas
    de `monta` em src/dados/conteudo.ts: sem pendente, outra matéria, anulada pelo Aprendice nem indisponível), cada uma
    como [id, sub, dif, degrau, rg, escola, rep]; a escola só vai quando falta o rg (o site deduz a região por ela), e o
    rep, na cópia de outra questão (marca_repetidas).
    As retiradas já vêm no código do site (estado/migracao.ts). Não entra no relatório nem na versão do conteúdo."""
    out = {}
    for m in MATERIAS + NOVAS:
        lista = []
        for q in ler(os.path.join(DESTINO, m, 'banco.json')):
            if q.get('pendente') or q.get('outraMateria') or q.get('anuladaAprendice') or q.get('indisponivel'):
                continue
            rg = q.get('rg') or ''
            fim = ['' if rg else q.get('escola') or '', q['rep']] if q.get('rep') else [] if rg else [q.get('escola') or '']
            lista.append([q['id'], q['sub'], q['dif'], q.get('degrau') or 0, rg] + fim)
        out[m] = lista
    gravar(os.path.join(DESTINO, 'indice-inicio.json'), {'v': 1, 'm': out})
    return {m: len(l) for m, l in out.items()}


def main():
    if '--pacotes-provas' in sys.argv:
        pacotes_provas(sys.argv[sys.argv.index('--pacotes-provas') + 1])
        return
    # gera_logo_ts() desligado (dono, 03/12/2026): o logo novo (Dancing Script 700) mora em src/ui/logo-path.ts, versionado;
    # o logo antigo de app-atual/design/marca/logo.json fica só no protótipo.
    gera_icones_tema_ts()
    if AMOSTRA:
        copia_comuns()
        amostra()
        return
    os.makedirs(DESTINO, exist_ok=True)
    copia_comuns()
    capas.gera_ts(capas.gera(DESTINO))
    relatorio = {}
    for m in MATERIAS:
        relatorio[m] = converte_materia(m)
        print(m, relatorio[m])
    for m in NOVAS:
        relatorio[m] = converte_nova(m)
        print(m, relatorio[m])
    provas = provas_fonte()
    relatorio['outra_materia_nas_provas'] = marca_outra_materia_provas(provas)
    relatorio['anuladas_aprendice_nas_provas'] = marca_anuladas_aprendice(provas)
    relatorio['indisponiveis_nas_provas'] = marca_indisponiveis(provas)
    relatorio['provas'] = copia_provas(provas)
    print('provas completas', relatorio['provas'])
    relatorio['exercicios'] = liga_provas(provas)
    print('questões das provas nos exercícios', relatorio['exercicios'])
    relatorio['questoes_de_site'] = aplica_retiradas()
    print('questões de site fora do site', relatorio['questoes_de_site'])
    relatorio['outra_materia'] = aplica_outra_materia()
    print('questões de outra matéria (só no simulado da prova inteira)', relatorio['outra_materia'])
    relatorio['anuladas_aprendice'] = aplica_anuladas_aprendice()
    print('questões anuladas pelo Aprendice (fora do site)', relatorio['anuladas_aprendice'])
    relatorio['indisponiveis'] = aplica_indisponiveis()
    print('questões indisponíveis (selo no site, fora de treinos e simulados)', relatorio['indisponiveis'])
    relatorio['regioes'] = marca_regioes()
    print('região da prova de cada questão', relatorio['regioes'])
    relatorio['numero_no_print'] = marca_numero_print()
    print('número da questão escondido no print fora do simulado', relatorio['numero_no_print'])
    # revisão em slides: depois das matérias (alimenta a Teoria em cartões no materia.json de cada uma)
    relatorio['revisao'] = revisao.converte()
    print('revisão em slides', relatorio['revisao'])
    relatorio['revisao']['nomes_ajustados'] = aplica_ajustes_revisao()  # 20/11/2026: nome corrigido do tema também nos slides
    relatorio['caiu_na_prova'] = marca_caiu()
    print('questões por capítulo em cada prova (Tenho pouco tempo)', relatorio['caiu_na_prova'])
    relatorio['com_resolucao'] = marca_resolvidas()
    print('questões com resolução', relatorio['com_resolucao'])
    relatorio['repetidas'] = marca_repetidas()
    print('a mesma questão em outro caderno ou prova', relatorio['repetidas'])
    relatorio['rotulo_que_entrega'] = marca_entrega()
    print('nome do conteúdo ou conceito que traz a certa', relatorio['rotulo_que_entrega'])
    relatorio['resolucoes_das_irmas'] = resolucoes_das_irmas()
    print('resolução da questão antiga nas provas completas', relatorio['resolucoes_das_irmas']['embutidas'],
          '| fora, para conferir (relatorio.json):', len(relatorio['resolucoes_das_irmas']['fora']))
    relatorio['treino_geral'] = treino_geral_novas()
    print('treino geral das matérias novas', {m: v['questoes'] for m, v in relatorio['treino_geral'].items()})
    gravar(os.path.join(DESTINO, 'relatorio.json'), relatorio)
    # versão do conteúdo (para cache)
    h = hashlib.md5(json.dumps(relatorio, sort_keys=True).encode()).hexdigest()[:8]
    gravar(os.path.join(DESTINO, 'versao.json'), {'versao': h})
    print('índice leve do Início', gera_indice_inicio())


if __name__ == '__main__':
    main()
