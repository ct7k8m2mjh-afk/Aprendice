"""Procura a mesma questão publicada mais de uma vez na matéria (cadernos da mesma prova com as alternativas em outra ordem, ou
questão que caiu em duas provas). Compara o conjunto das alternativas de texto, sem a ordem.
Uso: python3 ferramentas/super-revisao/repetidas.py [mat]"""
import collections, glob, json, re, sys, unicodedata


def norm(s):
    return re.sub(r'\W+', '', unicodedata.normalize('NFD', re.sub(r'[~*]', '', str(s))).lower())


def alternativas(t):
    p = re.split(r'(?:^|\n)\s*\(?([A-Ea-e])\)\s+', t)
    if len(p) < 9:
        return None
    return p[-10:][1::2] if len(p) >= 11 and p[-10].upper() == 'A' else p[-8:][1::2]


tot = collections.Counter()
prov = collections.Counter()
for m in sys.argv[1:] or 'bio qui mat por fis geo his fs ing'.split():
    b = {q['id']: q for q in json.load(open(f'app/public/conteudo/{m}/banco.json'))}
    g = collections.defaultdict(list)
    lidas = 0
    for f in glob.glob(f'app/public/conteudo/{m}/txt/*.json'):
        for i, t in json.load(open(f)).items():
            q = b.get(i)
            if not q or q.get('pendente') or q.get('retirada'):
                continue
            a = list((q.get('alts') or {}).values()) if any((q.get('alts') or {}).values()) else alternativas(t.get('enun') or '')
            if not a:
                continue
            v = sorted(norm(x)[:60] for x in a)
            # "Somente as afirmativas I e II são corretas", "V, F, V" e números soltos se repetem em questões diferentes
            sobra = [re.sub(r'(?i)\b(somente|apenas|todas?|nenhuma|as?|o|os|e|s[ãa]o|est[ãa]o|est[áa]|[ée]|afirmativas?|afirma[çc][õo]es|alternativas?|itens|item|proposi[çc][õo]es|'
                            r'assertivas?|senten[çc]as?|corret[ao]s?|verdadeir[ao]s?|fals[ao]s?|[IVF]+|\d+)\b|\W', '', str(x)) for x in a]
            if len(v) < 4 or sum(map(len, v)) < 60 or sum(map(len, sobra)) < 40:
                continue
            lidas += 1
            g['|'.join(v)].append(q)
    for qs in g.values():
        if len(qs) > 1:
            tot[m] += len(qs) - 1
            prov['/'.join(sorted({f"{q['escola']} {q['ano']}" for q in qs}))] += len(qs) - 1
            print(m, ' = '.join(f"{q['id']} ({q['escola']} {q['ano']} {q.get('fase') or ''} q{q['n']}, {q['sub']})" for q in qs))
    print(f'# {m}: {lidas} questões comparadas, {tot[m]} repetidas a mais')
print('#', dict(tot), sum(tot.values()))
print('# por prova:', prov.most_common(25))
