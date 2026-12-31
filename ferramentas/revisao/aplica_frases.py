"""Aplica as frases novas (fabrica_saida/conteudo/frases-que-caem/<m>.json) nos slides e refaz docs/revisao/<m>/justificativas.json.
Só troca o texto da frase, sem reescrever o resto do arquivo; rodar de novo é seguro. Uso: python3 ferramentas/revisao/aplica_frases.py bio"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from questoes_do_conteudo import R, le
def main(m):
    lista = le(f'{R}/fabrica_saida/conteudo/frases-que-caem/{m}.json'); textos, just = {}, {}
    for x in lista:
        sub, resto = x['id'].split('#'); tema = sub.split('.')[0]; k, _, i = resto.partition(':')
        p = f'{R}/docs/revisao/{m}/{tema}.json'
        if p not in textos: textos[p] = open(p, encoding='utf-8').read()
        if x.get('nova'):
            s = json.loads(textos[p])['slides'][sub][int(k)]
            campo = 'texto' if i else 'destaque'; velho = s[campo]; novo = x['nova']
            if i: l = velho.split('\n'); l[int(i)] = novo; novo = '\n'.join(l)
            if novo != velho:
                a, b = (f'"{campo}": ' + json.dumps(v, ensure_ascii=False) for v in (velho, novo))
                partes = textos[p].split(a)
                # a mesma frase pode estar em outro slide: fica com a do lugar certo
                for n in range(1, len(partes)):
                    t = a.join(partes[:n]) + b + a.join(partes[n:])
                    if json.loads(t)['slides'][sub][int(k)][campo] == novo: textos[p] = t; break
                else: raise SystemExit(f"{x['id']}: frase não encontrada no arquivo")
        j = {'frase': x.get('nova') or x['antes']}
        if x.get('nao_cai'): j['nao_cai'] = x['nao_cai']
        else: j.update(questoes=x['questoes'], porque=x['porque'])
        if x.get('nova'): j['fonte'] = x['fonte']
        just.setdefault(sub, []).append(j)
    for p, t in textos.items(): json.loads(t); open(p, 'w', encoding='utf-8').write(t)
    with open(f'{R}/docs/revisao/{m}/justificativas.json', 'w', encoding='utf-8') as o: json.dump(just, o, ensure_ascii=False, indent=1); o.write('\n')
    print(len(lista), 'frases,', sum(bool(x.get('nova')) for x in lista), 'trocadas,', sum(bool(x.get('nao_cai')) for x in lista), 'em slide que não cai')
main(sys.argv[1])
