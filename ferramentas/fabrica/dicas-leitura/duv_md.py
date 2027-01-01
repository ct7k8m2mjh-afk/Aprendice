import re,json
A=json.dumps(json.load(open('/home/user/Aprendice/app/conteudo-fonte/anuladas-aprendice.json')))
fora=lambda l:(re.match(r'P[0-9a-f]{8}',l) or [''])[0] and '"'+re.match(r'P[0-9a-f]{8}',l)[0]+'"' in A
L=[l.strip() for l in open('/tmp/claude-0/s/669820735588/scratchpad/dicas/duvidas.txt') if l.strip()]
F=[l for l in L if fora(l)];L=[l for l in L if not fora(l)]
S={'por':'Português','his':'História','ing':'Inglês','geo':'Geografia','fs':'Filosofia e Sociologia','bio':'Biologia','fis':'Física','qui':'Química','mat':'Matemática'}
o=['# Dúvidas de gabarito achadas na leitura das dicas','','Para as super revisões. Quem leu as dicas (Fábrica, 01/01/2027) só anotou: não conferiu na prova nem em fonte, e nada foi mudado. As que já estão em anuladas-aprendice.json não aparecem aqui. "Conferir" marca as mais fortes.','']
for m,n in S.items():
    x=[l for l in L if re.search(rf'\b{m}(?= ?\(?[^:]*:)|\b{m}:',l)]
    if x:o+=[f'## {n}','']+[('- '+re.sub(rf' {m}:',':',l,count=1)).replace(' — ',', ').replace('—',',') for l in x]+['']
open('/home/user/Aprendice/docs/revisao-site/super-revisao/duvidas-das-dicas.md','w').write('\n'.join(o));print('já anuladas, fora da lista:',len(F),[l[:9] for l in F]);print([l for l in L if not any(l[:60] in y or l[:9] in y for y in o)]);print(len(L),sum(l.startswith('- ') for l in o))
