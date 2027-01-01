#!/usr/bin/env python3
"""Conteúdos que a prova cobra e que ainda têm poucos flashcards.

Uso: python3 ferramentas/fabrica/flash_lacunas.py [pasta do conteúdo pronto] [--max N] [--json]
A pasta padrão é app/public/conteudo (rodar antes app/scripts/converte.py).
Mostra, por matéria, os conteúdos com até N cartões (padrão 0), do que mais cai para o que menos cai.
"""
import collections, json, os, sys

args = [a for a in sys.argv[1:] if not a.startswith('--')]
maximo = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 0
if '--max' in sys.argv:
    args = [a for a in args if a != sys.argv[sys.argv.index('--max') + 1]]
pasta = args[0] if args else os.path.join(os.path.dirname(__file__), '..', '..', 'app', 'public', 'conteudo')

saida = {}
for m in ('bio', 'qui', 'mat', 'fis', 'por', 'his', 'geo', 'ing', 'fs'):
    mat = json.load(open(f'{pasta}/{m}/materia.json', encoding='utf-8'))
    banco = json.load(open(f'{pasta}/{m}/banco.json', encoding='utf-8'))
    nomes = {s['id']: s['nome'] for mo in mat['modulos'] for s in mo['subs']}
    cartoes = collections.Counter(c['sub'] for c in mat['flash'] + mat.get('flashImg', []))
    questoes = collections.Counter(q['sub'] for q in banco)
    faltam = sorted(({'sub': s, 'nome': n, 'questoes': questoes[s], 'cartoes': cartoes[s]}
                     for s, n in nomes.items() if cartoes[s] <= maximo), key=lambda x: -x['questoes'])
    saida[m] = {'conteudos': len(nomes), 'questoes': len(banco), 'cartoes': sum(cartoes.values()), 'faltam': faltam}

if '--json' in sys.argv:
    print(json.dumps(saida, ensure_ascii=False, indent=1))
else:
    for m, v in saida.items():
        q = sum(x['questoes'] for x in v['faltam'])
        print(f"\n{m}: {len(v['faltam'])} de {v['conteudos']} conteúdos com até {maximo} cartão(ões); {q} questões ({100 * q // max(v['questoes'], 1)}%)")
        for x in v['faltam']:
            print(f"  {x['sub']:7} {x['questoes']:4}  {x['nome']}")
