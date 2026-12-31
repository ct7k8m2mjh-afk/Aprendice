"""O que o slide manda completar de memória é o que a prova cobra? (dono, 31/12/2026: "esta pergunta nunca cairia em
vestibulares"; princípio 4: a prova manda.) Mede, por programa, as frases pedidas pelos slides de docs/revisao/<m>/<TEMA>.json.

  cd app && npx vite-node scripts/frases_revisao.ts        # 1. extrai as frases com a mesma divisão pista/lacuna do site
  python3 ferramentas/revisao/frases_que_caem.py           # 2. mede e grava fabrica_saida/conteudo/frases-que-caem/medida.json
  python3 ferramentas/revisao/frases_que_caem.py --afere <leitura.json>…   # compara com a leitura de uma pessoa ou agente

Critério: cada questão no ar do mesmo conteúdo vira o conjunto das palavras do que ela mede (`conceito`), da alternativa
certa e da ideia da resolução. As palavras da LACUNA (o que o aluno escreve) pesam pela raridade na matéria. A nota soma:
  metade da parte da lacuna que aparece numa mesma questão + metade da parte que aparece no conjunto das questões
  + metade da frequência média dessas palavras nas questões do conteúdo, enunciado incluído (até 0,4)
  cai: nota de CAI para cima · outro-jeito: de JEITO para cima · nao-cai: abaixo
Os dois limites saíram de 231 frases lidas uma a uma (191 de Biologia e 40 das outras); o acerto foi medido em 40 que não
entraram no ajuste (fabrica_saida/conteudo/frases-que-caem/LEIA.md). É triagem: comparar palavras não substitui ler.
Quem decide frase por frase é a leitura, gravada em docs/revisao/<m>/justificativas.json."""
import collections, json, math, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from questoes_do_conteudo import R, le, questoes
SAIDA = R + '/fabrica_saida/conteudo/frases-que-caem/'
GRUPOS = ('cai', 'outro-jeito', 'nao-cai')
CAI, JEITO = 0.60, 0.25
VAZIAS = set('a o as os um uma uns umas de do da dos das em no na nos nas e ou por pelo pela pelos pelas para com sem que se ao aos sua seu suas seus mais menos muito cada ser sao foi era como quando onde qual quem nao nem isso este esta esse essa entre sobre ate ja so tem ter ha the of to in is and or an that for it on as with'.split())

def raizes(t):
    t = ''.join(c for c in unicodedata.normalize('NFD', (t or '').lower()) if not unicodedata.combining(c))
    t = t.translate(str.maketrans('₀₁₂₃₄₅₆₇₈₉²³', '012345678923'))
    # os 5 primeiros sinais bastam para juntar "evolui", "evolução" e "evolutiva" sem dicionário
    return {w[:5] for w in re.findall(r'[a-z0-9]+', t) if w not in VAZIAS and (len(w) > 1 or w.isdigit())}

def mede(frases, cai=CAI, jeito=JEITO):
    out, cache = [], {}
    for f in frases:
        m = f['m']
        if m not in cache:
            qs = {s: [(q['id'], raizes(' '.join((q['conceito'], q['certa'], q['resposta'], q['essencial']))), raizes(q['enun'])) for q in l] for s, l in questoes(m).items()}
            df = collections.Counter(w for l in qs.values() for _, a, _ in l for w in a); n = sum(len(l) for l in qs.values()) or 1
            cache[m] = qs, (lambda w, df=df, n=n: math.log((n + 1) / (df[w] + 0.5)))
        qs, peso = cache[m]
        falta, l = raizes(f['falta']), qs.get(f['sub'], [])
        total = sum(peso(w) for w in falta) or 1
        parte = lambda ws: sum(peso(w) for w in ws) / total
        por_q = sorted(((parte(falta & resp), qid) for qid, resp, _ in l), reverse=True)
        juntas = parte({w for w in falta if any(w in resp for _, resp, _ in l)})
        freq = sum(sum(w in resp or w in enun for _, resp, enun in l) for w in falta) / (len(falta) or 1) / (len(l) or 1)
        nota = 0.5 * (por_q[0][0] if por_q else 0) + 0.5 * juntas + 0.5 * min(freq, 0.4)
        g = 'cai' if nota >= cai else 'outro-jeito' if nota >= jeito else 'nao-cai'
        out.append({'id': f['id'], 'm': m, 'onde': f['onde'], 'frase': f['frase'], 'grupo': g, 'nota': round(nota, 2),
                    'questoes': [q for x, q in por_q[:3] if x > 0], 'n_questoes': len(l)})
    return out

def afere(medida, leituras):
    lido = {x['id']: x['grupo'] for p in leituras for x in le(p)}
    par = [(lido[x['id']], x['grupo']) for x in medida if x['id'] in lido]
    print(f'{len(par)} frases lidas; mesmo grupo em {sum(a == b for a, b in par)}; "cai" ou não, igual em {sum((a == "cai") == (b == "cai") for a, b in par)}')
    print('lido \\ programa'.ljust(18), *(g.rjust(12) for g in GRUPOS))
    for a in GRUPOS: print(a.ljust(18), *(str(sum(p == (a, b) for p in par)).rjust(12) for b in GRUPOS))
    return par

if __name__ == '__main__':
    frases = le(R + '/app/.confere/frases.json')
    if frases is None: sys.exit('rode antes: cd app && npx vite-node scripts/frases_revisao.ts')
    med = mede(frases)
    if '--afere' in sys.argv: afere(med, sys.argv[sys.argv.index('--afere') + 1:]); sys.exit()
    os.makedirs(SAIDA, exist_ok=True)
    with open(SAIDA + 'medida.json', 'w', encoding='utf-8') as o: json.dump(med, o, ensure_ascii=False, indent=1)
    c = collections.Counter((x['m'], x['grupo']) for x in med)
    print('matéria'.ljust(9), *(g.rjust(12) for g in GRUPOS), 'total'.rjust(7))
    for m in 'bio qui mat por fis fs geo his ing'.split():
        t = [c[m, g] for g in GRUPOS]; print(m.ljust(9), *(str(v).rjust(12) for v in t), str(sum(t)).rjust(7))
