#!/usr/bin/env bash
# Soma os cartões novos aos do site numa CÓPIA (nunca no site) e roda ali os testes de flashcards, o confere_flash e a
# tabela de lacunas projetada. Uso: bash prova.sh <pasta temporária>   (rodar antes app/scripts/converte.py)
set -e
AQUI=$(cd "$(dirname "$0")" && pwd); RAIZ=$(cd "$AQUI/../../.." && pwd); C="$1/copia-flash"
rm -rf "$C"; mkdir -p "$C/app/public" "$C/lacunas"
cd "$RAIZ"
for x in $(ls -A app | grep -v -e '^node_modules$' -e '^public$' -e '^dist$'); do cp -r "app/$x" "$C/app/"; done
ln -s "$RAIZ/app/node_modules" "$C/app/node_modules"
for x in $(ls app/public | grep -v '^conteudo$'); do ln -s "$RAIZ/app/public/$x" "$C/app/public/$x"; done
ln -s "$RAIZ/app/public/conteudo" "$C/app/public/conteudo"
for x in app-atual docs ferramentas fabrica_saida; do ln -s "$RAIZ/$x" "$C/$x"; done
python3 - "$C" "$AQUI" "$RAIZ" <<'P'
import json, os, sys
C, A, R = sys.argv[1:]
novos = json.load(open(f'{A}/cartoes.json'))
tira = {x['cartao_antigo']: x['tirar_de_quase'].lower() for x in json.load(open(f'{A}/ajustes-ao-juntar.json'))}
limpo = lambda c: {k: v for k, v in c.items() if not k.startswith('_')}
tudo = {}
for m in ('bio', 'qui', 'mat', 'por', 'fis', 'fs', 'his', 'geo', 'ing'):
    p = f'{C}/app/conteudo-fonte/flash/{m}.json' if m in ('bio', 'qui', 'mat', 'por') else f'{C}/app/conteudo-fonte/materias/{m}.json'
    d = json.load(open(p)); d['flash'] += [limpo(c) for c in novos.get(m, [])]
    for c in d['flash']:
        if c['id'] in tira: c['quase'] = [q for q in c.get('quase', []) if q.lower() != tira[c['id']]]
    json.dump(d, open(p, 'w'), ensure_ascii=False)
    tudo[m] = d['flash'] + (d.get('flash_img') or d.get('flashImg') or [])
    x = json.load(open(f'{R}/app/public/conteudo/{m}/materia.json'))
    tudo[m + '_dic'] = x.get('dic') or []
    x['flash'] += [limpo(c) for c in novos.get(m, [])]
    os.makedirs(f'{C}/lacunas/{m}'); json.dump(x, open(f'{C}/lacunas/{m}/materia.json', 'w'), ensure_ascii=False)
    os.symlink(f'{R}/app/public/conteudo/{m}/banco.json', f'{C}/lacunas/{m}/banco.json')
# a descrição do desenho entra provisória (a cena), para o teste ver se ela entrega a resposta
p = f'{C}/app/src/dados/desenhos2d.json'; d = json.load(open(p))
for v in novos.values():
    for c in v: d[c['id']] = {'alt': c['_cena']}
json.dump(d, open(p, 'w'), ensure_ascii=False)
json.dump(tudo, open(f'{C}/tudo.json', 'w'), ensure_ascii=False)
print('cartões na cópia:', sum(len(v) for k, v in tudo.items() if not k.endswith('_dic')))
P
cd "$C/app"
npx vite-node scripts/confere_flash.ts "$C/tudo.json" "$RAIZ/fabrica_saida/conteudo/flash-perguntas/ids-trocados.json" > "$C/confere.json" 2> "$C/avisos.txt" || true
python3 -c "import json;d=json.load(open('$C/confere.json'));print('confere_flash, problemas:', sum(map(len,d.values())));[print(' ',x) for v in d.values() for x in v]"
# os de conteúdo, treino e grafia também contam cartões e medem o corretor com o vocabulário de todos (01/01/2027)
npx vitest run src/testes/flash src/testes/conteudo src/testes/treinoGeral src/testes/grafia 2>&1 | tail -${LINHAS:-60}
python3 "$RAIZ/ferramentas/fabrica/flash_lacunas.py" "$C/lacunas" > "$C/lacunas-depois.txt"; grep conteúdos "$C/lacunas-depois.txt"
