"""Questão de V e F: confere se o que `erradas` diz ("erra a 2ª", "acerta a 1ª", "erra três") bate com a sequência da letra
(P58095ae0, Português, 31/12/2026).
Uso: python3 ferramentas/super-revisao/vf_erradas.py [mat ...]   (só questões com alternativas em texto; ler antes de mudar)"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repetidas_util import alternativas  # noqa: E402

ORD = {'1ª': 1, '2ª': 2, '3ª': 3, '4ª': 4, '5ª': 5, '1º': 1, '2º': 2, '3º': 3, '4º': 4, '5º': 5, 'primeir': 1, 'segund': 2, 'terceir': 3,
       'quart': 4, 'quint': 5, 'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5}
O = r'(?:[1-5][ªº]|(?:primeir|segund|terceir|quart|quint)[ao]|III|II|IV|I|V)(?![\w])'
L = rf'(?:só |apenas |também )?(?:[ao]s? )?((?:{O})(?:(?:, | e )(?:[ao]s? )?(?:{O}))*)'
NUM = {'uma': 1, 'um': 1, 'duas': 2, 'dois': 2, 'três': 3, 'quatro': 4, 'cinco': 5, 'todas': 9, 'todos': 9}


def avisos(seq, g, t):
    dif = {j + 1 for j in range(len(g)) if seq[j] != g[j]}
    t0 = re.sub(r'“[^”]*”|"[^"]*"', '…', t)
    ruim = [f'erra {j}' for y in re.findall(rf'(?i:\berra) {L}', t0) for j in pos(y) - dif]
    ruim += [f'acerta {j}' for y in re.findall(rf'(?i:\bacerta) {L}', t0) for j in pos(y) & dif]
    for y in re.findall(r'(?i)\berra (uma|um|duas|dois|três|quatro|cinco|todas|todos)\b(?! coisa| vez)', t0):
        if NUM[y.lower()] != (9 if len(dif) == len(g) and NUM[y.lower()] == 9 else len(dif)):
            ruim.append(f'erra {y}')
    for y, val in re.findall(rf'(?i:marca|dá|toma|julga|põe|trata) {L} como (verdadeir|fals)', t0):
        ruim += [f'marca {j} como {val}' for j in pos(y) if j <= len(g) and (seq[j - 1] in 'VC') != (val == 'verdadeir')]
    return ruim


def pos(t):
    return {ORD[x.rstrip('ao') if x[0] in 'pstq' else x] for x in re.findall(O, t)}


def main():
    n = 0
    for m in sys.argv[1:] or 'bio qui mat por fis geo his fs ing'.split():
        pub = f'app/public/conteudo/{m}'
        b = {q['id']: q for q in json.load(open(f'{pub}/banco.json'))}
        txt, lidas, av = {}, 0, 0
        for f in glob.glob(f'{pub}/txt/*.json'):
            txt.update(json.load(open(f)))
        for f in glob.glob(f'{pub}/res/*.json'):
            for i, r in json.load(open(f)).items():
                q = b.get(i)
                if not q or q.get('pendente'):
                    continue
                al = q.get('alts') if any((q.get('alts') or {}).values()) else None
                if not al:
                    a = alternativas((txt.get(i) or {}).get('enun') or '')
                    al = dict(zip('ABCDE', a)) if a else {}
                if not al:  # "A V – F – V", sem parêntese (UFSM)
                    al = dict(re.findall(r'\n\s*\(?([A-E])[).]?\s+([VFCE](?:[ ,;.–—-]+(?:e )?[VFCE]\b)+)', (txt.get(i) or {}).get('enun') or ''))
                c = {}
                for k, v in al.items():
                    s = re.sub(r'(?i)\be\b|[\s,;.–—-]', '', str(v).split('\n')[0])
                    if re.fullmatch('[VFCE]{3,6}', s):
                        c[k] = s
                g = c.get(q['gab'])
                if not g or len(c) < 4:
                    continue
                lidas += 1
                for k, t in (r.get('erradas') or {}).items():
                    if k not in c or len(c[k]) != len(g) or not isinstance(t, str):
                        continue
                    ruim = avisos(c[k], g, t)
                    if ruim:
                        av += 1
                        print(m, i, q['sub'], k, c[k], 'certa', g, '; '.join(ruim), '|', t[:230])
        n += av
        print(f'# {m}: {lidas} questões de V e F lidas, {av} avisos')
    print('# total', n)


if __name__ == '__main__':
    main()
