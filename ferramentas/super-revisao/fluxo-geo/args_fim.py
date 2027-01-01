# args_fim.py aud|fat N : lotes que ainda faltam auditar (G01-G03) ou conferir fatos em fonte
import json,glob,os,re,sys
T='/home/user/Aprendice/docs/revisao-site/super-revisao/trabalho/'
o=[]
for f in sorted(glob.glob(T+'geo-G*-*.json')):
  m=re.fullmatch(r'geo-(G\d\d\.\d)-\d+\.json',os.path.basename(f))
  if not m: continue
  L=os.path.basename(f)[:-5]; s=m.group(1); e={'lote':L,'sub':s,'n':len(json.load(open(f))),'aplicado':True,'t':1,'faltam':[]}
  ok=lambda x: os.path.exists(T+L+x+'.aplicado') or (os.path.exists(T+L+x+'.correcoes.json') and json.load(open(T+L+x+'.correcoes.json'))==[])
  if sys.argv[1]=='aud':
    if s<'G04' and not ok('aud'): o.append(e)
  else:
    if ('G06.3'<=s<='G10.1') and not ok('fat'): o.append(dict(e,auditado=True,refatos=True))
print(len(o),sum(x['n'] for x in o)); print(json.dumps({'em_andamento':8,'modo':sys.argv[1],'curtos':[f"{x['lote']}:{x['n']}" for x in o[:int(sys.argv[2])]]}))
