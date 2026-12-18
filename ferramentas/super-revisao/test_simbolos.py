"""Os símbolos que escondem a letra das alternativas no material do aluno leigo não podem ser letras gregas: em Física
α, β e γ são partículas e ângulos (pedido da coordenação, 03/12, depois de F01.6). Vale para sr.py, leigo.py e sr3.py.
   python3 ferramentas/super-revisao/test_simbolos.py"""
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
sys.path.insert(0, os.path.join(AQUI, '..', 'resolucoes'))
import sr  # noqa: E402
import leigo  # noqa: E402
import sr3  # noqa: E402

GREGAS = set('αβγδεζηθλμνπρστφχψωΔΩ')


def sem_grega(simbolos):
    return all(not (set(s) & GREGAS) for s in simbolos)


def test_sr_mapa():
    al = {'questoes': [{'id': 'Pteste', 'letras': ['A', 'B', 'C', 'D', 'E']}]}
    m = sr.mapa_simbolos('fis-X-1', 'Pteste', al)
    assert sem_grega(m.values()), m
    assert len(set(m.values())) == 5  # cada letra um símbolo diferente
    # a mesma semente dá o mesmo mapa (leigo e leigo-confere precisam concordar)
    assert m == sr.mapa_simbolos('fis-X-1', 'Pteste', al)


def test_leigo_e_sr3():
    assert sem_grega(leigo.SIMB), leigo.SIMB
    sr3.apelidos('Pteste')
    assert sem_grega(sr3._APELIDO.values()), sr3._APELIDO


if __name__ == '__main__':
    test_sr_mapa()
    test_leigo_e_sr3()
    print('ok')
