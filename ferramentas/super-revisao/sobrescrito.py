#!/usr/bin/env python3
"""Correção em massa (SR-5, 03/12/2026; sem objeção da coordenação): expoentes de subnível, cargas e índices de
fórmula escritos na linha ("3d4", "Na+", "Ca2+", "CaCl2", "SO42-") viram sobrescrito/subscrito ("3d⁴", "Na⁺", "Ca²⁺",
"CaCl₂", "SO₄²⁻") nas RESOLUÇÕES. O texto citado da prova (entre aspas) fica literal; enunciado e alternativas não
são tocados (só os campos da resolução).

  python3 ferramentas/super-revisao/sobrescrito.py <m> [sub ...] --conta      quantos campos mudariam, com exemplos
  python3 ferramentas/super-revisao/sobrescrito.py <m> [sub ...] --gera <saida.json>
      grava as correções no formato do `sr3.py aplica` (id, fonte, fonte_id, campo, antes, novo, motivo); depois:
      sr3.py aplica <saida.json> --seco e o professor novo confere todos os campos mudados (regra das lentes).
  python3 ferramentas/super-revisao/sobrescrito.py --teste                     testes do padrão
"""
import json
import os
import re
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(RAIZ, 'ferramentas', 'resolucoes'))

ELEM = set('''H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr
Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt
Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts
Og'''.split()) | {'Aℓ', 'Cℓ'}  # "ℓ" no lugar do "l", como nas provas brasileiras
SUP = str.maketrans('0123456789+-−–', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁻')
SUB = str.maketrans('0123456789', '₀₁₂₃₄₅₆₇₈₉')

# subnível com expoente: 1s2, 3d10, 4f14 (máximo s2 p6 d10 f14)
SUBNIVEL = re.compile(r'(?<![A-Za-zÀ-ú0-9_/^])([1-7])([spdf])(\d{1,2})(?![0-9A-Za-zÀ-ú,.][0-9]|[0-9])')
MAXE = {'s': 2, 'p': 6, 'd': 10, 'f': 14}
# fórmula: sequência de símbolos (com índice opcional e parênteses), eventualmente com carga no fim
TOKEN = re.compile(r'(?<![A-Za-zÀ-ú0-9_^⁰-⁹₀-₉])((?:\(?(?:[A-Z][a-zℓ]?)\d*\)?\d*)+)(\d?[+\-−–])?(?=$|[\s,.;:)\]}(/⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⇌·?!]|→|[-=≡–−═](?=[A-Z(]))')
ATOMO = re.compile(r'([A-Z][a-zℓ]?)')
ASPAS = re.compile(r'(“[^”]*”|"[^"]*"|«[^»]*»)')


def formula_valida(f):
    simb = ATOMO.findall(f)
    if not simb or any(s not in ELEM for s in simb):
        return False
    # remonta e confere que só há símbolos, dígitos e parênteses
    return re.fullmatch(r'(?:\(?(?:[A-Z][a-zℓ]?)\d*\)?\d*)+', f) is not None


MOLEC_1 = {'H2', 'N2', 'O2', 'O3', 'F2', 'Cl2', 'Br2', 'I2', 'P4', 'S8'}
NAO = {'SN1', 'SN2', 'C3H2', 'PV1', 'PV2', 'PV3', 'SB2', 'H2V'}


ESPECIAL = {'PO3F2-': 'PO₃F²⁻', 'PO3F2−': 'PO₃F²⁻', 'N3+': 'N₃⁺', 'N5+': 'N₅⁺',
            'Ca10(PO4)6OH2': 'Ca₁₀(PO₄)₆(OH)₂'}  # N₃⁺, N₅⁺: agregados de nitrogênio
COEF = re.compile(r'(?<![A-Za-zÀ-ú0-9_^,.])(\d+)((?:\(?[A-Z][a-zℓ]?\d*\)?\d*){2,})(?=$|[\s,.;:)\]}·/→])')
ESPACO = re.compile(r'(?<![A-Za-zÀ-ú0-9_/^])((?:\(?[A-Z][a-zℓ]?\d*\)?\d*)+) (\d)([+\-−])(?=$|[\s,.;:)\]}(])')
GRUPO = re.compile(r'(?:C|CH\d?|C\d+H\d+|\)\d*CH?)$|^(?:H\d?N|NH\d?|H\d?CO)$')
VARIAVEL = re.compile(r'^(?:[PCVTn]\d*)+$')


def troca_formula(m):
    f, carga = m.group(1), m.group(2)
    antes = m.string[m.start() - 1] if m.start() > 0 else ''
    pre = ''
    pos = ''
    while not carga and f.endswith(')') and f.count(')') > f.count('('):  # "H2)", "(Cl2))": o parêntese que fecha é pontuação
        f, pos = f[:-1], ')' + pos
    if not carga and f.startswith('(') and f.endswith(')') and f.count('(') == 1 and f.count(')') == 1:  # "(N2)": parênteses em volta
        f, pos = f[1:-1], ')' + pos
        antes_p = '('
    else:
        antes_p = None
    if pos:
        class _M:  # o mesmo trecho, sem os parênteses de pontuação
            string = m.string
            def __init__(s, ini, txt):
                s._ini, s._txt = ini, txt
            def group(s, i=0):
                return {0: s._txt, 1: f, 2: carga}[i]
            def start(s):
                return s._ini
            def end(s):
                return s._ini + len(s._txt)
        ini = m.start() + (1 if antes_p else 0)
        r = troca_formula(_M(ini, f + (carga or '')))
        return ('(' if antes_p else '') + r + pos
    pilha = []
    for i, ch in enumerate(f):
        if ch == '(':
            pilha.append(i)
        elif ch == ')' and pilha:
            pilha.pop()
    if pilha:  # "(Fe2+", "(SN1", "C(Fe2+", "CH3(CH2": o parêntese que não fecha é pontuação
        k = pilha[-1]
        pre, f = troca_formula_sem_carga(f[:k]) + '(', f[k + 1:]
    if (f + (carga or '')) in ESPECIAL:
        return pre + ESPECIAL[f + (carga or '')]
    num = re.match(r'C\d+(?=\((?!H2O)|H\()', f)  # "C2(CH3)", "C4H(NH2)": número do carbono na cadeia, não índice
    if num:
        pre, f = pre + num.group(0), f[num.end():]
    if antes == 'Δ' or f.strip('()') in NAO or ('V' in f and VARIAVEL.fullmatch(f)):
        return m.group(0)  # ΔH1, ΔS2, P1V1, C1V1: variável, não fórmula; SN1/SN2: nome de mecanismo
    depois = m.string[m.end():m.end() + 4]
    if carga == '–' and not re.search(r'\d$', f) and f.strip('(') not in ('OH', 'Cl', 'F', 'Br', 'I', 'H', 'CN', 'HS'):
        # traço curto (–) sozinho no fim: é a ligação do grupo ("CH3CO–", "CH₃–SO2–"); carga com "–" só com número
        # ("SO42–") ou nos ânions simples
        return pre + pre_ligacao(f) + carga
    if carga and carga[-1] in '-−–' and not carga[:-1] and depois.startswith('(') \
            and not re.match(r'\((?:aq|g|s|l)\)', depois):
        return m.group(0)  # "N-(4-hidroxifenil)", "(S)-(−)-limoneno": hífen de nomenclatura
    if carga and carga[-1] in '-−–' and not carga[:-1] and (antes and antes in '-−–=≡═' or GRUPO.search(f)):
        # "−CO−NH−", "H−CO−", "(CH3)3C−", "C6H5−", "H2N−": o traço é ligação do grupo, não carga
        return pre + troca_formula_sem_carga(f) + carga
    if not formula_valida(f):
        # "M(CO2)", "ΔHf(N2)": o que vem antes do parêntese não é fórmula, mas o que está dentro pode ser
        mm = re.fullmatch(r'([A-Z][a-zℓ]?)\((.+)\)', f)
        if mm and not carga and mm.group(1) not in ELEM:
            return pre + mm.group(1) + '(' + converte_trecho(mm.group(2)) + ')'
        return m.group(0)
    if carga and not carga[:-1] and not (antes and antes in '-−–=≡═'):
        mm = re.search(r'(\d+)$', f)
        if mm:  # "Ca2+": o número colado ao sinal é a carga; "SO42-": o último dígito é a carga, o resto é índice
            if len(ATOMO.findall(f)) == 1:
                f, carga = f[:mm.start()], mm.group(1) + carga
            elif len(mm.group(1)) >= 2:
                f, carga = f[:-1], f[-1] + carga
    tem_indice = bool(re.search(r'[A-Za-zℓ)]\d', f))
    if not tem_indice and not carga:
        return m.group(0)
    seg = m.string[m.end():m.end() + 1]
    if not carga and len(ATOMO.findall(f)) == 1 and f not in MOLEC_1 and not re.match(r'[⁰¹²³⁴⁵⁶⁷⁸⁹]?[⁺⁻]', m.string[m.end():m.end() + 2]):
        # "C2", "P1", "H3" sozinhos são ambíguos (rótulo, item, variável): só as moléculas simples conhecidas
        return m.group(0)
    mm = re.fullmatch(r'([A-Z][a-zℓ]?)(\d)', f)
    if not carga and mm and seg in '⁺⁻' and seg and mm.group(1) not in ('I', 'Br', 'Cl'):
        # "S2⁻", "Fe3⁺": o número antes do sinal já sobrescrito é a carga (S²⁻); I₃⁻ e Br₃⁻ são poli-haletos
        return pre + mm.group(1) + mm.group(2).translate(SUP)
    if carga and len(f) == 1 and f in 'ABCDEIV':
        return m.group(0)  # "A+", "B−": rótulo, não íon
    novo = pre + re.sub(r'([A-Za-zℓ)])(\d+)', lambda x: x.group(1) + x.group(2).translate(SUB), f)
    if carga:
        n = carga[:-1]
        sinal = carga[-1]
        # "SO42-": o último dígito colado é a carga se a fórmula termina em índice; já foi para subscrito acima
        novo = novo + (n + sinal).translate(SUP)
    return novo


def pre_ligacao(f):
    k = f.rfind('(') + 1 if f.count('(') > f.count(')') else 0
    return f[:k] + troca_formula_sem_carga(f[k:])


def troca_formula_sem_carga(f):
    """índices de uma fórmula sem carga (usada quando o traço depois dela é ligação)."""
    if not formula_valida(f) or not re.search(r'[A-Za-zℓ)]\d', f):
        return f
    if len(ATOMO.findall(f)) == 1 and f not in MOLEC_1:
        return f
    return re.sub(r'([A-Za-zℓ)])(\d+)', lambda x: x.group(1) + x.group(2).translate(SUB), f)


ELETRON = re.compile(r'(?<![A-Za-zÀ-ú])e[−\-–](?=$|[\s,.;:)\]}])')
DESSUB = str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789')


def converte_trecho(t):
    # índice já subscrito volta a dígito e a fórmula inteira é refeita: "(CH₃)2CH" -> "(CH₃)₂CH" (idempotente)
    def _dessub(m):
        tok = m.group(0)
        d = tok.translate(DESSUB)
        if len(re.findall(r'[A-Z]', tok)) < 2 or re.fullmatch(r'(?:[PCVTn]\d*)+', d):
            return tok
        # só desfaz o subscrito se a fórmula refeita mantiver todos os subscritos (senão "M(NO₃)₄" voltaria à linha)
        r = TOKEN.sub(troca_formula, d)
        return d if sum(c in '₀₁₂₃₄₅₆₇₈₉' for c in r) >= sum(c in '₀₁₂₃₄₅₆₇₈₉' for c in tok) else tok
    t = re.sub(r'(?<![A-Za-zÀ-ú0-9ℓ])[A-Za-z(][A-Za-zℓ0-9()₀-₉]*[₀-₉][A-Za-zℓ0-9()₀-₉]*', _dessub, t)
    t = ELETRON.sub('e⁻', t)
    # carga com o número já sobrescrito e o sinal na linha: "Sr²+", "CO₃²−" -> "Sr²⁺", "CO₃²⁻"
    t = re.sub(r'(?:(?<=[A-Za-zℓ₀-₉)\]])|(?<=[A-Za-zℓ)]\d))([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([+\-−–])(?=$|[\s,.;:)\]}(/?!])', lambda m: m.group(1) + m.group(2).translate(SUP), t)
    t = SUBNIVEL.sub(lambda m: m.group(1) + m.group(2) + m.group(3).translate(SUP)
                     if int(m.group(3)) <= MAXE[m.group(2)] else m.group(0), t)
    # "PO4 3−", "SO4 2−": carga separada por espaço da fórmula (com índice) vem para junto dela
    t = ESPACO.sub(lambda m: m.group(1) + m.group(2) + m.group(3)
                   if formula_valida(m.group(1)) and re.search(r'[A-Za-zℓ)]\d', m.group(1)) else m.group(0), t)
    t = TOKEN.sub(troca_formula, t)
    # coeficiente colado na fórmula: "3HNO3" -> "3HNO₃" (só fórmula com dois ou mais elementos)
    t = COEF.sub(lambda m: m.group(1) + troca_formula_sem_carga(m.group(2))
                 if len(set(ATOMO.findall(m.group(2)))) >= 2 else m.group(0), t)
    # hibridação "sp2", "sp3", "sp3d2" -> "sp²", "sp³", "sp³d²" (SR-5, 13/12)
    t = re.sub(r'(?<![A-Za-z])([Ss]p)([23])(?:(d)([12]))?(?![0-9A-Za-z])',
               lambda m: m.group(1) + m.group(2).translate(SUP) + (m.group(3) + m.group(4).translate(SUP) if m.group(3) else ''), t)
    # unidade com expoente na linha depois de número ou barra: "89 m3", "g/cm3" -> "89 m³", "g/cm³" (SR-5, 13/12)
    t = re.sub(r'(?:(?<=[0-9⁰¹²³⁴⁵⁶⁷⁸⁹]\s)|(?<=[0-9/])|(?<=\bpor\s)|(?<=\bcada\s)|(?<=\bem\s))((?:c|d|k)?m)([23])(?![0-9A-Za-z₀-₉])(?=[\s,.;:)/]|$)',
               lambda m: m.group(1) + m.group(2).translate(SUP), t)
    return t


def converte(txt):
    """fora das aspas (citação literal da prova)."""
    partes = ASPAS.split(txt)
    return ''.join(p if ASPAS.fullmatch(p) else converte_trecho(p) for p in partes)


def folhas(o, pre=''):
    if isinstance(o, str):
        yield pre, o
    elif isinstance(o, list):
        for i, x in enumerate(o):
            yield from folhas(x, f'{pre}.{i}' if pre else str(i))
    elif isinstance(o, dict):
        for k, x in o.items():
            if k in ('img', 'id', 'tipo', 'onde', 'aprovada', 'fonte', 'url'):
                continue
            yield from folhas(x, f'{pre}.{k}' if pre else k)


def gera(m, subs):
    import sr3
    qs, res_site = sr3.questoes(m)
    if subs:
        qs = [q for q in qs if q['sub'] in subs]
    out = []
    for q in qs:
        f = sr3.acha_fonte(m, q['id'], res_site[q['id']])
        if not f or not f[0]:
            continue
        fonte = os.path.relpath(f[0], RAIZ)
        e = {'id': q['id'], 'fonte': fonte}
        if len(f) > 2:
            e['fonte_id'] = f[2]
        r = sr3.res_atual(e)
        alvo = dict(r)
        if '/provas/' in fonte:  # quadro, caminhos e visual ficam fora de 'resolucao' no arquivo da prova
            bruto = sr3.ler(f[0])[e.get('fonte_id', q['id'])]
            for c in sr3.CAMPOS_RES:
                if c in bruto:
                    alvo[c] = bruto[c]
        for campo, v in folhas(alvo):
            n = converte(v)
            if n != v:
                c = dict(e, campo=campo, antes=v, novo=n, motivo='sobrescrito/subscrito (correção em massa)',
                         papel='programa', sub=q['sub'])
                out.append(c)
    return out


def teste():
    casos = {
        '1s2 2s2 2p6 3s2 3p6 4s2 3d4': '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d⁴',
        'Na+ e Cl-': 'Na⁺ e Cl⁻', 'Ca2+ tem 18 elétrons': 'Ca²⁺ tem 18 elétrons', 'CaCl2.': 'CaCl₂.',
        'Fe3+ → Fe2+': 'Fe³⁺ → Fe²⁺', 'H2O e CO2': 'H₂O e CO₂', 'Al2(SO4)3': 'Al₂(SO₄)₃',
        'alternativa A, item C2, C3': 'alternativa A, item C2, C3', '“Na+ e 3d4”': '“Na+ e 3d4”',
        'Q01.3 e M2': 'Q01.3 e M2', '3d10 4s1': '3d¹⁰ 4s¹', 'A+B': 'A+B', 'A + B': 'A + B', '2p7 não existe': '2p7 não existe',
        'O2 e N2': 'O₂ e N₂', '−CO−NH− + H2O': '−CO−NH− + H₂O', 'H−CO− ; −O−CH2−': 'H−CO− ; −O−CH₂−',
        'ΔH1 = −110 | ΔS2': 'ΔH1 = −110 | ΔS2', 'P1 ÷ T1 = P2 ÷ T2': 'P1 ÷ T1 = P2 ÷ T2', 'SN2 é': 'SN2 é', '(Fe2+ e Mg2+)': '(Fe²⁺ e Mg²⁺)', '(SN1)': '(SN1)', 'HPO42-(aq)': 'HPO₄²⁻(aq)',
        'PO3F2-(aq)': 'PO₃F²⁻(aq)', 'grupo (CH3−)': 'grupo (CH₃−)', 'C6H5− e (CH3)3C−': 'C₆H₅− e (CH₃)₃C−',
        'H2N− e H3CO−': 'H₂N− e H₃CO−', 'P1V1 = P2V2': 'P1V1 = P2V2', 'C2(CH3)': 'C2(CH₃)', 'COO− e OH−': 'COO⁻ e OH⁻',
        'H2O(l)': 'H₂O(l)', '(CH₃)2CH−CH2−COOH': '(CH₃)₂CH−CH₂−COOH', 'Hg2²⁺': 'Hg₂²⁺', 'S2O32– e SO42–': 'S₂O₃²⁻ e SO₄²⁻',
        '2 e− + OH⁻': '2 e⁻ + OH⁻', 'e-mail': 'e-mail', 'M(NO₃)₄ e (UF₆)': 'M(NO₃)₄ e (UF₆)', 'Sr²+ e CO₃²−': 'Sr²⁺ e CO₃²⁻', 'M(CO2) e Cl2?': 'M(CO₂) e Cl₂?', 'O₂/H2O2': 'O₂/H₂O₂', 'CaC2O4·H₂O': 'CaC₂O₄·H₂O', '3HNO3 + 3H2O': '3HNO₃ + 3H₂O',
        'g/mol e 10 mL': 'g/mol e 10 mL', '1,5 L2': '1,5 L2', 'Aℓ2(SO4)3 e MnCℓ2': 'Aℓ₂(SO₄)₃ e MnCℓ₂', 'Aℓ2(SO₄)₃': 'Aℓ₂(SO₄)₃', 'S2⁻ e I3⁻': 'S²⁻ e I₃⁻', '(O– e (CH3COO–': '(O– e (CH₃COO–', 'K = K1 × K2²': 'K = K1 × K2²', 'grupo CH3CO– e OH–': 'grupo CH₃CO– e OH⁻', 'P₁V₁ = P₂V₂': 'P₁V₁ = P₂V₂', 'T₁ e V₂': 'T₁ e V₂', 'C₆H₅': 'C₆H₅', 'HCO3⁻ e NH4⁺': 'HCO₃⁻ e NH₄⁺', 'C2H5−O−C2H5': 'C₂H₅−O−C₂H₅', 'CH3−CH2−': 'CH₃−CH₂−',
        '(sem H2) e (N2)': '(sem H₂) e (N₂)', 'CH2═CH2': 'CH₂═CH₂', 'C(Fe2+': 'C(Fe²⁺', '[C6(H2O)5]n': '[C₆(H₂O)₅]n', '(Al2(SO4)3': '(Al₂(SO₄)₃',
        'CH3(CH2)n': 'CH₃(CH₂)n', 'C(CH3)(COOCH3)': 'C(CH₃)(COOCH₃)', 'N-(4-hidroxifenil)': 'N-(4-hidroxifenil)',
        '(S)-(−)-limoneno': '(S)-(−)-limoneno', 'C7(CH3)2': 'C7(CH₃)₂', 'HPO4 2− → PO4 3−': 'HPO₄²⁻ → PO₄³⁻', 'N3+: 3 × 7': 'N₃⁺: 3 × 7', '2 H+ + 2 e−': '2 H⁺ + 2 e⁻', '−CH═CH−': '−CH═CH−', '[H+]': '[H⁺]', 'HO-CH2-CH2-NH2': 'HO-CH₂-CH₂-NH₂', 'H2C=CH2': 'H₂C=CH₂', 'Cl-': 'Cl⁻', 'pH 7 e 10 mL': 'pH 7 e 10 mL', 'x2 + 3': 'x2 + 3', 'NH4+': 'NH₄⁺',
    }
    ok = True
    for a, b in casos.items():
        r = converte(a)
        if r != b:
            ok = False
            print('FALHOU:', repr(a), '->', repr(r), 'esperado', repr(b))
    print('testes ok' if ok else 'testes com falha')
    return ok


def pares(txt):
    """(trecho antes, trecho depois) de cada troca feita no texto, para o professor conferir o vocabulário."""
    out = []
    for p in ASPAS.split(txt):
        if ASPAS.fullmatch(p):
            continue
        for m in SUBNIVEL.finditer(p):
            n = converte_trecho(m.group(0))
            if n != m.group(0):
                out.append((m.group(0), n))
        p2 = SUBNIVEL.sub(lambda m: m.group(1) + m.group(2) + m.group(3).translate(SUP)
                          if int(m.group(3)) <= MAXE[m.group(2)] else m.group(0), p)
        for m in ESPACO.finditer(p2):
            n = converte_trecho(m.group(0))
            if n != m.group(0):
                out.append((m.group(0), n))
        p2 = ESPACO.sub(lambda m: m.group(1) + m.group(2) + m.group(3)
                        if formula_valida(m.group(1)) and re.search(r'[A-Za-zℓ)]\d', m.group(1)) else m.group(0), p2)
        for m in TOKEN.finditer(p2):
            n = troca_formula(m)
            if n != m.group(0):
                out.append((m.group(0), n))
    return out


def vocab(corr, saida):
    from collections import Counter, OrderedDict
    cont, ex = Counter(), OrderedDict()
    for c in corr:
        for a, b in pares(c['antes']):
            cont[(a, b)] += 1
            if (a, b) not in ex:
                i = c['antes'].find(a)
                ex[(a, b)] = f"{c['id']} {c['campo']}: …{c['antes'][max(0, i - 50):i + len(a) + 40]}…"
    lst = [{'antes': a, 'depois': b, 'vezes': n, 'exemplo': ex[(a, b)]} for (a, b), n in cont.most_common()]
    json.dump(lst, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(saida, len(lst), 'trocas distintas')



if __name__ == '__main__':
    a = sys.argv[1:]
    if '--teste' in a:
        sys.exit(0 if teste() else 1)
    if '--vocab' in a:  # --vocab <correcoes.json> <saida.json>
        vocab(json.load(open(a[a.index('--vocab') + 1])), a[a.index('--vocab') + 2])
        sys.exit(0)
    m = a[0]
    subs = [x for x in a[1:] if not x.startswith('--') and not x.endswith('.json')]
    out = gera(m, set(subs))
    if '--conta' in a:
        print(len(out), 'campos em', len({c['id'] for c in out}), 'questões')
        for c in out[:25]:
            print(' ', c['id'], c['campo'], '|', c['antes'][:70], '=>', c['novo'][:70])
    if '--gera' in a:
        s = a[a.index('--gera') + 1]
        json.dump(out, open(s, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(s, len(out))
