"""Revisão das perguntas dos flashcards (22/12/2026): testa e aplica os cartões reescritos.

  python3 ferramentas/fabrica/flash_perguntas_aplica.py testa <m>   # confere no corretor do site, sem gravar na fonte
  python3 ferramentas/fabrica/flash_perguntas_aplica.py aplica      # grava na fonte (fora os de pendentes.json)

Entrada: fabrica_saida/conteudo/flash-perguntas/reescrita/<m>.json = {"cartoes": [cartão completo, com o mesmo id]}.
Campos que começam com "_" (classe, desenho, notas das lentes) não vão para a fonte. O dicionário usado no teste é o
de app/public/conteudo/<m>/materia.json (rode antes python3 app/scripts/converte.py).
"""
import json, os, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(RAIZ, 'fabrica_saida/conteudo/flash-perguntas')
FONTE = {m: f'app/conteudo-fonte/flash/{m}.json' for m in ('bio', 'mat', 'por', 'qui')}
FONTE.update({m: f'app/conteudo-fonte/materias/{m}.json' for m in ('fis', 'fs', 'geo', 'his', 'ing')})
CAMPOS = ['id', 'mod', 'sub', 'tipo', 'frente', 'verso', 'essencial', 'aceita', 'quase', 'erro_comum', 'peso', 'fonte',
          'discursiva_ref']


def junta(m, fora=()):
    """Devolve (dados da fonte, lista de ids mudados) com os cartões reescritos no lugar, mesma ordem e mesmos ids."""
    d = json.load(open(os.path.join(RAIZ, FONTE[m])))
    novos = {c['id']: c for c in json.load(open(os.path.join(P, 'reescrita', m + '.json')))['cartoes']}
    mudados = []
    for chave in ('flash', 'flash_img', 'flashImg'):
        for i, c in enumerate(d.get(chave) or []):
            n = novos.pop(c['id'], None)
            if n is None or c['id'] in fora:
                continue
            x = dict(c)
            for k in CAMPOS:
                if k in n:
                    x[k] = n[k]
            if x != c:
                d[chave][i] = x
                mudados.append(c['id'])
    assert not novos, f'{m}: ids que não existem na fonte: {list(novos)}'
    return d, mudados


def pendentes():
    pend = os.path.join(P, 'pendentes.json')
    return {x['id'] for x in json.load(open(pend))} if os.path.exists(pend) else set()


def testa(m):
    d, mudados = junta(m, pendentes())
    cartoes = d['flash'] + (d.get('flash_img') or d.get('flashImg') or [])
    dic = json.load(open(os.path.join(RAIZ, f'app/public/conteudo/{m}/materia.json'))).get('dic', [])
    tmp = os.path.join(P, 'reescrita', f'.teste-{m}.json')
    json.dump({m: cartoes, m + '_dic': dic}, open(tmp, 'w'), ensure_ascii=False)
    r = subprocess.run(['npx', 'vite-node', 'scripts/confere_flash.ts', tmp], cwd=os.path.join(RAIZ, 'app'),
                       capture_output=True, text=True)
    os.remove(tmp)
    prob = json.loads(r.stdout[r.stdout.index('{'):])[m] if '{' in r.stdout else [r.stderr[-800:]]
    for c in cartoes:
        if c['id'] in mudados:
            if not c['frente'].rstrip().endswith('?'):
                prob.append(f"{c['id']}: frente sem ponto de interrogação")
            lim = 150 if m == 'por' else 95
            if len(c['frente']) > lim:
                prob.append(f"{c['id']}: frente com {len(c['frente'])} caracteres (limite {lim})")
            if '/' in c['verso'] or any(ch.isdigit() for ch in c['verso'] if m in ('mat',)):
                prob.append(f"{c['id']}: verso com barra ou número")
    print(json.dumps({'materia': m, 'mudados': len(mudados), 'problemas': prob}, ensure_ascii=False, indent=1))


def aplica():
    fora = pendentes()
    for m in FONTE:
        antes = open(os.path.join(RAIZ, FONTE[m])).read()
        recuo = next((i for i in (1, 2, 4) if json.dumps(json.loads(antes), ensure_ascii=False, indent=i) + '\n' == antes), 1)
        d, mudados = junta(m, fora)
        with open(os.path.join(RAIZ, FONTE[m]), 'w') as f:
            json.dump(d, f, ensure_ascii=False, indent=recuo)
            f.write('\n')
        print(m, len(mudados), 'cartões gravados')


if __name__ == '__main__':
    testa(sys.argv[2]) if sys.argv[1] == 'testa' else aplica()
