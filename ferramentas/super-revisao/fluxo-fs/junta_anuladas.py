#!/usr/bin/env python3
"""Conflito de rebase em anuladas-aprendice.json: lista de quem já subiu + as nossas (as duas sessões só acrescentam)."""
import json, subprocess
f = 'app/conteudo-fonte/anuladas-aprendice.json'
le = lambda n: json.loads(subprocess.check_output(['git', 'show', f':{n}:{f}']))
base, deles, nossa = le(1), le(2), le(3)
for i, v in nossa['questoes'].items():
    if i not in base['questoes']:
        deles['questoes'].setdefault(i, v)
open(f, 'w').write(json.dumps(deles, ensure_ascii=False, indent=1) + '\n')
subprocess.check_call(['git', 'add', f])
print('anuladas juntas:', len(deles['questoes']))
