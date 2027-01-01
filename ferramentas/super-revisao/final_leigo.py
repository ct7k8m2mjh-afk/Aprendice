"""Super revisão (SR-5, Química): junta as correções do aluno leigo da tentativa t com a conferência do professor novo.
uso (de docs/revisao-site/super-revisao/trabalho/): python3 ../../../../ferramentas/super-revisao/final_leigo.py <lote> <t>
-> <lote>.leigo<t>-final.json (com o texto do professor novo onde ele pediu ajuste; itens fora das correções entram com
o valor atual como "antes"); depois, da raiz: python3 ferramentas/resolucoes/sr3.py aplica <...>/<lote>.leigo<t>-final.json"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'resolucoes'))
import leigo as LG, sr3

L, t = sys.argv[1], sys.argv[2]
cor = json.load(open(f'{L}.leigo{t}-correcoes.json'))
conf = {(c['id'], c['campo']): c for c in json.load(open(f'{L}.leigo{t}-conferencia.json'))}
out = []
for c in cor:
    k = conf.get((c['id'], c['campo']))
    if k and not k.get('ok', True) and not k.get('fora_das_correcoes'):
        assert type(k['como_deve_ficar']) is type(c['novo']), c
        c = dict(c, novo=k['como_deve_ficar'])
    if c['novo'] != c.get('antes'):
        out.append(c)
ent = {e['id']: e for e in json.load(open(L + '.json'))}
for k in conf.values():
    if k.get('fora_das_correcoes') and k.get('como_deve_ficar'):
        e = ent[k['id']]
        r = LG.res_atual(e)
        try:
            pai, ch = sr3.caminho(r, k['campo'])
            if type(pai[ch]) is not type(k['como_deve_ficar']):
                raise TypeError('tipo diferente')
        except (KeyError, IndexError, TypeError, ValueError):
            print('fora das correções, campo fora da resolução (não aplicado):', k['id'], k['campo'])
            continue
        c = {'id': k['id'], 'fonte': e['fonte'], 'campo': k['campo'], 'antes': pai[ch], 'novo': k['como_deve_ficar'],
             'motivo': k.get('problema', ''), 'papel': 'professor-novo'}
        if 'fonte_id' in e:
            c['fonte_id'] = e['fonte_id']
        out.append(c)
json.dump(out, open(f'{L}.leigo{t}-final.json', 'w'), ensure_ascii=False, indent=1)
print(L, len(out))
