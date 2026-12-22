"""Letras das folhas da revisão que nenhuma fonte do site tem (o navegador trocaria de letra no meio da conta).
Uso: python3 scripts/confere_letras.py   (lê docs/revisao/mat/licoes e folhas)"""
import glob, json, os, re, sys
from fontTools.ttLib import TTFont
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, '..', '..')
def cmap(*nomes):
    out = set()
    for n in nomes:
        out |= set(TTFont(os.path.join(AQUI, '..', 'src', 'assets', 'fontes', n)).getBestCmap())
    return out
MAO = cmap('caveat-latin-wght-normal.woff2', 'caveat-latin-ext-wght-normal.woff2')
GREGO = {c for c in cmap('inter-tight-greek-wght-normal.woff2') if 0x370 <= c <= 0x3FF}
TXT = cmap('familjen-grotesk-latin-wght-normal.woff2', 'familjen-grotesk-latin-ext-wght-normal.woff2') | GREGO
GT = {ord(c) for c in '≤≥∞≈≠∩∪∈∉⇔∅⊂ℕℤℚ𝕀ℝℂ'}  # desenhados também no texto (GT, em folha/html.ts)
TXT |= GT
TIT = GT | cmap('inter-tight-latin-wght-normal.woff2', 'inter-tight-latin-ext-wght-normal.woff2') | GREGO
src = open(os.path.join(AQUI, '..', 'src', 'ui', 'maoGlifos.tsx')).read() + open(os.path.join(AQUI, '..', 'src', 'ui', 'revisao-livro', 'folha', 'html.ts')).read()
DESENHADOS = {ord(c) for c in re.findall(r"^\s*'(.)': [\[{]", src, re.M)} | {ord(c) for c in re.findall(r"'(.)': \[", src)}
sys.path.insert(0, AQUI)
COM = {'cdot': '·', 'times': '×', 'leq': '≤', 'le': '≤', 'geq': '≥', 'ge': '≥', 'neq': '≠', 'ne': '≠', 'infty': '∞', 'pm': '±', 'approx': '≈', 'cup': '∪', 'cap': '∩', 'in': '∈', 'notin': '∉', 'emptyset': '∅', 'theta': 'θ', 'alpha': 'α', 'beta': 'β', 'pi': 'π', 'Delta': 'Δ', 'to': '→', 'Rightarrow': '⇒', 'Leftrightarrow': '⇔', 'iff': '⇔', 'subset': '⊂', 'ldots': '…', 'dots': '…', 'Omega': 'Ω', 'lambda': 'λ', 'sigma': 'σ', 'mu': 'μ', 'Sigma': 'Σ', 'sum': 'Σ', 'circ': '°'}
def limpa(s):
    s = re.sub(r'\[(?:cos|sen|r|n|m|d|b):|\*\*', '', s)
    s = re.sub(r'\\([A-Za-z]+)', lambda m: COM.get(m[1], ''), s)
    return re.sub(r'[\n\r\\${}^_\[\]]', '', s)
ruins = {}
def ve(onde, s, tem, nome):
    for c in limpa(s):
        if ord(c) not in tem and ord(c) not in (0x20, 0xA0, 0x202F, 0x2009): ruins.setdefault((c, nome), set()).add(onde)
def folha(onde, f):
    mao = MAO | DESENHADOS | {0x4C, 0x3C0}
    ve(onde, f['titulo'], TIT, 'título')
    r = f['regra']
    if r.get('conta'): ve(onde, r['conta'], mao, 'conta')
    if r.get('txt'): ve(onde, r['txt'], TIT, 'título')
    if r.get('nota'): ve(onde, r['nota'], TXT, 'texto')
    for t in (r.get('tabela'), f.get('tabela')):
        if t:
            for l in t['lin']:
                for i, x in enumerate(l): ve(onde, x, TXT if t.get('txt') else TIT if i == 0 and not t.get('sem1') else mao, 'texto' if t.get('txt') else 'tabela')
            for x in t.get('cab') or []: ve(onde, x, TXT, 'texto')
    for x in f['ideia'] + [f['cuidado'], f['exemplo']['p']] + [p['faz'] for p in f['exemplo']['passos']] + (f.get('porque') or {}).get('txt', []) + [m['txt'] for m in f.get('mais') or []]: ve(onde, x, TXT, 'texto')
    for p in f['exemplo']['passos']: ve(onde, p['conta'], mao, 'conta')
    for s in f['fig'].get('svgs', []):
        for x in re.findall(r'<text[^>]*>([^<]*)', s['svg']): ve(onde, x.replace('&lt;', '<').replace('&amp;', '&'), (TXT | TIT) - GT, 'figura')
for a in sorted(glob.glob(os.path.join(RAIZ, 'docs/revisao/mat/folhas/*.json'))):
    d = json.load(open(a))
    for i, f in enumerate(d['folhas']): folha(f"{d['id']}{'-%d' % (i + 1) if i else ''}", f)
for a in glob.glob(os.path.join(RAIZ, 'docs/revisao/mat/licoes/*.json')):
    for b in json.load(open(a))['blocos']: folha(b['id'], b)
for (c, nome), ond in sorted(ruins.items(), key=lambda x: -len(x[1])): print(f'U+{ord(c):04X} "{c}" ({nome}): {len(ond)} folhas: {", ".join(sorted(ond)[:8])}')
print('TUDO CERTO' if not ruins else f'{len(ruins)} letra(s) sem fonte')
