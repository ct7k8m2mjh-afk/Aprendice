#!/usr/bin/env python3
"""monta_citacoes.py AVISOS.json : junta os avisos de citacoes.py com a questão e a resolução (trabalho/fs-citacoes.json)."""
import glob, json, re, sys
sys.path.insert(0, '/home/user/Aprendice/ferramentas/resolucoes'); import sr3
T = sr3.TRAB; d = json.load(open(sys.argv[1])); ent = {}
for f in glob.glob(T + '/fs-*.json'):
    if re.search(r'fs-[LS]0\d\.\d+-\d+\.json$', f):
        for e in json.load(open(f)): ent[e['id']] = e
out = []
for i, a in d.items():
    if i not in ent: print('sem lote', i); continue
    e = ent[i]; r = sr3.res_atual(e)
    out.append({**{k: e.get(k) for k in ('id', 'conteudo', 'print', 'gabarito_oficial', 'texto_da_prova', 'alternativas', 'fonte')},
                'avisos': a, 'resolucao': {k: r.get(k) for k in ('passos', 'resposta', 'armadilha', 'erradas')}})
out.sort(key=lambda x: x['conteudo'] or '')
json.dump(out, open(T + '/fs-citacoes.json', 'w'), ensure_ascii=False, indent=1)
print(len(d), len(out), sum(len(x['avisos']) for x in out))
