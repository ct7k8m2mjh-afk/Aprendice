#!/usr/bin/env python3
"""Super revisão — papel ALUNO LEIGO (pedido do dono, 02/12/2026).

O aluno leigo não sabe nada da matéria: estuda primeiro a RESOLUÇÃO (letra certa e valor final escondidos) e depois
resolve a questão usando só o que aprendeu nela. Se errar ou precisar de algo que a resolução não deu, ela FALHOU.

  python3 ferramentas/resolucoes/leigo.py prepara <lote> [t] [id ...]
      grava em docs/revisao-site/super-revisao/trabalho/:
        <lote>.leigo<t>-resolucao.json  (a resolução como o site mostra, LIDA DO ARQUIVO-FONTE ATUAL, sem a letra
                                         certa nem o valor final; "por que as outras estão erradas" sem as letras)
        <lote>.leigo<t>-questoes.json   (enunciado/print e alternativas)
      t = tentativa (1 = primeira; padrão 1). ids: só essas questões (nas tentativas 2 e 3, as que falharam).
  python3 ferramentas/resolucoes/leigo.py confere <lote> [t]
      lê <lote>.leigo<t>.json [{"id","letra","caminho":[{"passo","de_onde"}],"falhou","onde_travou","faltou"}],
      compara com o gabarito e imprime quem passou e quem falhou (ids para a próxima tentativa).
  python3 ferramentas/resolucoes/leigo.py registra <m> <lote> [<lote> ...]
      acrescenta em <m>-achados.jsonl uma linha "papel":"aluno-leigo" por falha (passo, o que faltou, correção feita
      = itens de <lote>.correcoes.json / <lote>.leigo<t>-correcoes.json com papel "aluno-leigo") e imprime
      "acertou de primeira X · precisou de correção Y · sem acerto após 3 tentativas Z" para o <m>.md.
"""
import glob
import json
import os
import random
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SR = os.path.join(RAIZ, 'docs', 'revisao-site', 'super-revisao')
TRAB = os.path.join(SR, 'trabalho')
CAMPOS_RES = ('quadro', 'caminhos', 'visual')
ESC = '[escondido]'


def ler(f, p=None):
    f = f if os.path.isabs(f) else os.path.join(TRAB, f)
    if not os.path.exists(f):
        return p
    return json.load(open(f, encoding='utf-8'))


def gravar(nome, d):
    with open(os.path.join(TRAB, nome), 'w', encoding='utf-8') as h:
        json.dump(d, h, ensure_ascii=False, indent=1)
        h.write('\n')


def res_atual(e):
    """resolução atual no arquivo-fonte (depois das correções); sem fonte, a do lote."""
    if not e.get('fonte'):
        return e['resolucao_no_site']
    if e['fonte'].startswith('app-atual/'):  # protótipo intacto: a correção mora em correcoes-res/<m>.json
        m = e['fonte'].split('/')[1]
        c = ler(os.path.join(RAIZ, 'app', 'conteudo-fonte', 'correcoes-res', m + '.json'), {})
        if (e.get('fonte_id') or e['id']) in c:
            return c[e.get('fonte_id') or e['id']]
    d = ler(os.path.join(RAIZ, e['fonte']), {})
    v = d.get(e.get('fonte_id') or e['id'])
    if v is None:
        return e['resolucao_no_site']
    if 'resolucao' in v and isinstance(v['resolucao'], dict):
        r = dict(v['resolucao'])
        for c in CAMPOS_RES:
            if c in v:
                r[c] = v[c]
        return r
    return v


def esconde(txt, gab, alt_certa, texto_alt=False):
    if not isinstance(txt, str):
        return txt
    s = re.sub(r'\b([Aa]lternativas?|[Ll]etras?|[Gg]abarito|[Rr]esposta)\s*:?\s*\(?' + gab + r'\)?(?![a-zà-ú])',
               lambda m: m.group(1) + ' ' + ESC, txt)
    s = re.sub(r'\(' + gab + r'\)', '(' + ESC + ')', s)
    s = re.sub(r'\b([Aa]|[Dd]a|[Nn]a|à|[Pp]ela)\s+' + gab + r'(?=[\s.,;:!?)]|$)', lambda m: m.group(1) + ' ' + ESC, s)
    # "Só D", "Confere com D", "Sobram B e E", "Resta C": a letra certa sai por essas palavras em qualquer passo
    s = re.sub(r'\b((?:[Ss]ó|[Cc]onfere com|[Ss]obra[m]?|[Rr]esta[m]?|[Ff]ica[m]?|[Ss]obrando|[Rr]estando)\s+(?:a\s+)?(?:[A-E](?:,\s*|\s+e\s+))*)'
               + gab + r'(?![a-zà-ú])', lambda m: m.group(1) + ESC, s)
    s = re.sub(r'\b([Ss]obra[m]?\s+)([A-E])\s+e\s+' + gab + r'(?![a-zà-ú])', lambda m: m.group(1) + m.group(2) + ' e ' + ESC, s)
    if texto_alt:  # "C descreve...", "Só A reúne..." só no fecho: no meio, "A é o alelo normal" é genética
      s = re.sub(r'(^|[.;:!?] |\| )((?:[Ss]ó|[Aa]penas|[Ll]ogo,?|[Ee]ntão,?) )?' + gab
                 + r' (?=(é|descreve|reúne|está|traz|diz|fica|junta|resume|completa|explica|mostra|corresponde|atende)\b)',
                 lambda m: m.group(1) + (m.group(2) or '') + ESC + ' ', s)
    if texto_alt:  # fecho: "... → C" no fim da conta
        s = re.sub(r'(→|=)\s*' + gab + r'\s*([.;,)]?\s*)$', lambda m: m.group(1) + ' ' + ESC + m.group(2), s)
    a = (alt_certa or '').strip().strip('.').strip()
    a = re.sub(r'^\(\s*\)\s*', '', a)
    if texto_alt and len(a) >= 3:  # o texto da alternativa certa só some no fecho (último passo)
        s = s.replace(a, ESC)
    return s


SIMB = ['[◆1]', '[◆2]', '[◆3]', '[◆4]', '[◆5]']

# Biologia (SR-2, 03/12): em genética, letra solta junto de "gene", "alelo", "genótipo"... é nome de gene, não alternativa
_GENECTX = re.compile(r'\b(?:genes?|alelos?|gen[óo]tipos?|cromossomos?|loc[io]s?|letras? d[oe]s? (?:genes?|alelos?))'
                      r'(?:\s+(?:d[oe]s?|para|[A-E]|e|ou|,))*\s*$', re.I)
_GENEDEPOIS = re.compile(r'^\s*(?:e\s+[a-e]\b|,\s*[a-e]\b|\s*/\s*[a-e]\b|\s+(?:alelo|dominante|recessivo|maiúsculo|minúsculo))')


def e_gene(t, i, j):
    """o trecho t[i:j] (letras) está num contexto de gene/alelo?"""
    return bool(_GENECTX.search(t[max(0, i - 40):i]) or _GENEDEPOIS.match(t[j:j + 20]))


def _sub_fora_gene(padrao, repl, t):
    return re.sub(padrao, lambda m: m.group(0) if e_gene(t, m.start(), m.end()) else repl(m), t)


def esconde_letras(r, e):
    """Química (SR-5, 03/12): passos como "Julgue C e D", "Confira B" ou um último passo com a conta "D" entregam a
    letra. No `faz`, toda letra solta A–E vira um símbolo fixo da questão ([◆1]...), em ordem sorteada pelo id; na
    `conta`, só quando a conta é só letras ("D", "C e D"). O leigo liga o símbolo à alternativa pelo conteúdo."""
    r = json.loads(json.dumps(r))
    letras = list(e.get('letras') or 'ABCDE')
    simb = SIMB[:len(letras)]
    random.Random('simb' + e['id']).shuffle(simb)
    mapa = dict(zip(letras, simb))
    # letra presa a traço de ligação ("C−C", "C═C") é átomo, não alternativa (SR-5, 03/12)
    solta = re.compile(r'(?<![A-Za-zÀ-ú0-9₀-₉\[−═≡°=–])(?<![A-Za-z0-9]\.)([A-E])(?![A-Za-zÀ-ú0-9₀-₉⁺⁻²³(\]−═≡=–])')
    # B (boro) e C (carbono) também são símbolos de elemento: se a questão fala do elemento, a letra fica (SR-5, 03/12)
    texto = (str(e.get('texto_da_prova') or '') + json.dumps(e.get('alternativas') or {}, ensure_ascii=False)).lower()
    alts = ' '.join(str(v) for v in (e.get('alternativas') or {}).values()) if isinstance(e.get('alternativas'), dict) else ''
    elem = {L for L, nome in (('B', 'boro'), ('C', 'carbono')) if nome in texto
            or re.search(r'(?<![A-Za-zÀ-ú0-9])' + L + r'(?![a-zà-ú0-9])', alts)}
    troca = lambda t: solta.sub(lambda m: m.group(0) if e_gene(t, m.start(), m.end()) or m.group(1) in elem
                                else mapa.get(m.group(1), m.group(1)), t)
    # SR-5 (14/12): "alternativa C" e listas de 3+ rótulos "B: … | C: … | D: …" são sempre alternativas, mesmo que
    # C/B seja também símbolo de elemento na questão
    def forte(t):
        t = re.sub(r'\b([Aa]lternativas?|[Ll]etras?)\s+(' + _LET + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + _LET + r')*)',
                   lambda m: m.group(1) + ' ' + re.sub(_LET, lambda k: mapa.get(k.group(0), k.group(0)), m.group(2)), t)
        # lista depois de verbo de eliminação é sempre de alternativas, mesmo com C/B como elemento ("Elimina A, C e E", SR-2 16/12)
        _it = r'(?:' + _LET + r'|\[◆\d\])'
        t = re.sub(r'\b([Ee]limina[m]?|[Cc]ai|[Cc]aem|[Dd]erruba[m]?|[Dd]escarta[m]?|[Ss]obra[m]?|[Rr]esta[m]?|[Mm]arcar|[Mm]arque|[Mm]arca)\s+(' + _it + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + _it + r')*)',
                   lambda m: m.group(1) + ' ' + re.sub(_LET, lambda k: mapa.get(k.group(0), k.group(0)), m.group(2)), t)
        _sep = r'(?:\s*,\s*|\s+e\s+|\s+ou\s+)'
        t = re.sub(r'(?:' + _LET + r'|\[◆\d\])(?:' + _sep + r'(?:' + _LET + r'|\[◆\d\]))+',
                   lambda m: re.sub(_LET, lambda k: mapa.get(k.group(0), k.group(0)), m.group(0)) if '◆' in m.group(0) else m.group(0), t)
        cab = re.compile(r'(^|\|\s*|;\s*|:\s+|\n)([A-E])(?=\s*:)')
        if len(cab.findall(t)) + len(re.findall(r'\[◆\d\]\s*:', t)) >= 3:
            t = cab.sub(lambda m: m.group(1) + mapa.get(m.group(2), m.group(2)), t)
        return t
    def mista(t):
        # lista com item já trocado: os outros itens também são alternativas ("[◆3], C, [◆4] e [◆2] erram", SR-2 16/12)
        _sep = r'(?:\s*,\s*|\s+e\s+|\s+ou\s+)'
        return re.sub(r'(?:' + _LET + r'|\[◆\d\])(?:' + _sep + r'(?:' + _LET + r'|\[◆\d\]))+',
                      lambda m: re.sub(_LET, lambda k: mapa.get(k.group(0), k.group(0)), m.group(0)) if '◆' in m.group(0) else m.group(0), t)
    for p in r.get('passos') or []:
        if isinstance(p, dict):
            if isinstance(p.get('faz'), str):
                p['faz'] = troca(p['faz'])
            c = p.get('conta')
            if isinstance(c, str) and re.fullmatch(r'\s*[A-E](\s*(,|e|ou)\s*[A-E])*\s*[.]?\s*', c):
                p['conta'] = troca(c)
            for k in ('conta', 'porque'):
                if isinstance(p.get(k), str):
                    p[k] = mista(troca_rotulos(forte(p[k]), troca, rotulo_no_texto(e)))
    # o quadro também entrega a letra ("certa: A", linha só com a letra) (SR-5, 14/12)
    def no_quadro(v):
        if isinstance(v, str):
            if re.fullmatch(r'\s*[A-E](\s*(,|e|ou)\s*[A-E])*\s*[.]?\s*', v):
                return troca(v)
            return troca_rotulos(v, troca, rotulo_no_texto(e))
        if isinstance(v, list):
            return [no_quadro(x) for x in v]
        if isinstance(v, dict):
            return {k: no_quadro(x) for k, x in v.items()}
        return v
    if r.get('quadro'):
        r['quadro'] = no_quadro(r['quadro'])
    if isinstance(r.get('armadilha'), str):
        r['armadilha'] = mista(troca_rotulos(forte(r['armadilha']), troca, rotulo_no_texto(e)))
    return r


# letra seguida de índice ou expoente é elemento de fórmula ("alternativa A, C₂H₄O"), não rótulo (SR-5, 16/12)
_LET = r'(?<![A-Za-zÀ-ú0-9\[−═≡°=–])(?<![A-Za-z0-9]\.)[A-E](?![A-Za-zÀ-ú0-9\]−═≡=–₀-₉⁰-⁹])'
_LISTA = _LET + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + _LET + r')+'


def rotulo_no_texto(e):
    """a questão usa letras como rótulo de figura (pontos A, B, C no mapa)? então só a forma "alternativa X" se esconde"""
    txt = str(e.get('texto_da_prova') or '')
    if not re.search(r'(?<![A-Za-zÀ-ú0-9])[BCD](?![A-Za-zÀ-ú0-9])', txt):
        return set()
    # SR-2 (03/12): as letras que o enunciado usa como rótulo (paciente A, figura B...) não se escondem
    txt = re.sub(r'(?m)^\s*[A-E][).]\s', '', txt)
    # SR-5 (14/12): "A" artigo e "E" conjunção no começo da frase não são rótulo; nem "C"/"B" de elemento ("C e H", "C2")
    txt = re.sub(r'(^|[.!?:;]\s+|\n\s*)([AE])(?=\s+[a-zà-ú])', r'\1', txt)
    txt = re.sub(r'(?<![A-Za-zÀ-ú0-9])[BC](?=\s*(?:,|e)\s*[HNOSPF](?![a-zà-ú])|[0-9₀-₉=≡−–])', '', txt)
    return set(re.findall(r'(?<![A-Za-zÀ-ú0-9])([A-E])(?![A-Za-zÀ-ú0-9])', txt)) or {'B'}


def troca_rotulos(t, troca, rotulo):
    """Geografia (SR-6, 03/12): na conta e no porque, "alternativa C", "A, C e D", "derruba B e C" e o rótulo "E: ..."
    também entregam as letras; viram o símbolo fixo da questão."""
    t = re.sub(r'\b([Aa]lternativas?|[Ll]etras?)\s+(' + _LET + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + _LET + r')*)',
               lambda m: m.group(1) + ' ' + troca(m.group(2)), t)
    # SR-2 (16/12): "as alternativas [◆2] (F - V - F) e E (F - V - V)": lista com parênteses depois de "alternativas"
    _it = r'(?:' + _LET + r'|\[◆\d\])(?:\s*\([^()]{0,60}\))?'
    t = re.sub(r'\b([Aa]lternativas)\s+(' + _it + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + _it + r')+)',
               lambda m: m.group(1) + ' ' + re.sub(_LET, lambda k: troca(k.group(0)), m.group(2)), t)
    if rotulo:
        troca0 = troca
        troca = lambda x: re.sub(_LET, lambda k: k.group(0) if k.group(0) in rotulo else troca0(k.group(0)), x)
        # SR-2 (03/12): mesmo com rótulo de figura no enunciado ("figura B"), uma lista de eliminação com duas ou mais
        # linhas/frases "A: ...", "B e C: ..." entrega as letras das alternativas; essas viram símbolo.
        cab = re.compile(r'(^|\n|[.;]\s+)(' + _LET + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + _LET + r')*)(?=\s*:)')
        if len(cab.findall(t)) >= 2:
            t = cab.sub(lambda m: m.group(1) + troca(m.group(2)), t)
        return _verbos_de_eliminacao(t, troca)
    t = _sub_fora_gene(_LISTA, lambda m: troca(m.group(0)), t)
    # Química (SR-5, 03/12): "covalente (A), ligação de hidrogênio (B) e metálica (D)" também entrega as letras
    t = _sub_fora_gene(r'\(([A-E])\)', lambda m: '(' + troca(m.group(1)) + ')', t)
    # Química (SR-5, 13/12): "C: 4 + H: 3 × 1" é contagem de átomos; com outro símbolo de elemento como rótulo, a
    # letra antes de ":" é o carbono/boro, não a alternativa
    if not re.search(r'(?:^|[|;+·×,]\s*)(?![A-E]\s*:)[A-Z][a-z]?\s*:', t):
        t = re.sub(r'(^|\|\s*|;\s*|·\s*|×\s*|,\s*|\n)([A-E])(?=\s*:)', lambda m: m.group(1) + troca(m.group(2)), t)
    t = _sub_fora_gene(r'\b([Dd]erruba[m]?|[Ee]limina[m]?|[Dd]escarta[m]?|[Cc]ompare|[Cc]onfira|[Jj]ulgue|[Ff]ica[m]?|[Ss]obra[m]?|[Rr]esta[m]?|com)\s+(' + _LET + ')',
                       lambda m: m.group(1) + ' ' + troca(m.group(2)), t)
    t = _sub_fora_gene(r'\b([Nn][ao])\s+(' + _LET + r')(?=\s*[,:])', lambda m: m.group(1) + ' ' + troca(m.group(2)), t)
    return _verbos_de_eliminacao(t, troca)


def _verbos_de_eliminacao(t, troca):
    """SR-2 (03/12): "Cai C.", "Caem B e E", "D diz:" entregam letras mesmo quando o enunciado tem rótulo de figura."""
    par = r'(?:\s*\([^()]{0,60}\))?'
    _it2 = r'(?:' + _LET + r'|\[◆\d\])'  # item já trocado conta na lista ("Elimina [◆1], C e [◆5]", SR-2 16/12)
    lista = _it2 + par + r'(?:(?:\s*,\s*|\s+e\s+|\s+ou\s+)' + _it2 + par + r')*'
    t = _sub_fora_gene(r'\b([Cc]ai|[Cc]aem|[Dd]erruba[m]?|[Ee]limina[m]?|[Dd]escarta[m]?|[Ss]obra[m]?|[Rr]esta[m]?|[Jj]ulgue|[Cc]onfira|[Cc]onfirma[m]?|[Vv]alida[m]?|[Mm]ant[ée]m|[Ss]alva[m]?|[Ll]eva[m]? (?:à|a)|[Aa]ponta[m]? para|[Ff]ica[m]? com)\s+(' + lista + ')',
                       lambda m: m.group(1) + ' ' + re.sub(_LET, lambda k: troca(k.group(0)), m.group(2)), t)
    t = _sub_fora_gene(r'(' + lista + r')(?=\s+(?:dizem|descrevem|afirmam|trazem|falam|citam|apresentam|diz|descreve|afirma|traz|fala|cita|propõe|sugere|apresenta|associa|relaciona|atribui|confunde|inverte|dá|dão|chama|chamam|nomeia|nomeiam|erra|erram|acerta|acertam|junta|juntam|mistura|misturam)\b)', lambda m: troca(m.group(1)), t)
    t = _sub_fora_gene(r'\b(é a|é|fica a|resposta|resposta é a|[Mm]arque a|[Mm]arque|[Mm]arca a|[Mm]arca|[Mm]arcar a|[Mm]arcar)\s+(' + _LET + r')(?=\s*[.,;:)]|\s*$)',
                       lambda m: m.group(1) + ' ' + troca(m.group(2)), t)
    # "em D, as duas...", "D tem ramificações", "C é um polieno": letra como sujeito ou lugar (SR-5, 14/12)
    t = _sub_fora_gene(r'\b([Ee]m|[Nn]a|[Nn]o)\s+(' + _LET + r')(?=\s*[,:;.)])', lambda m: m.group(1) + ' ' + troca(m.group(2)), t)
    t = _sub_fora_gene(r'(' + lista + r')(?=\s+(?:tem|têm|é|são|fica|ficam|vem|vêm|usa|usam|põe|coloca|mostra|mostram|indica|indicam|tem\b))', lambda m: re.sub(_LET, lambda k: troca(k.group(0)), m.group(1)), t)
    # "certa: A", "gabarito: D |": letra sozinha depois de ":" no fim do trecho (SR-5, 14/12)
    t = _sub_fora_gene(r'(:\s*)(' + _LET + r')(?=\s*(?:$|[|;.,)\n]))', lambda m: m.group(1) + troca(m.group(2)), t)
    # "(na coluna errada, C)", "(ânodo, A)": letra no fim de um parêntese, depois de vírgula (SR-5, 13/12)
    t = _sub_fora_gene(r',\s*(' + _LET + r')(?=\))', lambda m: ', ' + troca(m.group(1)), t)
    # "A errada", "C correta", "B e D falsas", "D: certa" (SR-2, 03/12)
    t = _sub_fora_gene(r'(' + lista + r')(?!\s+(?:corret|cert)as?\s+(?:é|são|fica|:))(?=\s*:?\s*(?:est[áã]o?\s+|é\s+(?:a\s+|o\s+)?|s[ãa]o\s+(?:as\s+|os\s+)?)?(?:errad|fals|corret|incorret|cert|verdadeir|inv[áa]lid|v[áa]lid)[ao]s?\b)',
                       lambda m: re.sub(_LET, lambda k: troca(k.group(0)), m.group(1)), t)
    return t


def limpa(v, gab, alt, texto_alt=False):
    if isinstance(v, str):
        return esconde(v, gab, alt, texto_alt)
    if isinstance(v, list):
        return [limpa(x, gab, alt, texto_alt) for x in v]
    if isinstance(v, dict):
        return {k: limpa(x, gab, alt, texto_alt) for k, x in v.items()}
    return v


def cmd_prepara(lote, t=1, ids=None):
    ent = ler(lote + '.json')
    if ent is None:
        sys.exit(f'{lote}.json não existe')
    if ids:
        ent = [e for e in ent if e['id'] in ids]
    rs, qs = [], []
    for e in ent:
        r = esconde_letras(res_atual(e), e)
        gab = e['gabarito_oficial']
        alts = e.get('alternativas') or {}
        alt = alts.get(gab) if isinstance(alts, dict) else None
        # nas erradas, nenhuma letra de alternativa aparece ("A alternativa B sai de...") para o leigo não eliminar pela letra
        erradas = [re.sub(r'\b([Aa]lternativas?|[Ll]etras?)\s+\(?[A-E]\)?(?![a-zà-ú])', lambda m: m.group(1) + ' ' + ESC,
                          re.sub(r'\b([Aa]|[Nn]a|[Dd]a)\s+' + k + r'(?=\s+(?:não|sai|é|está|traz|diz|erra|inverte|troca|confunde|usa|soma|esquece|falha|fica|seria|vem|aparece|descreve|afirma|cai|dá|chama|junta|mistura|atribui|aponta|cita|fala)\b)', lambda m: m.group(1) + ' ' + ESC,
                          re.sub(r'^\(?' + k + r'\)?(?=\s+' + (r'(?:não|sai|é|está|traz|diz|erra|inverte|troca|confunde|usa|soma|esquece|falha|fica|seria|vem|aparece|descreve|afirma|cai|junta|mistura|dá|chama|atribui|aponta|cita|fala|põe|coloca|tem|mostra|impõe|exige|nega|limita|restringe|generaliza|omite|ignora)\b' if k in 'AE' else r'[a-zà-ú]') + ')', ESC,  # a errada de k começando por "k <verbo>" é sempre a alternativa k (SR-2 16/12)
                          
                                 limpa(v, gab, alt))))
                   for k, v in sorted((r.get('erradas') or {}).items()) if k != gab]
        random.Random(e['id']).shuffle(erradas)
        rs.append({'id': e['id'],
                   'a_pegadinha': limpa(r.get('armadilha'), gab, alt),
                   'resolucao_passo_a_passo': [limpa({k: p.get(k) for k in ('faz', 'conta', 'porque') if p.get(k)},
                                                     gab, alt, i == len(r.get('passos', [])) - 1)
                                               for i, p in enumerate(r.get('passos', []))],
                   **({'quadro': limpa(r['quadro'], gab, alt, True)} if r.get('quadro') else {}),  # o quadro também fecha a conta: esconde o valor final
                   'por_que_outras_alternativas_estao_erradas (sem as letras)': erradas})
        qs.append({x: e[x] for x in ('id', 'prova', 'texto_da_prova', 'alternativas', 'print', 'ler_o_print')
                   if x in e})
    gravar(f'{lote}.leigo{t}-resolucao.json', rs)
    gravar(f'{lote}.leigo{t}-questoes.json', qs)
    print(f'{lote}.leigo{t}: {len(rs)} questões')


def cmd_confere(lote, t=1):
    gab = {e['id']: e['gabarito_oficial'] for e in ler(lote + '.json', [])}
    r = ler(f'{lote}.leigo{t}.json', [])
    ok, falha = [], []
    for x in r:
        bom = (x.get('letra') or '').strip().upper()[:1] == gab.get(x['id']) and not x.get('falhou')
        (ok if bom else falha).append(x['id'])
    print(f'{lote} tentativa {t}: passou {len(ok)} · falhou {len(falha)}')
    if falha:
        print('falharam:', ' '.join(falha))
    return ok, falha


def cmd_registra(m, lotes):
    linhas = []
    prim = corr = sem = 0
    for lt in lotes:
        sub = lt.split('-')[1]
        gab = {e['id']: e['gabarito_oficial'] for e in ler(lt + '.json', [])}
        tent = {}
        for t in range(1, 13):
            for x in ler(f'{lt}.leigo{t}.json', []) or []:
                bom = (x.get('letra') or '').strip().upper()[:1] == gab.get(x['id']) and not x.get('falhou')
                tent.setdefault(x['id'], []).append((t, bom, x))
        cors = [c for f in [lt + '.correcoes.json'] + [f'{lt}.leigo{t}-correcoes.json' for t in (1, 2, 3)]
                for c in (ler(f, []) or []) if c.get('papel') == 'aluno-leigo']
        for qid, hs in tent.items():
            if hs[0][1]:
                prim += 1
                continue
            if any(b for _, b, _ in hs):
                corr += 1
            else:
                sem += 1
            for t, b, x in hs:
                if b:
                    continue
                feitas = [c for c in cors if c.get('id') == qid]
                linhas.append({'id': qid, 'sub': sub, 'papel': 'aluno-leigo', 'campo': x.get('onde_travou', ''),
                               'problema': f"tentativa {t}: marcou {x.get('letra')}; faltou: {x.get('faltou', '')}",
                               'correcao': '; '.join(f"{c.get('campo')}: {c.get('novo') if isinstance(c.get('novo'), str) else json.dumps(c.get('novo'), ensure_ascii=False)[:300]}" for c in feitas)[:600],
                               'status': 'corrigido' if any(b2 for _, b2, _ in hs) else 'coordenação: sem acerto após 3 tentativas'})
    with open(os.path.join(SR, f'{m}-achados.jsonl'), 'a', encoding='utf-8') as h:
        for x in linhas:
            h.write(json.dumps(x, ensure_ascii=False) + '\n')
    print(f'aluno leigo: acertou de primeira {prim} · precisou de correção {corr} · sem acerto após 3 tentativas {sem}')


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == 'prepara':
        t = int(a[2]) if len(a) > 2 else 1
        cmd_prepara(a[1], t, set(a[3:]) or None)
    elif len(a) >= 2 and a[0] == 'confere':
        cmd_confere(a[1], int(a[2]) if len(a) > 2 else 1)
    elif len(a) >= 3 and a[0] == 'registra':
        cmd_registra(a[1], a[2:])
    else:
        sys.exit(__doc__)
