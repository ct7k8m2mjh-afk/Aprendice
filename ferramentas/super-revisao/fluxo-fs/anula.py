#!/usr/bin/env python3
"""anula.py ID "prova · questão" "motivo" : inclui em anuladas-aprendice.json pelo critério do LEIA.md, seção 1."""
import json, sys
f = '/home/user/Aprendice/app/conteudo-fonte/anuladas-aprendice.json'
s = open(f).read(); a = json.loads(s); i, q, m = sys.argv[1:4]
assert i not in a['questoes'], 'já está na lista'
assert json.dumps(a, ensure_ascii=False, indent=1).strip() == s.strip(), 'formato do arquivo'
a['questoes'][i] = {'questao': q, 'motivo': m, 'decisao': 'SR-9 (super revisão de Filosofia e Sociologia), 30/12/2026, critério de docs/coordenacao/LEIA.md, seção 1'}
open(f, 'w').write(json.dumps(a, ensure_ascii=False, indent=1) + ('\n' if s.endswith('\n') else ''))
print('anulada', i)
