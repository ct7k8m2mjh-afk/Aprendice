#!/usr/bin/env python3
"""prep.py LOTE... : resolução atual no lote, cegas, avisos do programa e leigo1 (se faltar)."""
import json,sys,os,subprocess
sys.path.insert(0,'/home/user/Aprendice/ferramentas/resolucoes'); import sr3
T=sr3.TRAB
todos=json.load(open(f'{T}/fs-todos.programa.json'))
for L in sys.argv[1:]:
    f=f'{T}/{L}.json'; ent=json.load(open(f))
    rev=set(json.load(open('/home/user/Aprendice/docs/revisao-site/super-revisao/fs-revisadas.json')))
    for e in ent:
        if e.get('fonte'): e['resolucao_no_site']=sr3.res_atual(e)
    sr3.gravar(f,ent)
    json.dump([{k:x.get(k) for k in ('id','conteudo','print','tem_figura','ler_o_print','texto_da_prova','alternativas')} for x in ent],open(f'{T}/{L}.cegas.json','w'),ensure_ascii=False,indent=1)
    ids=[e['id'] for e in ent]
    json.dump({i:todos.get(i,{}).get('avisos',[]) for i in ids if todos.get(i,{}).get('avisos')},open(f'{T}/{L}.programa.json','w'),ensure_ascii=False,indent=1)
    if not os.path.exists(f'{T}/{L}.leigo1-resolucao.json'):
        sr3.cmd_leigo(L,1)
    print(L,len(ids),'questões', 'já revisadas:',len(set(ids)&rev))
