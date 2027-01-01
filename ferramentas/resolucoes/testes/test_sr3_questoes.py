"""Teste do sr3.py: questoes() só devolve o que o aluno vê (sem pendente, retirada, indisponível, anulada, outra matéria).
   python3 ferramentas/resolucoes/testes/test_sr3_questoes.py"""
import json
import os
import sys
import tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sr3  # noqa: E402


def main():
    d = tempfile.mkdtemp()
    os.makedirs(os.path.join(d, 'zz', 'res'))
    banco = [{'id': i, 'escola': 'X', 'sub': 'Z01.1'} for i in ('ok', 'pend', 'ret', 'ind', 'anul', 'outra')]
    banco[1]['pendente'] = True
    banco[2]['retirada'] = True
    banco[3]['indisponivel'] = True
    banco[4]['anuladaAprendice'] = True
    banco[5]['outraMateria'] = 'his'
    json.dump(banco, open(os.path.join(d, 'zz', 'banco.json'), 'w'))
    json.dump({q['id']: {} for q in banco}, open(os.path.join(d, 'zz', 'res', 'Z01.1.json'), 'w'))
    sr3.PUB = d
    qs, _ = sr3.questoes('zz')
    ids = [q['id'] for q in qs]
    ok = ids == ['ok']
    print('ok' if ok else f'FALHOU: {ids}')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
