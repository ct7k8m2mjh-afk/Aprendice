#!/usr/bin/env python3
"""monta_aud.py [TAM] : lotes só de auditoria (fs-<sub>-audK) das questões de Filosofia já revisadas sem auditor (30/12/2026)."""
import collections, glob, json, os, re, sys
sys.path.insert(0, '/home/user/Aprendice/ferramentas/resolucoes'); import sr3
T = sr3.TRAB; TAM = int(sys.argv[1]) if len(sys.argv) > 1 else 24
b, res = sr3.questoes('fs')
no_site = {q['id']: q for q in b if q['sub'][0] == 'L' and q.get('gab')}
fora = [q['id'] for q in b if q['sub'][0] == 'L' and not q.get('gab')]
ents = {}
for f in glob.glob(f'{T}/fs-L*.json'):
    if re.search(r'fs-L0\d\.\d+-\d+\.json$', f):
        for e in json.load(open(f)): ents[e['id']] = e
print('no site', len(no_site), 'sem gabarito', fora, 'sem entrada', [i for i in no_site if i not in ents])
por = collections.OrderedDict()
for i, q in sorted(no_site.items(), key=lambda x: (x[1]['sub'], x[0])):
    if i in ents: por.setdefault(q['sub'], []).append(i)
nomes = []
for sub, ids in por.items():
    n = max(1, -(-len(ids) // TAM)); p = -(-len(ids) // n)
    for k in range(n):
        L = f'fs-{sub}-aud{k+1}'; lo = []
        for i in ids[k*p:(k+1)*p]:
            e = dict(ents[i])
            if e.get('fonte'): e['resolucao_no_site'] = sr3.res_atual(e)
            lo.append(e)
        sr3.gravar(f'{T}/{L}.json', lo)
        sr3.gravar(f'{T}/{L}.cegas.json', [{c: x.get(c) for c in ('id', 'conteudo', 'print', 'tem_figura', 'ler_o_print', 'texto_da_prova', 'alternativas')} for x in lo])
        sr3.cmd_auditor(L); nomes.append((L, len(lo)))
grupos, g, s = [], [], 0
for L, n in nomes:
    if g and s + n > TAM + 4: grupos.append(g); g, s = [], 0
    g.append(L); s += n
grupos.append(g)
open(f'{T}/aud-grupos.txt', 'w').write('\n'.join(' '.join(x) for x in grupos) + '\n')
print(len(nomes), 'lotes;', len(grupos), 'grupos;', sum(n for _, n in nomes), 'questões')
