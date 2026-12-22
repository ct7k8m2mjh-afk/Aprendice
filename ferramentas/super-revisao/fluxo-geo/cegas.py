import json,sys
T='/home/user/Aprendice/docs/revisao-site/super-revisao/trabalho/'+sys.argv[1]
q=json.load(open(T+'.json'))
json.dump([{k:x.get(k) for k in ('id','conteudo','print','tem_figura','texto_da_prova','alternativas')} for x in q],open(T+'.cegas.json','w'),ensure_ascii=False,indent=1)
