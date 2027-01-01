#!/usr/bin/env python3
"""Questão repetida em outro caderno da mesma prova: leva a resolução já revisada de uma às outras, trocando as letras pela ordem das
alternativas de cada uma (coordenação, 30/12/2026: revisa-se uma e copia-se; nada se apaga e os ids ficam).

  python3 ferramentas/resolucoes/espelha.py por <id revisado> <id> [<id>...]     grava trabalho/<mat>-espelho-<id>.correcoes.json

Só troca letra que é letra de alternativa ("alternativa X", "É a X.", "(X)", chave de `erradas`). Letra solta que sobrar no texto é
impressa para leitura; quem chama confere, roda `sr3.py aplica --seco` e só então aplica."""
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [AQUI, os.path.join(AQUI, '..', 'super-revisao')]
import sr3  # noqa: E402
from repetidas_util import alternativas, norm  # noqa: E402

LETRA = re.compile(r'(\b[Aa]lternativas? |\bÉ a |\b[Ll]etras? |\()([A-E])(?=[\s.,;:)—]|$)')


def troca(o, de):
    if isinstance(o, str):
        return LETRA.sub(lambda m: m.group(1) + de[m.group(2)], o)
    if isinstance(o, list):
        return [troca(x, de) for x in o]
    if isinstance(o, dict):
        return {k: troca(v, de) for k, v in o.items()}
    return o


def soltas(o, onde=''):
    if isinstance(o, str):
        for m in re.finditer(r'(?<![\w“"])([B-D])(?![\w”"])', LETRA.sub('', o)):
            yield onde, m.group(1), o[:120]
    elif isinstance(o, (list, dict)):
        for k, v in (o.items() if isinstance(o, dict) else enumerate(o)):
            yield from soltas(v, f'{onde}.{k}')


def main():
    m, base, outros = sys.argv[1], sys.argv[2], sys.argv[3:]
    pub = os.path.join(sr3.RAIZ, 'app', 'public', 'conteudo', m)
    banco = {q['id']: q for q in json.load(open(os.path.join(pub, 'banco.json')))}

    def dados(i):
        q = banco[i]
        res = json.load(open(os.path.join(pub, 'res', q['sub'] + '.json')))[i]
        f = sr3.acha_fonte(m, i, res)
        e = {'id': i, 'fonte': os.path.relpath(f[0], sr3.RAIZ)}
        if len(f) == 3:
            e['fonte_id'] = f[2]
        t = json.load(open(os.path.join(pub, 'txt', q['sub'] + '.json'))).get(i, {}).get('enun', '')
        a = [norm(x)[:60] for x in alternativas(t)]
        return q, e, sr3.res_atual(e), dict(zip(a, 'ABCDE'))

    qb, _, rb, ab = dados(base)
    out = []
    for i in outros:
        q, e, r, a = dados(i)
        if set(a) != set(ab):
            sys.exit(f'{i}: as alternativas não são as mesmas de {base}')
        de = {ab[x]: a[x] for x in ab}
        if de[qb['gab']] != q['gab']:
            sys.exit(f"{i}: o gabarito não corresponde ({base} {qb['gab']} -> {de[qb['gab']]}, oficial {q['gab']})")
        novo = troca(rb, de)
        novo['erradas'] = {k: troca(rb['erradas'][v], de) for k, v in sorted((de[x], x) for x in rb['erradas'])}
        for c in novo:
            if novo[c] != r.get(c):
                x = {**e, 'campo': c, 'novo': novo[c], 'motivo': f'mesma questão de {base}, em outro caderno: resolução igual, com as letras desta ordem', 'papel': 'professor'}
                if c in r:
                    x['antes'] = r[c]
                out.append(x)
        print(i, 'letras', de, 'campos a mudar', sum(1 for x in out if x['id'] == i))
        for s in soltas(novo):
            print('   letra solta para ler:', *s)
    arq = os.path.join(sr3.TRAB, f'{m}-espelho-{base}.correcoes.json')
    json.dump(out, open(arq, 'w'), ensure_ascii=False, indent=1)
    print(arq, len(out))


if __name__ == '__main__':
    main()
