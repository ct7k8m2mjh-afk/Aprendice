"""Índice do banco de questões reais por matéria, para a revisão das perguntas dos flashcards (22/12/2026).

Uso: python3 ferramentas/fabrica/flash_perguntas_banco.py <pasta_de_saida>
Gera, para cada matéria: <m>.tsv (prova, número, tema, conteúdo, começo do texto da questão) e <m>-freq.txt
(quantas questões do banco há em cada conteúdo). Serve para o escritor e as lentes verem o que a prova cobra e com
que palavras. A saída é grande e não entra no repositório.
"""
import collections, glob, json, os, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
saida = sys.argv[1]
os.makedirs(saida, exist_ok=True)
por_materia = collections.defaultdict(list)
for f in sorted(glob.glob(os.path.join(RAIZ, 'app/conteudo-fonte/provas/*/prova.json'))):
    d = json.load(open(f))
    for q in d['questoes']:
        m = q.get('materia')
        if not m:
            continue
        t = q.get('transcricao') or q.get('texto') or ''
        if not isinstance(t, str):
            t = json.dumps(t, ensure_ascii=False)
        por_materia[m].append((d['id'], q.get('n'), q.get('tema'), q.get('conteudo'), ' '.join(t.split())[:900]))
for m, linhas in por_materia.items():
    nomes = {}
    p = os.path.join(RAIZ, f'app/conteudo-fonte/materias/{m}.json')
    if os.path.exists(p):
        for mo in json.load(open(p))['modulos']:
            for s in mo['subs']:
                nomes[s['id']] = mo['nome'] + ' › ' + s['nome']
    else:
        ns = json.load(open(os.path.join(RAIZ, f'app-atual/{m}/dados.json'))).get('nomesub', {})
        nomes = {k: v if isinstance(v, str) else json.dumps(v, ensure_ascii=False) for k, v in ns.items()}
    with open(os.path.join(saida, m + '.tsv'), 'w') as o:
        for r in linhas:
            o.write('\t'.join(str(x) for x in r) + '\n')
    freq = collections.Counter(r[3] for r in linhas)
    with open(os.path.join(saida, m + '-freq.txt'), 'w') as o:
        o.write('questoes_no_banco\tconteudo\tnome\n')
        for k, v in freq.most_common():
            o.write(f'{v}\t{k}\t{nomes.get(k, "?")}\n')
    print(m, len(linhas))
