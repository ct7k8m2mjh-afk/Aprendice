"""As questões reais de cada conteúdo, no que importa para saber o que a prova cobra (31/12/2026): o que a questão mede
(`conceito`), a pergunta, a alternativa certa e a ideia da resolução. Lê a conversão (app/public/conteudo).

  python3 ferramentas/revisao/questoes_do_conteudo.py bio B01.3      # dossiê de um conteúdo, para ler"""
import json, os, re, sys
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PUB = R + '/app/public/conteudo/'
def le(p, padrao=None):
    if not os.path.exists(p): return padrao
    with open(p, encoding='utf-8') as f: return json.load(f)
limpa = lambda t: re.sub(r'\s+', ' ', t if isinstance(t, str) else json.dumps(t, ensure_ascii=False) if t else '').strip()
def questoes(m):
    """{sub: [{id, conceito, enun, certa, essencial}]}: só questão no ar."""
    banco, txt, res, out = le(f'{PUB}{m}/banco.json', []), {}, {}, {}
    for sub in {q['sub'] for q in banco}:
        txt.update(le(f'{PUB}{m}/txt/{sub}.json', {}) or {}); res.update(le(f'{PUB}{m}/res/{sub}.json', {}) or {})
    for q in banco:
        if q.get('pendente') or q.get('retirada') or q.get('indisponivel'): continue
        t, r = txt.get(q['id']) or {}, res.get(q['id']) or {}
        alts = {**(q.get('alts') or {}), **{k: v for k, v in (t.get('alts') or {}).items() if v}}
        out.setdefault(q['sub'], []).append({'id': q['id'], 'conceito': limpa(q.get('conceito')), 'enun': limpa(q.get('enun') or t.get('enun')),
                                             'certa': limpa(alts.get(q['gab'])), 'resposta': limpa(r.get('resposta')), 'essencial': limpa(r.get('essencial')),
                                             'prova': f"{q.get('escola')} {q.get('ano')}"})
    return out
def dossie(m, sub, n=420):
    for q in questoes(m).get(sub, []):
        e = q['enun']; e = e if len(e) <= n else '…' + e[-n:]
        print(f"[{q['id']}] {q['prova']}\n  mede: {q['conceito']}\n  pergunta: {e}\n  certa: {(q['certa'] or q['resposta'])[:260]}")
if __name__ == '__main__': dossie(sys.argv[1], sys.argv[2])
