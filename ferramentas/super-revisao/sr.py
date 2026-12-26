#!/usr/bin/env python3
"""Super revisão (dono, 23/11/2026; docs/revisao-site/super-revisao/PROTOCOLO.md): lotes de até 15 questões do mesmo
conteúdo para o professor e o aluno, e gravação das correções no arquivo-fonte de cada resolução.

Antes: `cd app && python3 scripts/converte.py` (o banco montado em app/public/conteudo é a base).

  python3 ferramentas/super-revisao/sr.py subs <m>               conteúdos da matéria, na ordem da revisão, com o nº
                                                                  de questões com resolução
  python3 ferramentas/super-revisao/sr.py lote <m> <sub> [k]     monta o lote k (1, 2, ...) do conteúdo: grava em
                                                                  docs/revisao-site/super-revisao/trabalho/ o arquivo do
                                                                  ALUNO (só a questão) e o do PROFESSOR (questão +
                                                                  gabarito + resolução como o site mostra)
  python3 ferramentas/super-revisao/sr.py leigo <lote> [id,id]  resolução de hoje sem a letra e o valor final, para o
                                                                  ALUNO LEIGO (<lote>.leigo1.json; refazer: leigo2...)
  python3 ferramentas/super-revisao/sr.py leigo-confere <lote> <saida.json>   compara as letras com o gabarito
  python3 ferramentas/super-revisao/sr.py fonte <id>             onde mora a resolução da questão
  python3 ferramentas/super-revisao/sr.py aplica <patch.json>    grava as correções: {"<id>": {"<campo>": valor}}
                                                                  campos da resolução (antes, pista, passos, resposta,
                                                                  checagem, erradas, armadilha, alerta, essencial) ou
                                                                  de fora dela (quadro, caminhos, visual). "erradas.B"
                                                                  e "passos.2" trocam só aquele item. Guarda o antes em
                                                                  <patch>.antes.json (para o professor novo conferir).
                                                                  --simula: só escreve o .antes.json (para conferir
                                                                  antes de gravar no repositório).

Onde se grava: questão de prova -> app/conteudo-fonte/provas/<prova>/resolucoes-<m>.json (ou resolucoes.json, lotes
antigos); questão antiga do protótipo (app-atual/, que não se altera) -> app/conteudo-fonte/correcoes-res/<m>.json,
que o converte.py aplica por cima da resolução antiga.
"""
import glob
import json
import os
import random
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PUB = os.path.join(RAIZ, 'app', 'public', 'conteudo')
PROVAS = os.path.join(RAIZ, 'app', 'conteudo-fonte', 'provas')
CORRECOES = os.path.join(RAIZ, 'app', 'conteudo-fonte', 'correcoes-res')
TRAB = os.path.join(RAIZ, 'docs', 'revisao-site', 'super-revisao', 'trabalho')
sys.path.insert(0, os.path.join(RAIZ, 'ferramentas', 'resolucoes'))
import lote as L  # noqa: E402

FORA = ('quadro', 'caminhos', 'visual')
TAM = 15


def ler(f, p=None):
    return L.ler(f, p)


def banco(m):
    """Banco montado do site; enquanto o converte.py remonta (pasta apagada), usa a cópia guardada em trabalho/."""
    copia = os.path.join(TRAB, f'banco-{m}.json')
    b = ler(os.path.join(PUB, m, 'banco.json'))
    if b is None:
        return ler(copia, [])
    if not os.path.exists(copia) or os.path.getmtime(copia) < os.path.getmtime(os.path.join(PUB, m, 'banco.json')):
        os.makedirs(TRAB, exist_ok=True)
        L.gravar(copia, b)
    return b


def res_pub(m, sub):
    return ler(os.path.join(PUB, m, 'res', sub + '.json'), {})


def ordem(q):
    alvo = L.ALVO.index(q['escola']) if q['escola'] in L.ALVO else len(L.ALVO)
    base = 0 if q['escola'] == 'ENEM' else (1 if q['escola'] in L.ALVO else 2)
    return (int(q.get('dif') or 0), base, alvo, q['escola'], str(q.get('ano')), str(q.get('prova', '')),
            int(re.sub(r'\D', '', str(q.get('n'))) or 0), q['id'])


def chave_sub(s):
    a, _, b = s.partition('.')
    return (a, int(b) if b.isdigit() else 999)


def questoes_do_sub(m, sub):
    r = res_pub(m, sub)
    return sorted([q for q in banco(m) if q['sub'] == sub and q['id'] in r], key=ordem), r


def cmd_subs(m):
    from collections import Counter
    r = {}
    for f in glob.glob(os.path.join(PUB, m, 'res', '*.json')):
        r.update(ler(f))
    c = Counter(q['sub'] for q in banco(m) if q['id'] in r)
    _, nomes = L.nomes_materia(m)
    for s in sorted(c, key=chave_sub):
        print(f'{s}\t{c[s]}\t{-(-c[s] // TAM)} lote(s)\t{nomes.get(s, "")}')
    print('total', sum(c.values()))


def fonte(qid, m=None):
    """(arquivo, tipo) onde mora a resolução: 'prova' (registro com 'resolucao') ou 'antiga' (camada de correção)."""
    for f in sorted(glob.glob(os.path.join(PROVAS, '*', 'resolucoes*.json'))):
        d = ler(f)
        if qid in d and d[qid].get('aprovada'):
            mm = re.match(r'resolucoes-([a-z]+)\.json$', os.path.basename(f))
            if m and mm and mm.group(1) != m:
                continue   # questão que mudou de matéria: vale a da matéria atual (converte.py)
            return f, 'prova'
    for f in sorted(glob.glob(os.path.join(PROVAS, '*', 'resolucoes*.json'))):
        d = ler(f)
        if qid in d and d[qid].get('aprovada'):
            return f, 'prova'
    return os.path.join(CORRECOES, (m or '') + '.json'), 'antiga'


def visto_no_site(r):
    """A resolução como o site mostra (sem o print)."""
    return {k: r.get(k) for k in ('resposta', 'armadilha', 'erradas', 'passos', 'quadro', 'visual', 'antes', 'pista',
                                  'checagem', 'alerta', 'essencial', 'caminhos') if r.get(k) not in (None, '', [], {})}


def cmd_lote(m, sub, k=1):
    qs, r = questoes_do_sub(m, sub)
    parte = qs[(k - 1) * TAM:k * TAM]
    if not parte:
        sys.exit(f'{sub}: não há lote {k} ({len(qs)} questões)')
    ents = {e['id']: e for e in L.entrada(m, [q for q in parte if q.get('print')])}
    for q in parte:
        if q['id'] not in ents:
            # questão antiga do protótipo: texto e alternativas do banco; o print é o do site
            pr = os.path.join('app', 'public', 'conteudo', m, 'prints', q['id'] + '.webp')
            ents[q['id']] = {'prova': f"{q['escola']} {q['ano']}" + (f" {q['fase']}" if q.get('fase') else '')
                             + f" · questão {q.get('n')}", 'letras': sorted(q.get('alts') or {}),
                             'texto_da_prova': q.get('enun', ''), 'alternativas': q.get('alts') or {},
                             'print': pr if os.path.exists(os.path.join(RAIZ, pr)) else '',
                             'tem_figura': bool(q.get('figura'))}
    aluno, prof = [], []
    for q in parte:
        e = ents[q['id']]
        base = {'id': q['id'], 'prova': e['prova'], 'nivel': q.get('dif'), 'letras': e['letras'],
                'texto_da_prova': e.get('texto_da_prova', ''), 'alternativas': e.get('alternativas', {}),
                'print': os.path.join(RAIZ, e['print']) if e['print'] else ''}
        if e.get('ler_o_print'):
            base['ler_o_print'] = True
        if e.get('tem_figura'):
            base['tem_figura'] = True
        aluno.append(base)
        p = dict(base, gabarito_oficial=q.get('gab'), resolucao_no_site=visto_no_site(r[q['id']]),
                 arquivo_fonte=os.path.relpath(fonte(q['id'], m)[0], RAIZ))
        if e.get('ocr_do_print'):
            p['ocr_do_print'] = e['ocr_do_print']
        if e.get('nota_gabarito'):
            p['nota_gabarito'] = e['nota_gabarito']
        if e.get('sobre_a_prova'):
            p['sobre_a_prova'] = e['sobre_a_prova']
        prof.append(p)
    os.makedirs(TRAB, exist_ok=True)
    nome = f'{m}-{sub}-{k}'
    fa, fp = os.path.join(TRAB, nome + '.aluno.json'), os.path.join(TRAB, nome + '.professor.json')
    L.gravar(fa, {'lote': nome, 'questoes': aluno})
    L.gravar(fp, {'lote': nome, 'questoes': prof})
    # a correção do aluno: os 4 blocos (sem antes/pista/checagem/essencial, que o site não mostra)
    cor = [{'id': p['id'], 'gabarito': p['gabarito_oficial'],
            **{c: p['resolucao_no_site'].get(c) for c in ('erradas', 'resposta', 'armadilha', 'passos', 'quadro')
               if p['resolucao_no_site'].get(c)}} for p in prof]
    L.gravar(os.path.join(TRAB, nome + '.correcao.json'), {'lote': nome, 'questoes': cor})
    print(f'{nome}: {len(parte)} questões (de {len(qs)} no conteúdo; lotes: {-(-len(qs) // TAM)})')
    print('aluno:', fa)
    print('professor:', fp)
    print('correcao (aluno, 2ª etapa):', os.path.join(TRAB, nome + '.correcao.json'))


def cmd_fonte(qid):
    for m in L.MATERIAS:
        if any(q['id'] == qid for q in banco(m)):
            print(m, *fonte(qid, m))
            return
    print('não achei', qid)


def materia_de(qid):
    for m in L.MATERIAS:
        if any(q['id'] == qid for q in banco(m)):
            return m
    return None


def troca(alvo, campo, valor):
    """campo 'erradas.B', 'passos.2' ou 'passos.2.conta' troca só aquele item (qualquer profundidade); 'campo' inteiro
    troca tudo. Valor None num item de lista remove o item. Devolve o valor antigo."""
    partes = campo.split('.')
    cont = alvo
    for k, p in enumerate(partes[:-1]):
        prox = partes[k + 1]
        chave = int(p) if isinstance(cont, list) else p
        if isinstance(cont, list):
            cont = cont[chave]
        else:
            if p not in cont:
                cont[p] = [] if (p == 'passos' or prox.isdigit()) else {}
            cont = cont[p]
    ult = partes[-1]
    if isinstance(cont, list):
        i = int(ult)
        antigo = cont[i] if i < len(cont) else None
        if valor is None:
            cont.pop(i)
        elif i < len(cont):
            cont[i] = valor
        else:
            cont.append(valor)
        return antigo
    antigo = cont.get(ult)
    cont[ult] = valor
    return antigo


def cmd_aplica(fp, simula=False):
    patch = ler(fp)
    antes = {}
    por_arquivo = {}
    for qid, campos in patch.items():
        m = materia_de(qid)
        if not m:
            sys.exit(f'{qid}: questão não está em nenhum banco')
        f, tipo = fonte(qid, m)
        por_arquivo.setdefault((f, tipo), []).append((qid, campos))
    for (f, tipo), itens in por_arquivo.items():
        d = ler(f, {})
        for qid, campos in itens:
            antes[qid] = {}
            if tipo == 'prova':
                reg = d[qid]
                for c, v in campos.items():
                    raiz = c.split('.')[0]
                    alvo = reg if raiz in FORA else reg['resolucao']
                    antes[qid][c] = troca(alvo, c, v)
                if not os.environ.get('SEM_MARCA'):  # correção em massa não conta como super revisão
                    reg.setdefault('super_revisao', []).append('2026-11-23')
            else:
                # resolução antiga: a camada guarda o registro inteiro corrigido (o converte.py troca pelo dele)
                if qid not in d:
                    m = materia_de(qid)
                    sub = next(q['sub'] for q in banco(m) if q['id'] == qid)
                    d[qid] = res_pub(m, sub)[qid]
                for c, v in campos.items():
                    antes[qid][c] = troca(d[qid], c, v)
        if not simula:
            L.gravar(f, d)
        print('simulado' if simula else 'gravado', os.path.relpath(f, RAIZ), len(itens))
    L.gravar(fp.replace('.json', '') + '.antes.json', antes)


def cmd_resumo(m):
    """Achados por conteúdo (docs/revisao-site/super-revisao/<m>-achados.jsonl)."""
    from collections import defaultdict
    f = os.path.join(RAIZ, 'docs', 'revisao-site', 'super-revisao', m + '-achados.jsonl')
    por = defaultdict(lambda: {'achados': 0, 'corrigidos': 0, 'questoes': set(), 'gabarito': 0})
    for linha in open(f, encoding='utf-8'):
        if not linha.strip():
            continue
        a = json.loads(linha)
        p = por[a.get('sub', '?')]
        p['achados'] += 1
        st = str(a.get('status', ''))
        if st.startswith('corrigido'):
            p['corrigidos'] += 1
            p['questoes'].add(a.get('id'))
        if st.startswith('gabarito'):
            p['gabarito'] += 1
    for s in sorted(por, key=chave_sub):
        p = por[s]
        print(f"| {s} | {p['achados']} | {p['corrigidos']} | {len(p['questoes'])} | {p['gabarito']} |")


def res_atual(qid, m):
    """A resolução de hoje (arquivo-fonte; questão antiga: camada de correção ou o site montado)."""
    f, tipo = fonte(qid, m)
    d = ler(f, {})
    if tipo == 'prova':
        r = dict(d[qid]['resolucao'])
        for k in FORA:
            if d[qid].get(k):
                r[k] = d[qid][k]
        return r
    if qid in d:
        return d[qid]
    sub = next(q['sub'] for q in banco(m) if q['id'] == qid)
    return res_pub(m, sub)[qid]


def mapa_simbolos(lote, qid, al):
    """Letra -> símbolo fixo da questão no material do leigo ([◆1], [◆2]...; não letras gregas, que em Física são partículas e ângulos): só tantos símbolos quantas são as
    alternativas da questão, em ordem sorteada (semente = id + lote, a mesma no leigo e no leigo-confere)."""
    qal = next((q for q in al['questoes'] if q['id'] == qid), {})
    letras_q = ''.join(qal.get('letras') or []) or 'ABCDE'
    simb = ['[◆1]', '[◆2]', '[◆3]', '[◆4]', '[◆5]'][:len(letras_q)]
    random.Random(qid + lote).shuffle(simb)
    mapa = dict(zip(letras_q, simb))
    mapa.update({L: '[?]' for L in 'ABCDE' if L not in mapa})
    return mapa


def cmd_leigo(lote, so=None):
    """Monta <lote>.leigo1.json (ou <lote>.leigoN.json): a resolução sem a letra certa e sem o valor final."""
    m = lote.split('-')[0]
    al = ler(os.path.join(TRAB, lote + '.aluno.json'))
    gab = {q['id']: q['gabarito_oficial'] for q in ler(os.path.join(TRAB, lote + '.professor.json'))['questoes']}
    ids = [q['id'] for q in al['questoes'] if not so or q['id'] in so]
    out = []
    for qid in ids:
        r = res_atual(qid, m)
        g = gab[qid]
        letra = re.compile(r'\b(alternativas?|letras?|op[çc][ãa]o|é a|é o)\s+([A-E])\b', re.I)
        # coordenação (02/12): cada letra escondida vira um símbolo fixo na questão ([◆1], [◆2]...; não letras gregas, que em Física são partículas e ângulos): a mesma letra
        # sempre o mesmo símbolo, letras diferentes símbolos diferentes; a ordem é sorteada para não entregar a letra
        mapa = mapa_simbolos(lote, qid, al)
        esc = lambda t: letra.sub(lambda x: x.group(1) + ' ' + mapa[x.group(2).upper()], str(t or ''))
        # o valor final: o texto da resposta depois de "Alternativa X —"
        final = re.sub(r'^\s*Alternativa\s+[A-E]\s*[—:-]\s*', '', str(r.get('resposta', ''))).strip(' .')
        # o texto da alternativa certa também some (ex.: "R$ 17,00"), e a letra entre parênteses ("351 (C)") vira símbolo
        qal = next((q for q in al['questoes'] if q['id'] == qid), {})
        alt_certa = str((qal.get('alternativas') or {}).get(g) or '').strip(' .')
        par = re.compile(r'\(([A-E])\)')
        # coordenação (03/12, SR-5): "Julgue C e D", "Teste a B", "Elimine A" também entregam a letra
        verbo = re.compile(r'\b([Jj]ulgue|[Ll]igue|[Mm]arque|[Ee]limine|[Dd]escarte|[Tt]este|[Cc]onfira|[Cc]ompare|[Vv]erifique|[Aa]nalise)(\s+(?:(?:a|as|o|os)\s+)?)'
                           r'([A-E](?:\s*(?:,|e)\s*[A-E])*)\b(?!\s*[–-]\s*[A-E])')
        def tira_verbo(t):
            return verbo.sub(lambda x: x.group(1) + x.group(2) + re.sub(r'[A-E]', lambda y: mapa[y.group(0)], x.group(3)), t)
        # SR-4 (03/12): letras em lista antes de ":" ("A e B: ... | C: ... | E: ...") também viram símbolo, senão a
        # que falta na lista entrega a resposta
        lista = re.compile(r'(^|\|\s*|;\s*)([A-E](?:(?:,\s*|\s+e\s+)[A-E])*)(?=\s*:)')
        # coordenação (03/12, SR-6): listas "alternativas A, C e D", "derruba B e C" e o rótulo "E: ..." também
        # entregam as letras; se a questão usa letras como rótulo (pontos A, B, C), só a forma "alternativa X" some
        LET = r'(?<![A-Za-zÀ-ú0-9\[])[A-E](?![A-Za-zÀ-ú0-9\]])'
        LISTA = LET + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + LET + r')+'
        rotulo = bool(re.search(r'(?<![A-Za-zÀ-ú0-9])[BCD](?![A-Za-zÀ-ú0-9])', str(qal.get('texto_da_prova') or '')))
        troca = lambda t: re.sub(LET, lambda y: mapa[y.group(0)], t)
        def tira_lista(t):
            t = re.sub(r'\b([Aa]lternativas?|[Ll]etras?)\s+(' + LET + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + LET + r')*)',
                       lambda x: x.group(1) + ' ' + troca(x.group(2)), t)
            # "A é correta", "E é falsa": veredito de alternativa, mesmo quando a questão usa letras como rótulo
            t = re.sub(LET + r'(?=\s+(?:é|está)\s+(?:correta|falsa|errada|verdadeira|certa|incorreta)\b)', lambda y: mapa[y.group(0)], t)
            if rotulo:
                return t
            t = re.sub(LISTA, lambda x: troca(x.group(0)), t)
            t = re.sub(r'(^|\|\s*|;\s*|\n)([A-E])(?=\s*:)', lambda x: x.group(1) + troca(x.group(2)), t)
            t = re.sub(r'\b([Dd]erruba[m]?|[Ee]limina[m]?|[Dd]escarta[m]?|[Ff]ica[m]?|[Ss]obra[m]?|[Rr]esta[m]?|[Ss]ó|[Ee]m)\s+(' + LET + ')',
                       lambda x: x.group(1) + ' ' + troca(x.group(2)), t)
            return t
        def tira(t):
            t = tira_lista(tira_verbo(esc(t)))
            t = par.sub(lambda x: '(' + mapa[x.group(1)] + ')', t)
            t = lista.sub(lambda x: x.group(1) + re.sub(r'[A-E]', lambda y: mapa[y.group(0)], x.group(2)), t)
            for v in (final, alt_certa):
                if v and len(v) >= 2 and re.search(r'\d', v) and v in t:
                    # só o número inteiro: "140" não some dentro de "1 140 000" nem de "1,140"
                    t = re.sub(r'(?<![\d.,])(?<!\d )' + re.escape(v) + r'(?![.,]?\d)(?! \d)', '???', t)
            return t
        def tira_txt(t):
            # faz, porque e pegadinha: se a questão não usa letras como rótulo, toda letra A–E solta é alternativa
            # ("Só C pesa 9b", "C cai", "A: 5 × 4²"); vira o símbolo
            t = tira(t)
            if rotulo:
                return t
            # "A base", "E o resto": artigo ou conjunção no começo da frase não é alternativa
            return re.sub(LET, lambda y: y.group(0) if (y.group(0) in 'AE' and re.match(r'\s+[a-zà-ú]', t[y.end():]))
                          else mapa[y.group(0)], t)
        passos = []
        for p in r.get('passos') or []:
            if p.get('tipo') == 'concluir':
                # o passo final fica (a explicação pode ser o que falta ao aluno); só o resultado some: o último
                # trecho da conta (depois da última seta) e a letra
                conta = str(p.get('conta') or '')
                partes_c = conta.rsplit('→', 1)
                if len(partes_c) == 2:
                    resto = tira(partes_c[0])
                    # o valor final costuma estar também depois do último "=" (ex.: "9/4 h = 2,25 h = 2 h 15 min")
                    if '=' in resto:
                        resto = resto.rsplit('=', 1)[0] + '= ??? '
                    conta = resto + '→ ???'
                else:
                    conta = '???'
                passos.append({'faz': tira_txt(p.get('faz')), 'conta': conta, 'porque': tira_txt(p.get('porque'))})
            else:
                passos.append({k: (tira if k == 'conta' else tira_txt)(p.get(k)) for k in ('faz', 'conta', 'porque') if p.get(k)})
        # as explicações das erradas ficam de fora: costumam citar o valor certo ("4% acima") e entregariam a resposta
        out.append({'id': qid, 'passos': passos, 'pegadinha': tira_txt(r.get('armadilha'))})
    n = 1
    while so and os.path.exists(os.path.join(TRAB, f'{lote}.leigo{n}.json')):
        n += 1
    nome = os.path.join(TRAB, f'{lote}.leigo{n}.json')
    L.gravar(nome, {'lote': lote, 'questoes': out})
    print(nome, len(out))


def cmd_leigo_confere(lote, saida):
    gab = {q['id']: q['gabarito_oficial'] for q in ler(os.path.join(TRAB, lote + '.professor.json'))['questoes']}
    s = ler(os.path.join(TRAB, saida))
    al = ler(os.path.join(TRAB, lote + '.aluno.json'))

    def letra_de(i, v):
        t = str(v.get('letra') or '').strip()
        if t.startswith('['):  # o leigo respondeu com o símbolo: volta para a letra
            inv = {sb: L for L, sb in mapa_simbolos(lote, i, al).items() if sb != '[?]'}
            return inv.get(t, t)
        return t[:1].upper()
    falhas = [i for i, v in s.items() if letra_de(i, v) != gab.get(i) or not v.get('tudo_da_resolucao', True)]
    print(f'{len(s) - len(falhas)} de {len(s)} de primeira; falharam: {" ".join(falhas) or "nenhuma"}')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] == 'subs':
        cmd_subs(a[1])
    elif a[0] == 'lote':
        cmd_lote(a[1], a[2], int(a[3]) if len(a) > 3 else 1)
    elif a[0] == 'fonte':
        cmd_fonte(a[1])
    elif a[0] == 'leigo':
        cmd_leigo(a[1], a[2].split(',') if len(a) > 2 else None)
    elif a[0] == 'leigo-confere':
        cmd_leigo_confere(a[1], a[2])
    elif a[0] == 'resumo':
        cmd_resumo(a[1])
    elif a[0] == 'aplica':
        cmd_aplica(a[1], '--simula' in a)
    else:
        sys.exit(__doc__)
