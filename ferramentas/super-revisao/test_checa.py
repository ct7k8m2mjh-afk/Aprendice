"""Testes do checa.py (python3 -m pytest ferramentas/super-revisao/test_checa.py, ou python3 test_checa.py)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import checa as C  # noqa: E402

Q = {'gab': 'B', 'alts': {'A': '1', 'B': '2'}, 'enun': ''}


def res(**k):
    r = {'resposta': 'Alternativa B — 2.', 'armadilha': 'x', 'erradas': {'A': 'A sai de 1.'},
         'passos': [{'faz': 'Divida', 'conta': '4/2 = 2', 'porque': 'p'}]}
    r.update(k)
    return r


def tipos(r, q=Q):
    return [a['tipo'] for a in C.checa(q, r)[0]]


def test_divisao_na_conta():
    r = res(passos=[{'faz': 'Divida', 'conta': '288 ÷ 12 = 24', 'porque': 'p'}])
    av = C.checa(Q, r)[0]
    assert any(a['tipo'] == 'divisao' and a['campo'] == 'passos.0.conta' for a in av)


def test_divisao_em_erradas_e_porque():
    r = res(erradas={'A': 'A sai de 10 ÷ 10.'}, passos=[{'faz': 'f', 'conta': '4/2 = 2', 'porque': 's³ ÷ s deixa s²'}])
    campos = {a['campo'] for a in C.checa(Q, r)[0] if a['tipo'] == 'divisao'}
    assert campos == {'erradas.A', 'passos.0.porque'}


def test_divisao_no_quadro():
    r = res(quadro=[{'linha': 'm = 10 ÷ 2', 'nota': 'massa ÷ densidade'}])
    campos = {a['campo'] for a in C.checa(Q, r)[0] if a['tipo'] == 'divisao'}
    assert campos == {'quadro.0.linha', 'quadro.0.nota'}


def test_fracao_empilhada_nao_avisa():
    assert 'divisao' not in tipos(res())


def test_citacao_da_prova_nao_avisa():
    q = dict(Q, enun='Calcule 6 ÷ 3 e marque.')
    r = res(passos=[{'faz': 'Leia', 'conta': 'o enunciado pede 6 ÷ 3', 'porque': 'p'}])
    assert 'divisao' not in tipos(r, q)


def test_sem_motivo():
    for ruim in ('Inclui a II, falsa, e deixa de fora a III.', 'A II e a V são falsas.', 'Só a III é verdadeira.', 'Deixa de fora a I e a III, que também estão corretas.',
                 'Inclui a 2, a 3 e a 4, todas falsas, e deixa de fora a 1.'):
        assert 'sem-motivo' in tipos(res(erradas={'A': ruim})), ruim
    for bom in ('Inclui a II, mas a glicólise ocorre no citosol.', '1 sai de esquecer o 2.', 'Inclui a I, falsa: são 64 códons, não 16.'):
        assert 'sem-motivo' not in tipos(res(erradas={'A': bom})), bom


def test_resposta_falsa():
    q = dict(Q, enun='Sobre as vitaminas, assinale a INCORRETA.\nA) A vitamina C evita o escorbuto.\nB) A vitamina K está associada ao raquitismo.')
    copia = 'Alternativa B — A vitamina K está associada ao raquitismo.'
    assert 'resp-falsa' in tipos(res(resposta=copia), q)
    assert 'resp-falsa' not in tipos(res(resposta='Alternativa B — é a incorreta: o raquitismo vem da falta de vitamina D.'), q)
    assert 'resp-falsa' not in tipos(res(resposta=copia), dict(q, enun=q['enun'].replace('INCORRETA', 'correta')))


def test_passo_raso():
    veredito = [{'faz': 'Teste A', 'conta': 'x', 'porque': 'Errada.'}, {'faz': 'Teste B', 'conta': 'x', 'porque': 'Correta.'},
                {'faz': 'Conclua', 'conta': 'B', 'porque': 'A B é a única que combina com o texto do enunciado e com o gráfico dado.'}]
    assert 'passo-raso' in tipos(res(passos=veredito))
    bom = [dict(p, porque='O oxigênio é o aceptor final de elétrons, e isso acontece nas cristas.') for p in veredito]
    assert 'passo-raso' not in tipos(res(passos=bom))


def test_dica_letra():
    q = dict(Q, gab='B')
    for ruim in ('Na B, complete o quadrado.', 'Comece pela B e veja o expoente.', 'Compare as duas quase iguais, B e C.', 'Depois confira a alternativa B.', 'Leia de novo os pares de B.'):
        assert 'dica-letra' in tipos(res(pista=ruim), q), ruim
    for bom in ('Complete o quadrado e olhe o vértice.', 'Na C, conte os lados.', 'Calcule f(x) = Ax + B antes.', 'Pense em quem bebe e em que hora.'):
        assert 'dica-letra' not in tipos(res(pista=bom), q), bom


def test_dica_suspeita():
    """A dica não põe item nem palavra sob suspeita: o aluno acertaria sem saber a matéria (varredura de 31/12/2026)."""
    q = {'gab': 'C', 'alts': {'A': 'I', 'B': 'II', 'C': 'III'}}
    for ruim in ('Desconfie de "não são reconhecidas" e "imutável".', 'Desconfie das afirmativas II e III.', 'Leia I e V procurando o erro.',
                 'Comece pela IV: a corrente do Golfo é mesmo fria?', 'Atenção às palavras "não" (IV) e "apenas" (V).'):
        assert 'dica-suspeita' in tipos(res(pista=ruim), q), ruim
    for bom in ('Em cada afirmativa, compare a data do fato com a data do texto.', 'O narrador começa a desconfiar em que frase?',
                'Lembre o que cada pensador diz sobre a origem da desigualdade.',
                'Para cada alternativa, pergunte: esse mecanismo é mesmo do autor que ela cita?'):
        assert 'dica-suspeita' not in tipos(res(pista=bom), q), bom


def test_fim_vazio():
    for ruim in ({'faz': 'Conclua', 'conta': 'alternativa D', 'porque': 'É a correta.'}, {'faz': 'Conclua', 'conta': '→ B', 'porque': 'A alternativa B é a correta.'},
                 {'faz': 'Conclua', 'conta': '', 'porque': 'É a alternativa C.'}):
        assert 'fim-vazio' in tipos(res(passos=[ruim])), ruim
    for bom in ({'faz': 'Conclua', 'conta': '2/4 = 50%: alternativa C', 'porque': 'É a metade.'}, {'faz': 'Conclua', 'conta': 'alternativa B', 'porque': 'Só o rato tem as duas marcas.'}):
        assert 'fim-vazio' not in tipos(res(passos=[bom])), bom


def test_marca_crua():
    assert 'marca-crua' in tipos(res(armadilha='O gênero ~~Aedes~~ transmite a dengue.'))
    assert 'marca-crua' in tipos(res(armadilha='"é **INCORRETO** afirmar"'))
    assert 'marca-crua' not in tipos(res(armadilha='O verbo cabe na lacuna: ____.'))


def test_campo_oculto():
    assert 'campo-oculto' in tipos(res(armadilha='A E é discutível (veja o alerta).'))
    assert 'campo-oculto' not in tipos(res(armadilha='Confira a pista do limoneno.'))


def test_valor_com_espaco_e_indice():
    q = dict(Q, alts={'A': '5000', 'B': '2'})
    assert 'alt-valor' not in tipos(res(erradas={'A': 'Dobra o valor: 2 500 × 2 = 5 000.'}), q)
    q = dict(Q, alts={'A': 'C3H4O3', 'B': '2'})
    assert 'alt-valor' not in tipos(res(erradas={'A': 'C₃H₄O₃ é a fórmula do ácido pirúvico.'}), q)


if __name__ == '__main__':
    for n, f in list(globals().items()):
        if n.startswith('test_'):
            f()
            print('ok', n)
