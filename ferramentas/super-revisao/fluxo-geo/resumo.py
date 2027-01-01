import json,sys,subprocess
B='/tmp/claude-0/-home-user-Aprendice/cc12c134-8943-5ef3-9381-1eda25359e7d/tasks/'
W='/root/.claude/projects/-home-user-Aprendice/cc12c134-8943-5ef3-9381-1eda25359e7d/subagents/workflows/'
d=json.load(open(B+sys.argv[1]+'.output')); r=d.get('result',d); r=json.loads(r) if isinstance(r,str) else r
print('fechados',len(r['fechados']),sum(x['n'] for x in r['fechados']),'pend',[ (x['lote'],x['pendentes']) for x in r['fechados'] if x['pendentes']])
print('achados auditoria',sum(a['achados'] for a in r['auditorias'])); print('AVISOS',*r['avisos'],sep='\n '); print('ERROS',*r['erros'],sep='\n '); print('NAO',r['nao_abertos'])
print('buscas',subprocess.run(f"grep -oh '\"name\":\"WebSearch\"' {W}{sys.argv[2]}/*.jsonl | wc -l; grep -l 'budget is used up' {W}{sys.argv[2]}/agent*.jsonl | wc -l",shell=True,capture_output=True,text=True).stdout.split())
