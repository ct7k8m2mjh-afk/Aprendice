"""Questão de itens (I, II, III...): confere se o que `erradas` diz de cada letra bate com os itens que a letra traz.
"Inclui a II" quando a letra não traz a II, ou "deixa de fora a I" quando ela traz a I, é erro (P58095ae0, Português, 31/12/2026).
Uso: python3 ferramentas/super-revisao/itens_erradas.py [mat ...]   (só questões com alternativas em texto; ler antes de mudar)"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repetidas_util import alternativas  # noqa: E402

ROM = r'(?:VIII|VII|VI|IV|IX|III|II|I|V)'
LISTA = rf'((?:[ao]s?\s+)?(?:afirma\w+\s+|ite(?:m|ns)\s+|assertivas?\s+)?{ROM}\b(?:(?:\s*,\s*|\s+e\s+)(?:[ao]\s+)?{ROM}\b)*)'
INCLUI = re.compile(rf'(?<!não )\b(?:inclui|traz|aceita|marca|reúne|conta com)\s+{LISTA}', re.I)
FORA = re.compile(rf'(?:deixa(?:r)?(?: também)? de fora|exclui|não inclui|esquece|descarta|rejeita|fica sem|falta(?:m)?|ficaram de fora|ficou de fora)\s+{LISTA}', re.I)
FORA2 = re.compile(rf'{LISTA},? (?:deixad[ao]s? de fora|que ficou de fora|que ela deixa de fora)')


def itens(t):
    return set(re.findall(rf'\b{ROM}\b', t))


def conjunto(a):
    """Itens de uma alternativa do tipo "I e III, apenas"; None se a alternativa não for desse tipo."""
    a = str(a).split('\n')[0]
    s = re.sub(rf'\b{ROM}\b', '', a)
    s = re.sub(r'(?i)\b(e|apenas|somente|só|as?|os?|afirma\w+|ite(?:m|ns)|assertivas?|proposi\w+|está|estão|é|são|corret\w+|verdadeir\w+|alternativas?)\b|[\W\d]', '', s)
    return itens(a) if itens(a) and len(s) <= 2 else None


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
                c = {k: conjunto(v) for k, v in al.items()}
                if len([v for v in c.values() if v]) < 3 or sum(v == {'V'} for v in c.values()) > 1:  # "V, F, V" é verdadeiro/falso
                    continue
                lidas += 1
                for k, t in (r.get('erradas') or {}).items():
                    s = c.get(k)
                    if not s or not isinstance(t, str):
                        continue
                    t0 = re.sub(r'“[^”]*”|"[^"]*"', '…', t)
                    ruim = [f'diz que inclui {x}' for y in INCLUI.findall(t0) for x in itens(y) - s]
                    ruim += [f'diz que deixa de fora {x}' for y in FORA.findall(t0) + FORA2.findall(t0) for x in itens(y) & s]
                    if ruim:
                        av += 1
                        print(m, i, q['sub'], k, sorted(s), '; '.join(ruim), '|', t[:230])
        n += av
        print(f'# {m}: {lidas} questões de itens lidas, {av} avisos')
    print('# total', n)


if __name__ == '__main__':
    main()
