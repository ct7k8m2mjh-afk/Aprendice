"""Monta cartoes.json (arquivo à parte, fora do conteúdo do site) a partir da lista abaixo. Uso: python3 monta.py
Cada linha: id | sub | tipo | pergunta | resposta | aceita ; ... | quase ; ... | erro comum | questões (id no banco) | cena do desenho
As questões são lidas do banco do site (prova, ano, número e gabarito); de fontes.json vêm a fonte do fato, a
referência da pergunta (quem mais pergunta isto) e a da cena (a coisa de verdade)."""
import json, re, pathlib
AQUI = pathlib.Path(__file__).parent; RAIZ = pathlib.Path(__import__('os').environ.get('RAIZ', AQUI.parents[2] if len(AQUI.parents) > 2 else '.'))
LINHAS = (AQUI / 'cartoes.txt').read_text('utf-8').splitlines()
fontes = json.loads((AQUI / 'fontes.json').read_text('utf-8')) if (AQUI / 'fontes.json').exists() else {}
saida, banco = {}, {}
lista = lambda t: [x.strip() for x in t.split(';') if x.strip()]
for l in LINHAS:
    if not l.strip() or l.startswith('#'): continue
    p = [x.strip() for x in l.split(' | ')]
    assert len(p) == 10, (len(p), l)
    i, sub, tipo, frente, verso, aceita, quase, erro, qs, cena = p
    m = i[:3]
    if m not in banco: banco[m] = json.loads((RAIZ / f'app/public/conteudo/{m}/banco.json').read_text('utf-8'))
    ix = {q['id']: q for q in banco[m]}; n = sum(q['sub'] == sub for q in banco[m]); prova = []
    for x in qs.split():
        q = ix[x]; assert q['sub'] == sub or (i, x) == ('por-d080', 'Pf04f78e0'), (i, x, q['sub'])  # essa questão é de P02.3 (decisão da coordenação)
        prova.append({'id': x, 'prova': q['escola'], 'ano': q['ano'], 'n': q['n'], 'gab': q['gab'], 'cobra': q.get('conceito') or ''})
    assert len(prova) == 2, i
    saida.setdefault(m, []).append({
        'id': i, 'mod': sub.split('.')[0], 'sub': sub, 'tipo': tipo, 'frente': frente, 'verso': verso,
        'essencial': [verso.lower() if verso not in ('Fibonacci',) else verso], 'aceita': lista(aceita.replace('-', '') if aceita == '-' else aceita),
        'quase': [] if quase == '-' else lista(quase), 'erro_comum': erro, 'peso': 3 if n >= 60 else 2, 'fonte': fontes[i]['fonte'],
        'discursiva_ref': '; '.join(f"{q['prova']} {q['ano']}, questão {q['n']}" for q in prova),
        '_questoes': prova, '_cena': cena, '_questoes_do_conteudo': n, '_referencia': {k: fontes[i][k] for k in ('pergunta', 'cena')}})
(AQUI / 'cartoes.json').write_text(json.dumps(saida, ensure_ascii=False, indent=1) + '\n', 'utf-8')
print({m: len(c) for m, c in saida.items()}, sum(map(len, saida.values())), 'sem fonte:', sum(not c['fonte'] for v in saida.values() for c in v))
