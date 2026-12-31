#!/usr/bin/env python3
"""Super revisão, etapa 1 (sem agente): confere por programa todas as resoluções de um conteúdo como o site mostra e
separa as questões por risco.

Antes: `cd app && python3 scripts/converte.py` (lê o banco montado em app/public/conteudo, igual ao site).

  python3 ferramentas/super-revisao/checa.py <m> <sub|todos> [saida.json]

Conferências (cada uma vira um aviso com campo e motivo):
  gabarito    a letra da `resposta` é a do gabarito oficial
  erradas     toda letra errada tem explicação; a letra certa não está em `erradas`
  vazio       passos, resposta e pegadinha preenchidos
  conta       cada igualdade numérica dos passos (a op b = c) bate, com a precisão do resultado escrito
  alt-valor   alternativa numérica: o valor dela aparece na explicação da própria letra
  resp-valor  o valor da alternativa certa aparece na resposta ou no último passo
  repetida    duas linhas de conta iguais seguidas
  ponto-separador  "·" separando duas contas ("= 54 · 54 + 240"): o aluno lê como vezes
  seta-corresponde "→" usado como "corresponde a" (o motor desenha como transformação): o professor confere
  campo-oculto explicação que manda o aluno a um campo que o site não mostra (alerta, checagem, essencial...)
  emoji       caractere de emoji
  divisao     "÷" no que o aluno vê (passos, resposta, pegadinha, erradas, quadro): fração sempre empilhada, a/b (CLAUDE.md);
              não avisa quando o trecho com "÷" é citação da prova (está no enunciado ou nas alternativas)
  ordinal     "1o parágrafo", "2a estrofe": o certo é "1º", "2ª" (varredura de 30/12/2026)
  dois-pontos dois-pontos seguidos na mesma frase ("A alternativa C erra: Conhecimento de História: ...")
  sem-motivo  "Por que eu errei" que só diz quais itens entraram ou ficaram de fora ("Inclui a II, falsa, e deixa de fora a
              III."): leve à letra o motivo, que está nos passos (varredura de 30/12/2026)
  dica-letra  a dica (`pista`), que aparece antes de responder, cita a letra do gabarito ("Na B, complete o quadrado..."): se a letra
              é ponto, matriz ou gráfico, pode ficar; se é alternativa, reescreva sem letra (31/12/2026)
  dica-suspeita  a dica põe um item ou uma palavra sob suspeita ('Desconfie de "imutável"', "Procure o erro em III e V", "é mesmo
              fria?"): o aluno acerta sem saber a matéria. Trate os itens por igual e diga o que lembrar ou comparar (31/12/2026)
  passo-raso  dois ou mais passos cujo porquê é só veredito ("Correta.", "Erradas."), ou porquês que somam menos de 60 letras
  marca-crua  "**negrito**" ou "~~itálico~~" no que o aluno vê: a resolução não interpreta a marca, e ela aparece na tela (31/12/2026)
  resp-falsa  questão que pede a INCORRETA, a EXCETO ou a que NÃO...: a `resposta` só copia a afirmação falsa, e o aluno a lê como
              verdade ("Alternativa C — A vitamina K está associada ao raquitismo."): diga que é a incorreta e por quê (31/12/2026)
  fim-vazio   último passo que só repete a letra ("Conclua: alternativa D. É a correta."): leve o resultado e o motivo (31/12/2026)
  sobrescrito expoente, carga ou índice de fórmula na linha ("3d4", "Na+", "CaCl2"), em Química e Biologia
Risco: alto = algum aviso, conta em algum passo, figura/print, ou nível >= 7; baixo = o resto.
"""
import json
import os
import re
import sys
from decimal import Decimal, InvalidOperation

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

NUM = r'\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?'
# ✓ e ✗ (U+2713, U+2717) marcam conta certa e errada no modelo aprovado pelo dono: não são emoji (SR-3, 02/12)
EMOJI = re.compile('[\U0001F300-\U0001FAFF☀-✒✔-✖✘-➿\U0001F000-\U0001F2FF]')
OCULTO = re.compile(r'\b(ver|veja|vide|confira|consulte)\s+(o|a|no|na)?\s*(alerta|checagem|essencial|antes|pista)\b(?=\s*(?:[).;:,]|$|"))', re.I)


ORDINAL = re.compile(r'\b\d{1,2}[oa]\s+(?:par[áa]grafo|estrofe|verso|quadrinho|per[íi]odo|texto|linha|lei|fase|etapa|guerra|rep[úu]blica|reinado)', re.I)
DOIS_PONTOS = re.compile(r':\s+Conhecimento de [^:."]{3,30}:\s')

# palavras que só dizem quais itens a letra traz; se quase nada sobra sem elas, a explicação não tem o motivo
SO_ITENS = re.compile(r'\b(inclui|incluem|deixam?|de fora|fic(?:ou|aram)|fora|falta(?:m|ram)?|faltou|também|que|é|são|está|estão|corret[ao]s?|fals[ao]s?|'
                      r'verdadeir[ao]s?|errad[ao]s?|cert[ao]s?|[ao]s?|e|amb[ao]s|tod[ao]s?|únic[ao]s?|mas|só|apenas|somente|considera|aceita|marca|ite(?:m|ns)|'
                      r'afirma(?:ção|ções|tiva|tivas)|assertivas?|proposi(?:ção|ções)|esquece|sem|nem|além|disso|alternativa|já|troca|n[ao]|d[ao]|como|tem|traz|'
                      r'rejeita|descarta|exclui|não|ou|se|para|por|conta|poupa|deixar|incluir|el[ae]s?|duas|dois|três|quatro|uma?|outr[ao]s?|lista|reúne|junta|'
                      r'põe|toma|leva|contém|inteira|sequência|ordem|posição|primeir[ao]|segund[ao]|terceir[ao]|quart[ao]|quint[ao]|[IVX]+|F|\d[ªº]?)(?!\w)', re.I)
TEM_ITEM = re.compile(r'\b(?:I{1,3}|IV|VI{0,3}|\d[ªº])(?!\w)|\b[Aa]s? \d(?=[\s.,;]|$)(?! *(?:e meia|h|horas?)\b)|\b(?:primeir|segund|terceir|quart|quint)[ao]\b|\bafirma(?:tiva|ção)')


# letra de alternativa na dica: "Na B,", "Comece pela D", "a alternativa C", "Compare C e D", "leia os pares de A"
LETRA_NA_DICA = re.compile(r'\b(?:[Aa]lternativas?|[Oo]p[çc][ãa]o|[Ll]etras?|[Ff]rase|[Ll]inha|[Aa]firma(?:ção|tiva)|[Ii]tem|[Nn]a|[Ee]m|[Dd][ae]|[Pp]ara a|[Pp]ela|[Cc]ompare|[Ee]ntre)\s+'
                           r'([A-E])(?=[\s,:;.?)]|$)(?!\s*[=+(→×·\d])')
PAR_NA_DICA = re.compile(r'\b([A-E]) e ([A-E])\b')


def dica_da_letra(pista, gab):
    return gab in {*LETRA_NA_DICA.findall(pista), *(x for par in PAR_NA_DICA.findall(pista) for x in par)}


# item ou palavra sob suspeita na dica (varredura de 31/12/2026): 'Desconfie de "imutável"', "procure o erro em III", "é mesmo fria?"
SUSPEITA_NA_DICA = re.compile(r'\b[Dd]esconfi\w+ d(?:[aeo]s?|e que)?\s*(?:["“\'‘]|(?:afirma\w+|ite[mn]s?|proposiç\w+|asser\w+)? ?(?:I{1,3}|IV|V|VI)\b)'
                              r'|\b[Cc]uidado com\s+["“\'‘]|\b[Aa]tenção [àa]s? palavras? ["“\'‘(]|\b[Pp]rocur\w+ (?:nel[ae]s? )?o erro\b'
                              r'|\b(?:é|são|foi|foram|pode|podem) mesmo\b[^.?!]*\?')


def dica_suspeita(pista):
    """A dica aponta o que derrubar? Pergunta feita a cada alternativa ("é mesmo do autor que ela cita?") trata todas por igual e pode."""
    return any('mesmo' not in x.group(0) or not re.search(r'\bcada\b', pista[:x.start()].lower()) for x in SUSPEITA_NA_DICA.finditer(pista)
               if 'respectivamente' not in pista[x.start():x.end() + 20])


def sem_motivo(t):
    return bool(TEM_ITEM.search(t)) and not re.search(r'\d{2}|=', t) and len(re.sub(r'\W', '', SO_ITENS.sub('', t))) <= 14


MARCA_CRUA = re.compile(r'\*\*\S.*?\*\*|~~\S.*?~~')
SO_LETRA = re.compile(r'\b(alternativa|letra|resposta|opção|a|o|é|e|correta|certa|gabarito|conclua|marque|com|bate|valor|ligue|à|assinale|[A-E])\b', re.I)


def fim_vazio(p):
    """Último passo em que nem a conta nem o porquê dizem algo além da letra."""
    return not re.sub(r'\W', '', SO_LETRA.sub('', f"{p.get('conta') or ''} {p.get('porque') or ''}"))


NEGATIVA = re.compile(r'\b(INCORRET[AO]S?|incorret[ao]s?|EXCETO|exceto|N[ÃA]O|ERRAD[AO]|FALS[AO]|falsa)\b')


def resposta_falsa(texto, resposta):
    """Questão negativa (o comando logo antes das alternativas pede a errada) com `resposta` igual ao texto de uma alternativa."""
    ini = [x.start() for x in re.finditer(r'(?:^|\n)\s*\(?[Aa]\s*[).–-]', texto)]
    if not ini or not NEGATIVA.search(texto[max(0, ini[-1] - 260):ini[-1]]):
        return False
    so = re.sub(r'\W+', ' ', re.sub(r'^Alternativa [A-E]\W*', '', resposta)).strip().lower()
    return len(so) > 25 and so in re.sub(r'\W+', ' ', texto[ini[-1]:]).lower()


def ler(f, p=None):
    try:
        return json.load(open(f, encoding='utf-8'))
    except (OSError, ValueError):
        return p


def num(s):
    s = s.replace('.', '').replace(',', '.') if re.fullmatch(r'\d{1,3}(?:\.\d{3})+(?:,\d+)?', s) else s.replace(',', '.')
    try:
        return Decimal(s)
    except InvalidOperation:
        return None


def casas(s):
    return len(s.split(',')[1]) if ',' in s else 0


def avalia(expr):
    """Expressão só de números e + − × ÷ * / ( ) ^ (unidades e R$ tiradas). Devolve Decimal ou None."""
    # só unidades conhecidas, depois de um número e com espaço; sobrou letra = álgebra, não se confere
    e = re.sub(r'R\$', ' ', expr)
    e = re.sub(r'(?<=\d)\s*%', ' ', e)
    e = re.sub(r'(?<=\d)\s+(?:km/L|km/h|m/s|m²|m³|cm²|cm³|km²|kg|km|cm|mm|ml|mL|min|reais|litros?|metros?|horas?|dias?|anos?|pessoas?|L|m|g|h|s)\b', ' ', e)
    if re.search(r'[A-Za-zÀ-ÿ°µ]', e):
        return None
    e = e.replace('²', '^2').replace('³', '^3')
    e = e.replace('−', '-').replace('×', '*').replace('·', '*').replace('÷', '/').replace('^', '**')
    if not re.search(r'[-+*/]', e) or re.search(r'[^\d.,\s()+\-*/]', e):
        return None
    toks = re.findall(NUM + r'|\*\*|[-+*/()]', e)
    if not toks or ''.join(toks) != re.sub(r'\s+', '', e):
        return None
    py = ''.join(f'Decimal("{num(t)}")' if re.fullmatch(NUM, t) else t for t in toks)
    try:
        v = eval(py, {'Decimal': Decimal, '__builtins__': {}})
        return Decimal(v)
    except Exception:
        return None


def contas(linha):
    """Pares (expressão, resultado escrito) de cada '=' numérico da linha (cadeias 'a = b = c' e '→')."""
    out = []
    for trecho in re.split(r'→|;|\bentão\b|\blogo\b', linha):
        partes = [p.strip() for p in trecho.split('=')]
        for a, b in zip(partes, partes[1:]):
            if re.match(r'\s*[-+×÷*/·−]', a) or re.search(r'\bé\s+[VF]\b', b):
                continue   # pedaço de conta ("− 256 = 229") ou afirmação falsa de propósito ("−3 = 3 é F")
            mb = re.fullmatch(r'(?:R\$\s*)?(−|-)?(' + NUM + r')(\s*%|\s+[A-Za-zÀ-ÿ/]+(?:\s+[A-Za-zÀ-ÿ/]+)*)?', b)
            if mb:
                v = ('-' if mb.group(1) else '') + mb.group(2)
                out.append((a, v + ('%' if (mb.group(3) or '').strip() == '%' else '')))
    return out


def confere_conta(linha):
    avisos = []
    for a, b in contas(linha):
        pct = b.endswith('%')
        b = b.rstrip('%')
        va, vb = avalia(a), num(b.lstrip('-'))
        if vb is not None and b.startswith('-'):
            vb = -vb
        if va is not None and pct and abs(va * 100 - vb) < abs(va - vb):
            va = va * 100
        if va is None or vb is None:
            continue
        tol = Decimal(1).scaleb(-casas(b)) / 2 + Decimal('1e-9')
        if abs(va - vb) > tol and abs(va - vb) > abs(vb) * Decimal('0.005'):
            avisos.append(f'"{a} = {b}" dá {va.normalize()}')
    return avisos


def valores(t):
    # "5 000" é o mesmo valor que "5.000", e "C₃H₆O₃" traz os mesmos números que "C3H6O3"
    t = re.sub(r'(?<=\d) (?=\d{3}(?!\d))', '', str(t or '')).translate(str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789'))
    return {num(x) for x in re.findall(NUM, str(t or '')) if num(x) is not None}


def visiveis(r):
    """(campo, texto) de tudo o que o site mostra na correção."""
    for i, p in enumerate(r.get('passos') or []):
        for k in ('faz', 'conta', 'porque'):
            if p.get(k):
                yield f'passos.{i}.{k}', str(p[k])
    for c in ('resposta', 'armadilha'):
        if r.get(c):
            yield c, str(r[c])
    for L, t in (r.get('erradas') or {}).items():
        yield f'erradas.{L}', str(t)
    for i, q in enumerate(r.get('quadro') or []):
        for k in ('linha', 'nota'):
            if isinstance(q, dict) and q.get(k):
                yield f'quadro.{i}.{k}', str(q[k])


def divisoes(t):
    """Trechos com "÷" (o termo de cada lado, para o aviso e para saber se é citação da prova)."""
    return [m.group(0).strip() for m in re.finditer(r'[^\s÷]*\s*÷\s*[^\s÷]*', t)]


def cita_prova(trecho, q):
    prova = str(q.get('enun') or '') + ' ' + ' '.join(str(v) for v in (q.get('alts') or {}).values())
    return '÷' in prova and trecho.replace(' ', '') in prova.replace(' ', '')


def checa(q, r):
    av = []
    gab = str(q.get('gab') or '').strip()
    alts = q.get('alts') or {}
    m = re.match(r'\s*Alternativa\s+([A-E])', str(r.get('resposta', '')))
    if not m:
        av.append(('resposta', 'gabarito', 'a resposta não começa por "Alternativa X"'))
    elif gab and m.group(1) != gab:
        av.append(('resposta', 'gabarito', f'resposta diz {m.group(1)}, gabarito oficial é {gab}'))
    err = r.get('erradas') or {}
    for L in alts:
        if L != gab and not str(err.get(L, '')).strip():
            av.append((f'erradas.{L}', 'erradas', 'letra errada sem explicação'))
    if gab in err:
        av.append((f'erradas.{gab}', 'erradas', 'a letra certa aparece em "erradas"'))
    for c in ('passos', 'resposta', 'armadilha'):
        if not r.get(c):
            av.append((c, 'vazio', 'campo vazio'))
    ant = None
    for i, p in enumerate(r.get('passos') or []):
        conta = str(p.get('conta') or '')
        for linha in conta.split('\n'):
            for a in confere_conta(linha):
                av.append((f'passos.{i}.conta', 'conta', a))
            if linha.strip() and linha.strip() == ant:
                av.append((f'passos.{i}.conta', 'repetida', 'linha de conta repetida'))
            ant = linha.strip() or ant
            # "·" como separador entre contas: "= 54 · 54 + 240" (o resultado repetido depois do ponto)
            for mm in re.finditer(r'=\s*(' + NUM + r')\s*·\s*(' + NUM + r')\b', linha):
                if mm.group(1) == mm.group(2):
                    av.append((f'passos.{i}.conta', 'ponto-separador', f'"· " separa duas contas e se lê como vezes: "{mm.group(0)}"'))
            # "→" como "corresponde a" (o motor desenha como transformação): trechos sem "=" dos dois lados, com palavras
            tr = [t.strip() for t in linha.split('→')]
            for a, b in zip(tr, tr[1:]):
                if '=' not in a and '=' not in b and re.search(r'\d', a) and re.search(r'\d', b) \
                        and re.search(r'[A-Za-zÀ-ÿ]{3,}', a) and re.search(r'[A-Za-zÀ-ÿ]{3,}', b):
                    av.append((f'passos.{i}.conta', 'seta-corresponde', f'"→" usado como "corresponde a": "{a} → {b}"'))
                    break
    # alternativa numérica: o valor dela aparece na explicação da letra
    for L, txt in alts.items():
        vs = valores(txt)
        if L == gab or not vs or len(str(txt)) > 60 or L not in err:
            continue
        if not vs & valores(err[L]):
            av.append((f'erradas.{L}', 'alt-valor', f'a explicação de {L} não cita o valor da alternativa ({txt.strip()})'))
    if gab in alts and len(str(alts[gab])) <= 60 and valores(alts[gab]):
        fim = str(r.get('resposta', '')) + ' ' + json.dumps((r.get('passos') or [{}])[-1], ensure_ascii=False)
        if not valores(alts[gab]) & valores(fim):
            av.append(('resposta', 'resp-valor', f'o valor da alternativa certa ({alts[gab].strip()}) não aparece na resposta nem no último passo'))
    tudo = json.dumps({k: r.get(k) for k in ('passos', 'resposta', 'armadilha', 'erradas')}, ensure_ascii=False)
    if OCULTO.search(tudo):
        av.append(('*', 'campo-oculto', OCULTO.search(tudo).group(0)))
    if EMOJI.search(tudo):
        av.append(('*', 'emoji', 'tem emoji'))
    for c, t in visiveis(r):
        for trecho in divisoes(t):
            if not cita_prova(trecho, q):
                av.append((c, 'divisao', f'"÷" no lugar da fração empilhada: "{trecho}"'))
    for c, t in visiveis(r):
        for trecho in ORDINAL.findall(t):
            av.append((c, 'ordinal', f'escreva com º ou ª: "{trecho}"'))
        if DOIS_PONTOS.search(t):
            av.append((c, 'dois-pontos', f'dois-pontos seguidos: "{DOIS_PONTOS.search(t).group(0).strip()}"'))
    for L, txt in err.items():
        if L != gab and txt and sem_motivo(str(txt)):
            av.append((f'erradas.{L}', 'sem-motivo', f'diz quais itens, sem o motivo: "{txt}"'))
    if resposta_falsa(str(q.get('texto') or q.get('enun') or ''), str(r.get('resposta') or '')):
        av.append(('resposta', 'resp-falsa', f'a questão pede a errada, e a resposta repete a afirmação como verdade: "{str(r["resposta"])[:120]}"'))
    dica = str(q.get('pista') or r.get('pista') or '')   # a mesma ordem do site (telas/Questao.tsx)
    if gab and dica_da_letra(dica, gab):
        av.append(('pista', 'dica-letra', f'a dica cita a letra certa ({gab}): "{dica[:120]}"'))
    if dica_suspeita(dica):
        av.append(('pista', 'dica-suspeita', f'a dica aponta o que derrubar: "{dica[:160]}"'))
    porques = [re.sub(r'\W', '', str(p.get('porque') or '')) for p in r.get('passos') or []]
    if porques and (sum(map(len, porques)) < 60 or sum(len(x) <= 10 for x in porques[:-1]) >= 2):
        av.append(('passos', 'passo-raso', 'porquês que só dão o veredito ou quase vazios'))
    if r.get('passos') and fim_vazio(r['passos'][-1]):
        av.append((f"passos.{len(r['passos']) - 1}", 'fim-vazio', 'o último passo só repete a letra'))
    for c, t in visiveis(r):
        if MARCA_CRUA.search(t):
            av.append((c, 'marca-crua', f'marca que aparece na tela: "{MARCA_CRUA.search(t).group(0)}"'))
    # expoente, carga ou índice de fórmula na linha ("3d4", "Na+", "CaCl2"): o certo é "3d⁴", "Na⁺", "CaCl₂" (SR-5, 03/12);
    # só em Química e Biologia, onde o padrão é de fórmula química; o texto citado da prova (entre aspas) não conta
    if q.get('id') and (q.get('materia') in ('qui', 'bio') or str(q.get('sub', ''))[:1] in ('Q', 'B')):
        import sobrescrito
        for k in ('passos', 'resposta', 'armadilha', 'erradas'):
            for campo, v in sobrescrito.folhas(r.get(k), k):
                if sobrescrito.converte(v) != v:
                    av.append((campo, 'sobrescrito', f'na linha: {sobrescrito.pares(v)[:3]}'))
    tem_conta = any(re.search(r'\d\s*[-+×÷*/=]\s*\d', str(p.get('conta') or '')) for p in r.get('passos') or [])
    alto = bool(av) or tem_conta or bool(q.get('figura') or q.get('print')) or int(q.get('dif') or 0) >= 7
    return [{'campo': c, 'tipo': t, 'motivo': mo} for c, t, mo in av], ('alto' if alto else 'baixo')


def main():
    raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    m, sub = sys.argv[1:3]
    saida = sys.argv[3] if len(sys.argv) > 3 else None
    pub = os.path.join(raiz, 'app', 'public', 'conteudo', m)
    banco = ler(os.path.join(pub, 'banco.json'), [])
    subs = sorted({q['sub'] for q in banco}) if sub == 'todos' else [sub]
    out, n, nav, alto = {}, 0, 0, 0
    for s in subs:
        res = ler(os.path.join(pub, 'res', s + '.json'), {})
        txt = ler(os.path.join(pub, 'txt', s + '.json'), {})
        for q in banco:
            if q['sub'] != s or q['id'] not in res:
                continue
            av, risco = checa({**q, 'texto': (txt.get(q['id']) or {}).get('enun')}, res[q['id']])
            n += 1
            nav += bool(av)
            alto += risco == 'alto'
            out[q['id']] = {'sub': s, 'risco': risco, 'avisos': av}
    if saida:
        json.dump(out, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    from collections import Counter
    tipos = Counter(a['tipo'] for v in out.values() for a in v['avisos'])
    print(f'{m} {sub}: {n} questões, {nav} com aviso, risco alto {alto}, baixo {n - alto}; avisos por tipo: {dict(tipos)}')


if __name__ == '__main__':
    main()
