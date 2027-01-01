#!/usr/bin/env python3
"""Dicas (`pista`) que entregam a resposta: monta os pacotes de leitura e grava as dicas novas.

  python3 ferramentas/fabrica/dicas_lote.py pacotes <materia> <pasta> [por pacote, 120]
      pacotes de leitura com as dicas ainda não lidas (docs/revisao-site/super-revisao/dicas-lidas.json), das questões no ar
  python3 ferramentas/fabrica/dicas_lote.py grava <materia> <lidas.json> <novas.json>
      lidas.json: [id, ...]; novas.json: {id: "dica nova"}. Troca só a `pista` de cada questão, no arquivo de origem, e anota as lidas

Precisa do conteúdo montado (python3 app/scripts/converte.py). Regra da dica: .claude/skills/resolucao-exercicios/SKILL.md, seção `pista`.
"""
import collections, glob, json, os, re, sys

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CONT = os.path.join(RAIZ, 'app', 'public', 'conteudo')
FONTE = os.path.join(RAIZ, 'app', 'conteudo-fonte')
LIDAS = os.path.join(RAIZ, 'docs', 'revisao-site', 'super-revisao', 'dicas-lidas.json')

ler = lambda p: json.load(open(p, encoding='utf-8'))
uma = lambda s: ' '.join((s or '').split())
corta = lambda s, n: uma(s) if len(uma(s)) <= n else uma(s)[:n] + '…'


def questoes(m):
    b = ler(os.path.join(CONT, m, 'banco.json'))
    b = b if isinstance(b, list) else b['questoes']
    res = {}
    for f in glob.glob(os.path.join(CONT, m, 'res', '*.json')):
        res.update(ler(f))
    txt = {}   # o texto da questão que aparece em imagem
    for f in glob.glob(os.path.join(CONT, m, 'txt', '*.json')):
        txt.update(ler(f))
    for q in b:
        r = res.get(q['id']) or {}
        t = txt.get(q['id'])
        q['enun'] = q.get('enun') or (t if isinstance(t, str) else (t or {}).get('enun') or '')
        if isinstance(t, dict) and not any((q.get('alts') or {}).values()):
            q['alts'] = t.get('alts')
        d = q.get('pista') or r.get('pista')   # a mesma ordem do site (telas/Questao.tsx)
        if d and q.get('gab'):
            yield q, r, uma(d)


def pacotes(m, pasta, n=120):
    os.makedirs(pasta, exist_ok=True)
    lidas = set(ler(LIDAS).get(m, [])) if os.path.exists(LIDAS) else set()
    L = []
    for q, r, d in questoes(m):
        if q['id'] in lidas:
            continue
        al = {k: corta(v, 110) for k, v in (q.get('alts') or {}).items() if v}
        o = dict(id=q['id'], certa=q['gab'], dica=d, resposta=corta(r.get('resposta'), 220),
                 pergunta=uma(q.get('enun'))[-260 if al else -700:])   # sem alternativas separadas, elas vêm no fim do texto
        if al:
            o['alternativas'] = al
        elif r.get('erradas'):
            o['erradas'] = {k: corta(v, 110) for k, v in r['erradas'].items()}
        L.append(o)
    for k in range(0, len(L), n):
        with open(os.path.join(pasta, f'{m}-{k // n + 1:02d}.jsonl'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(json.dumps(x, ensure_ascii=False) for x in L[k:k + n]) + '\n')
    print(f'{m}: {len(L)} dicas por ler, {-(-len(L) // n)} pacotes em {pasta}')


def defeito(d):
    if not 25 <= len(d) <= 260:
        return 'tamanho'
    if re.search(r'\$|\\|—|\d/\d', d):
        return 'sinal (LaTeX, travessão ou fração na linha)'
    for x in re.finditer(r'(?<![\w\d])[A-E](?![\w\d])', d):   # a mesma regra de app/src/logica/segundaChance.ts
        a, b = d[:x.start()], d[x.end():]
        abre = re.search(r'(?:^|[.!?:;…]\s*["“‘\']?\s*|["“‘\'(]\s*)$', a)
        if not (abre and ((x[0] == 'A' and re.match(r' [a-zà-ú]{2,}', b)) or (x[0] == 'E' and re.match(r'[ ,] ?\w', b)))):
            return 'letra de alternativa solta'
    return ''


def grava(m, f_lidas, f_novas):
    novas = {i: uma(d) for i, d in ler(f_novas).items()}
    ruins = [(i, defeito(d), d) for i, d in novas.items() if defeito(d)]
    if ruins:
        sys.exit('Nada foi gravado. Acerte antes:\n' + '\n'.join(f'  {i}: {p}: {d}' for i, p, d in ruins))
    atual = {q['id']: d for q, _, d in questoes(m)}
    fora = [i for i in novas if i not in atual]
    if fora:
        sys.exit(f'Nada foi gravado. Questões que não estão no ar em {m}: {fora}')
    feito, outra = collections.Counter(), []
    for f in glob.glob(os.path.join(FONTE, 'provas', '*', 'resolucoes*.json')) + [os.path.join(FONTE, 'correcoes-res', m + '.json')]:
        if not os.path.exists(f):
            continue
        t = o = open(f, encoding='utf-8').read()
        for i, d in novas.items():
            k = t.find(f'"{i}"')
            x = k >= 0 and re.compile(r'"pista":\s*("(?:[^"\\]|\\.)*")').search(t, k)
            if not x:
                continue
            velha = uma(json.loads(x[1]))
            if velha == d:
                feito[i] += 1
            elif velha == atual[i]:
                t = t[:x.start(1)] + json.dumps(d, ensure_ascii=False) + t[x.end(1):]
                feito[i] += 1
            else:
                outra.append((i, os.path.relpath(f, RAIZ)))   # a mesma questão em outra matéria, ou a dica mudou depois do pacote
        if t != o:
            json.loads(t)
            open(f, 'w', encoding='utf-8').write(t)
    falta = [i for i in novas if not feito[i]]
    if falta and m in ('bio', 'mat', 'por', 'qui'):   # questão antiga, do protótipo: a dica entra em correcoes-enun
        p = os.path.join(FONTE, 'correcoes-enun', m + '.json')
        c = ler(p)
        for i in falta:
            c.setdefault(i, {})['pista'] = novas[i]
        open(p, 'w', encoding='utf-8').write(json.dumps(c, ensure_ascii=False, indent=1) + '\n')
        print('em correcoes-enun:', falta)
    elif falta:
        print('NÃO GRAVADAS (veja à mão):', falta)
    L = ler(LIDAS) if os.path.exists(LIDAS) else {}
    L[m] = sorted(set(L.get(m, [])) | set(ler(f_lidas)) | set(novas))
    with open(LIDAS, 'w', encoding='utf-8') as f:
        f.write('{\n' + ',\n'.join(f' "{k}": {json.dumps(v)}' for k, v in sorted(L.items())) + '\n}\n')
    print(f'{m}: {len(novas)} dicas novas, {len(L[m])} lidas ao todo.', f'Dica diferente da do pacote, não mexi: {outra}' if outra else '')


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'pacotes':
        pacotes(sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 120)
    elif len(sys.argv) == 5 and sys.argv[1] == 'grava':
        grava(*sys.argv[2:])
    else:
        sys.exit(__doc__)
