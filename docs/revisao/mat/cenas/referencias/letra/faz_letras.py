"""As duas letras das explicações do caderno, com os ajustes dentro do arquivo: assim a escolha é uma variável só (--letra, folha.css).
   python3 -I faz_letras.py <pasta com texgyreschola-*.otf> <pasta files de @fontsource/alegreya-sans> <saída>
   Muda: espaço entre letras (Schola -12/1000), números de altura cheia e espaço entre palavras (Alegreya), ² ³ ¹ maiores. O tamanho fica no size-adjust do CSS."""
import sys
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.boundsPen import BoundsPen
SCH, ALE, OUT = sys.argv[1:4]
LAT = list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2212, 0x2032, 0x2033]
# sem √: nos desenhos ele é o de sempre, que casa com o traço de cima
SIN = [ord(c) for c in '≈≠≤≥∞→⇔∅∩∪⊂≡π∆Δθαβγλμσφωρ·×÷±°']
def recorta(f, uni, feats):
    o = subset.Options(); o.layout_features = feats; o.name_IDs = ['*']; o.notdef_outline = True; o.glyph_names = False; o.hinting = False
    s = subset.Subsetter(o); s.populate(unicodes=uni); s.subset(f)
def expoente(f, esc):
    gs, cm = f.getGlyphSet(), f.getBestCmap()
    for u in (0xB2, 0xB3, 0xB9):
        g = cm.get(u)
        if not g: continue
        b = BoundsPen(gs); gs[g].draw(b); base = b.bounds[1]; T = (esc, 0, 0, esc, 0, base * (1 - esc)); r = DecomposingRecordingPen(gs); gs[g].draw(r); adv = round(f['hmtx'][g][0] * esc)
        if 'glyf' in f: p = TTGlyphPen(None); r.replay(TransformPen(p, T)); f['glyf'][g] = p.glyph(); f['glyf'][g].recalcBounds(f['glyf']); f['hmtx'][g] = (adv, f['glyf'][g].xMin)
        else:
            cff = f['CFF '].cff; top = cff.topDictIndex[0]; old = top.CharStrings[g]; p = T2CharStringPen(adv, gs); r.replay(TransformPen(p, T)); cs = p.getCharString(old.private, old.globalSubrs); top.CharStrings[g] = cs; f['hmtx'][g] = (adv, f['hmtx'][g][1])
def aperta(f, d, espaco=0):
    sp = f.getBestCmap()[32]
    for g, (a, l) in list(f['hmtx'].metrics.items()):
        if a: f['hmtx'][g] = (max(1, a + round(d * f['head'].unitsPerEm / 1000) + (round(espaco * f['head'].unitsPerEm / 1000) if g == sp else 0)), l)
def nome(f, n):
    for r in f['name'].names:
        if r.nameID in (1, 3, 4, 16): r.string = n
        if r.nameID == 6: r.string = n.replace(' ', '')
    if 'CFF ' in f: f['CFF '].cff.fontNames = [n.replace(' ', '')]
for w, a, k in (('regular', 'comum', -12), ('bold', 'forte', -16)):
    f = TTFont(f'{SCH}/texgyreschola-{w}.otf'); recorta(f, LAT + SIN, ['kern', 'liga', 'locl', 'ccmp', 'mark']); expoente(f, 1.22); aperta(f, k); nome(f, 'Aprendice Livro Escolar'); f.flavor = 'woff2'; f.save(f'{OUT}/livro-escolar-{a}.woff2')
for w, a in (('500', 'comum'), ('700', 'forte')):
    f = TTFont(f'{ALE}/alegreya-sans-latin-{w}-normal.woff2')
    # os números de altura cheia (lnum) passam a ser os de sempre
    troca = {}
    for fr in f['GSUB'].table.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'lnum':
            for i in fr.Feature.LookupListIndex:
                for st in f['GSUB'].table.LookupList.Lookup[i].SubTable:
                    st = getattr(st, 'ExtSubTable', st); troca.update(getattr(st, 'mapping', {}))
    n = 0
    for t in f['cmap'].tables:
        for c in range(0x30, 0x3A):
            if t.cmap.get(c) in troca: t.cmap[c] = troca[t.cmap[c]]; n += 1
    assert n, 'sem lnum'
    recorta(f, LAT, ['kern', 'liga', 'locl', 'ccmp', 'mark']); expoente(f, 1.18); aperta(f, 0, 50); nome(f, 'Aprendice Livro Simples'); f.flavor = 'woff2'; f.save(f'{OUT}/livro-simples-{a}.woff2')
