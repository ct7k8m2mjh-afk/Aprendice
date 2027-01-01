#!/usr/bin/env python3
"""anula.py ID "prova · questão" "motivo" OFICIAL PROFESSORES CASO "fonte"
Inclui em anuladas-aprendice.json pelo critério do LEIA.md, seção 1. Os quatro últimos são obrigatórios desde 01/01/2027 (teste anuladasAprendice):
  OFICIAL: a letra da banca · PROFESSORES: a letra de cada um, às cegas, separadas por vírgula ("A,A" ou "A,A e E,nenhuma")
  CASO: 1, 2 ou 3 · fonte: o link que prova o motivo, ou "procurei e não achei"
  ex.: anula.py P1234abcd "UEMG 2024 · questão 3" "…" A B,B 3 "procurei e não achei"
Anulada pela própria banca: anula.py ID "prova · questão" "motivo" anulada - banca "<link do gabarito definitivo>" """
import datetime, json, sys
if len(sys.argv) != 8: sys.exit(__doc__)
f = '/home/user/Aprendice/app/conteudo-fonte/anuladas-aprendice.json'
s = open(f).read(); a = json.loads(s); i, q, m, oficial, profs, caso, fonte = sys.argv[1:8]
assert i not in a['questoes'], 'já está na lista'
assert json.dumps(a, ensure_ascii=False, indent=1).strip() == s.strip(), 'formato do arquivo'
linha = {'questao': q, 'motivo': m, 'decisao': f'SR-9 (super revisão de Filosofia e Sociologia), {datetime.date.today():%d/%m/%Y}, critério de docs/coordenacao/LEIA.md, seção 1', 'oficial': oficial}
if caso != 'banca': linha['professores'] = [x.strip() for x in profs.split(',')]
linha['caso'] = caso if caso == 'banca' else int(caso); linha['fonte'] = fonte
a['questoes'][i] = linha
open(f, 'w').write(json.dumps(a, ensure_ascii=False, indent=1) + ('\n' if s.endswith('\n') else ''))
print('anulada', i)
