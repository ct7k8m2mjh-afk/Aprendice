#!/usr/bin/env python3
"""monta_motivo.py AVISOS.json N : separa em N partes as questões com aviso sem-motivo ou passo-raso (trabalho/fs-motivoK.json)."""
import glob, json, re, sys
sys.path.insert(0, '/home/user/Aprendice/ferramentas/resolucoes'); import sr3
T = sr3.TRAB; d = json.load(open(sys.argv[1])); N = int(sys.argv[2]); ent = {}
for f in glob.glob(T + '/fs-*.json'):
    if re.search(r'fs-[LS]0\d\.\d+-\d+\.json$', f):
        for e in json.load(open(f)): ent[e['id']] = e
no_site = {q['id']: q for q in sr3.questoes('fs')[0]}
out, falta = [], []
for i, x in (d.items() if isinstance(d, dict) else [(y.get('id'), y) for y in d]):
    a = [y for y in ((x.get('avisos') if isinstance(x, dict) else x) or []) if y['tipo'] in ('sem-motivo', 'passo-raso')]
    if not a or i not in no_site: continue
    if i not in ent: falta.append(i); continue
    e = ent[i]; r = sr3.res_atual(e)
    out.append({**{k: e.get(k) for k in ('id', 'conteudo', 'prova', 'print', 'gabarito_oficial', 'texto_da_prova', 'alternativas', 'fonte')},
                'avisos': [{'campo': y['campo'], 'tipo': y['tipo'], 'motivo': y['motivo']} for y in a],
                'resolucao': {k: r.get(k) for k in ('passos', 'resposta', 'armadilha', 'erradas')}})
out.sort(key=lambda x: x['conteudo'] or '')
n = -(-len(out) // N)
for k in range(N): json.dump(out[k*n:(k+1)*n], open(f'{T}/fs-motivo{k+1}.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'questões;', sum(len(x['avisos']) for x in out), 'avisos; sem lote:', falta)
