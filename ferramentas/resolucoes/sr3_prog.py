#!/usr/bin/env python3
"""Avisos do checa.py só das questões do lote: trabalho/<lote>.programa.json (para o PROFESSOR confirmar ou descartar).
  python3 ferramentas/resolucoes/sr3_prog.py <lote>        (precisa de trabalho/<m>-<sub>.checa.json)"""
import json, os, sys
T = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'docs', 'revisao-site', 'super-revisao', 'trabalho')
lote = sys.argv[1]
m, sub = lote.split('-')[:2]
ch = json.load(open(os.path.join(T, f'{m}-{sub}.checa.json')))
ids = [e['id'] for e in json.load(open(os.path.join(T, lote + '.json')))]
out = {i: ch[i].get('avisos', []) for i in ids if i in ch and ch[i].get('avisos')}
json.dump(out, open(os.path.join(T, lote + '.programa.json'), 'w'), ensure_ascii=False, indent=1)
print(lote, len(out), 'questões com aviso')
