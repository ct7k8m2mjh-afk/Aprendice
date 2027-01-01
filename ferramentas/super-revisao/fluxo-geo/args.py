# args.py N PREFIXO... : args do fluxo para os próximos lotes abertos (até N lotes) + refatos listados em refatos.txt
import json,sys,subprocess,os
S=os.path.dirname(os.path.abspath(__file__))+'/'; N=int(sys.argv[1])
d=json.loads(subprocess.run(['python3',S+'estado.py',*sys.argv[2:]],capture_output=True,text=True).stdout)
o=[]
for x in d:
  if x['aplicado'] and x['auditado']: continue   # pendência já julgada pelo corretor
  e={k:x[k] for k in('lote','sub','n')}
  if x['aplicado']: e.update(aplicado=True,t=x['t'],faltam=x['faltam'])
  else:
    if x['prof']: e['prof']={'risco':x['prof']['risco'],'letra_diferente':x['prof']['letra_diferente'],'ok':True}
    if x['leigo']: e['leigo']={'falharam':x['leigo']['falharam'],'ok':True}
    if x['prof'] and x['prof2']: e['prof2']=True
    if x['corr']: e['corr']=True; e['conf']=x['conf']
  o.append(e)
o=o[:N]
print(len(o),sum(x['n'] for x in o)); print(json.dumps({'em_andamento':8,'lotes':o},ensure_ascii=False))
