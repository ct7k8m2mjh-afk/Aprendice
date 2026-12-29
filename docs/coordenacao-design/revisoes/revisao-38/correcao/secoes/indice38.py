#!/usr/bin/env python3
"""Rodada 38: põe a proposta "correções da revisão, sem mudança de visual" no alto da página do artefato do Início, sem
tirar nada. A seção e o programa saem dos da rodada 37, já com a rotina comum de gravar a resposta.
Uso: python3 indice38.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r38' not in s and 'inicio-r37' in s and 'window.__r38' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 37: <b id="r-iop37">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 38: <b id="r-iop38">nenhuma</b> · Início, rodada 37: <b id="r-iop37">nenhuma</b>')
a = s.index('  <section id="inicio-r37" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r36" style="scroll-margin-top: 150px">')
sec = s[a:b].replace('37', '38')
sec = troca(sec, '<h2>Aba Início: as matérias do plano de estudos soltas na tela</h2>', '<h2>Aba Início: correções da revisão, sem mudança de visual</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">O “x” de cada tarefa do plano aparece inteiro, o toque duplo não escolhe tema sozinho, a data vale só para a prova informada e a busca do topo acha provas e abas. Parada, a tela é a mesma de antes.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: as matérias do plano de estudos soltas na tela"', 'title="Aba Início: correções da revisão, sem mudança de visual"')
sec = troca(sec, '<p>As matérias soltas na tela ficam assim.</p>', '<p>As correções ficam assim.</p>')
assert sec.count('name="ico38"') == 3 and 'id="op38-quadro" data-r38-src="inicio-pro38.html"' in sec
s = s[:a] + sec + s[a:]
a = s.index('  // proposta "as matérias do plano de estudos soltas na tela" do Início (29/12/2026, rodada 37)')
b = s.index('  // proposta "', a + 10)
js = s[a:b].replace('37', '38')
js = troca(js, '// proposta "as matérias do plano de estudos soltas na tela" do Início (29/12/2026, rodada 38)', '// proposta "correções da revisão, sem mudança de visual" do Início (29/12/2026, rodada 38)')
assert 'inicio-op2-38' in js and 'rodada: 38' in js and 'op38Ctl.repoe(38,' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
