"""Teste do leigo.py: letra de gene/alelo não vira símbolo; letra de alternativa sim.
   python3 ferramentas/resolucoes/testes/test_leigo_genes.py"""
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import leigo  # noqa: E402

E = {'id': 'Pteste', 'letras': 'ABCDE', 'texto_da_prova': 'x'}
CASOS = [("Dos genes A e C ela só tem os alelos a e c", False),
         ("Do gene A ela pode passar o alelo a", False),
         ("o alelo A domina a", False),
         ("A e a são alelos; AA e Aa", False),
         ("XᴬXᵃ e XᴬY", False),
         ("Julgue C e D", True),
         ("Caem A e D.", True),
         ("derruba B e C", True),
         ("Confira B", True)]


def main():
    falhas = 0
    for t, deve_mudar in CASOS:
        p = leigo.esconde_letras({'passos': [{'faz': t, 'porque': t}]}, E)['passos'][0]
        mudou = p['faz'] != t or p['porque'] != t
        if mudou != deve_mudar:
            falhas += 1
            print('FALHOU:', t, '->', p)
    print('ok' if not falhas else f'{falhas} falha(s)')
    sys.exit(1 if falhas else 0)


if __name__ == '__main__':
    main()
