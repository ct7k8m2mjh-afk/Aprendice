"""Junta as correções do professor novo (<lote>.revisao.json, status "refazer") ao <lote>.patch.json.

Uso: python3 ferramentas/super-revisao/junta-revisao.py <lote> [--pula id:campo,...]
Só entra a correção com o tipo certo para o campo (lista para quadro/passos, objeto para passos.N, texto para o
resto); a que vier como instrução em prosa ("Tirar a última linha...") fica de fora e é listada, para ir ao corretor.
"""
import json, os, re, sys

T = os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'revisao-site', 'super-revisao', 'trabalho')


def tipo_ok(campo, v):
    if campo in ('quadro', 'passos', 'caminhos'):
        return isinstance(v, list) and all(isinstance(x, dict) for x in v)
    if re.fullmatch(r'(passos|quadro)\.\d+', campo):
        return isinstance(v, dict)
    if campo in ('erradas', 'essencial', 'antes', 'visual'):
        return isinstance(v, dict)
    if campo == 'antes.simbolos':  # lista de pares [símbolo, explicação]
        return isinstance(v, list) and all(isinstance(x, list) and all(isinstance(y, str) for y in x) for x in v)
    if campo == 'antes.formulas':
        return isinstance(v, list) and all(isinstance(x, str) for x in v)
    if not isinstance(v, str):
        return False
    return not re.match(r'(Tirar|Trocar|Apagar|Reescrever|Acrescentar|Substituir|Remover)\b.*(linha|passo|quadro)', v)


def main(lote, pula):
    p = json.load(open(os.path.join(T, lote + '.patch.json')))
    r = json.load(open(os.path.join(T, lote + '.revisao.json')))
    feitos, fora = 0, []
    for k, v in r.items():
        if not isinstance(v, dict) or v.get('status') != 'refazer':
            continue
        for it in v.get('itens', []):
            c, val = it['campo'], it['correcao']
            if isinstance(val, str) and val.strip().startswith(('[', '{')):
                try:
                    val = json.loads(val)
                except ValueError:
                    pass
            if (k, c) in pula:
                continue
            if not tipo_ok(c, val):
                fora.append((k, c, str(val)[:120]))
                continue
            p.setdefault(k, {})
            for kk in [x for x in p[k] if x.startswith(c + '.')]:
                p[k].pop(kk)
            p[k][c] = val
            feitos += 1
    json.dump(p, open(os.path.join(T, lote + '.patch.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'{feitos} correções juntadas; {len(fora)} fora (vão ao corretor)')
    for f in fora:
        print('  FORA', *f)


if __name__ == '__main__':
    a = sys.argv[1:]
    pula = set()
    if '--pula' in a:
        pula = {tuple(x.split(':', 1)) for x in a[a.index('--pula') + 1].split(',')}
    main(a[0], pula)
