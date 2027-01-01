# suspeitas.py <matéria> <arquivos de pacote...|todos>: só as que terminam em pergunta ou têm palavra só da certa, sem as anuladas -> <m>s/<m>s-NN.jsonl (120 por pacote)
import json,sys,glob,os,pal
m=sys.argv[1];F=sorted(glob.glob(f'{m}/*.jsonl')) if sys.argv[2]=='todos' else [f'{m}/{x}.jsonl' for x in sys.argv[2:]]
A=json.dumps(json.load(open('/home/user/Aprendice/app/conteudo-fonte/anuladas-aprendice.json')));L=[];c=[0]*4
for f in F:
    for l in open(f):
        x=json.loads(l);c[0]+=1
        if f'"{x["id"]}"' in A:c[1]+=1;continue
        q=x['dica'].rstrip().endswith('?');w=pal.so(m,x['id'],x['dica'])
        if w:x['palavras_so_da_certa']=w
        c[2]+=q;c[3]+=bool(w) and not q
        if q or w:L.append(x)
os.makedirs(f'{m}s',exist_ok=True);k=-(-len(L)//125)
for j in range(k):
    b=L[j*len(L)//k:(j+1)*len(L)//k];open(f'{m}s/{m}s-{j+1:02d}.jsonl','w').write('\n'.join(json.dumps(x,ensure_ascii=False) for x in b)+'\n')
print(m,'total',c[0],'anuladas',c[1],'com pergunta',c[2],'só palavra',c[3],'pacotes',k,'de',len(L)//max(k,1))
