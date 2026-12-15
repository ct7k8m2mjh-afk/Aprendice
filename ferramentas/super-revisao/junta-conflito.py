"""Resolve conflito de git num arquivo JSON de resoluções juntando por chave (questão).

Uso (durante um rebase ou merge parado em conflito): python3 ferramentas/super-revisao/junta-conflito.py <arquivo.json>
Para cada questão: se só um lado mudou em relação à base, fica a mudança desse lado. Se os dois mudaram a mesma
questão de forma diferente, não grava nada e lista as questões (resolver à mão). Grava com indent=1, como o lote.py.
"""
import json, subprocess, sys


def versao(n, f):
    try:
        return json.loads(subprocess.check_output(['git', 'show', f':{n}:{f}']))
    except subprocess.CalledProcessError:
        return {}


def main(f):
    b, u, m = versao(1, f), versao(2, f), versao(3, f)
    out, conf = dict(u), []
    for k in set(b) | set(u) | set(m):
        bv, uv, mv = b.get(k), u.get(k), m.get(k)
        if mv == bv or uv == mv:
            continue
        if uv == bv:
            if mv is None:
                out.pop(k, None)
            else:
                out[k] = mv
        else:
            conf.append(k)
    if conf:
        print('as duas versões mudaram as mesmas questões; resolver à mão:', ' '.join(sorted(conf)))
        sys.exit(1)
    open(f, 'w').write(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print(f'{f}: {len(out)} questões, juntado sem conflito')


if __name__ == '__main__':
    main(sys.argv[1])
