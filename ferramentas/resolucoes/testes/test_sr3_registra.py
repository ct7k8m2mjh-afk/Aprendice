"""Teste da trava do sr3.py: lote que não chegou ao arquivo-fonte não entra no controle.
   python3 ferramentas/resolucoes/testes/test_sr3_registra.py"""
import json
import os
import sys
import tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import sr3  # noqa: E402


def main():
    falhas = []
    with tempfile.TemporaryDirectory() as d:
        fonte = os.path.join('app', 'conteudo-fonte', 'provas', 'x-2026', 'resolucoes-por.json')
        os.makedirs(os.path.join(d, os.path.dirname(fonte)))
        os.makedirs(os.path.join(d, 'trab'))
        sr3.RAIZ, sr3.TRAB = d, os.path.join(d, 'trab')
        res = {'Pteste': {'resolucao': {'armadilha': 'velha', 'erradas': {'A': 'velha', 'B': 'velha'}}}}
        arq = os.path.join(d, fonte)
        json.dump(res, open(arq, 'w', encoding='utf-8'), ensure_ascii=False)
        corr = [{'id': 'Pteste', 'fonte': fonte, 'campo': c, 'antes': a, 'novo': 'nova ' + c}
                for c, a in (('armadilha', 'velha'), ('erradas.A', 'velha'), ('erradas.B', 'outro texto'))]
        lote = os.path.join(d, 'trab', 'por-P00.0-1.final.json')
        json.dump(corr, open(lote, 'w', encoding='utf-8'), ensure_ascii=False)
        for passo, funcao in (('aplica com "antes" que não bate', lambda: sr3.cmd_aplica(lote)),
                              ('registra sem ter gravado', lambda: sr3.confere_gravado('por-P00.0-1'))):
            try:
                funcao()
                falhas.append(passo + ': devia parar com erro')
            except SystemExit as e:
                if not e.code or e.code == 0:
                    falhas.append(passo + ': parou sem erro')
        if json.load(open(arq, encoding='utf-8')) != res:
            falhas.append('o arquivo mudou com o lote recusado')
        corr[2]['antes'] = 'velha'
        json.dump(corr, open(lote, 'w', encoding='utf-8'), ensure_ascii=False)
        sr3.cmd_aplica(lote)
        try:
            sr3.confere_gravado('por-P00.0-1')
        except SystemExit as e:
            falhas.append(f'lote gravado foi recusado: {e.code}')
    print('ok' if not falhas else '\n'.join(falhas))
    sys.exit(1 if falhas else 0)


if __name__ == '__main__':
    main()
