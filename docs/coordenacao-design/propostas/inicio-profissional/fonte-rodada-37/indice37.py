#!/usr/bin/env python3
"""Rodada 37: põe a proposta "as matérias do plano de estudos soltas na tela" no alto da página do artefato, sem tirar
nada. A seção e o programa saem dos da rodada 36. Uso: python3 indice37.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r37' not in s and 'inicio-r36' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 36: <b id="r-iop36">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 37: <b id="r-iop37">nenhuma</b> · Início, rodada 36: <b id="r-iop36">nenhuma</b>')
a = s.index('  <section id="inicio-r36" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r35" style="scroll-margin-top: 150px">')
sec = s[a:b].replace('36', '37')
sec = troca(sec, '<h2>Aba Início: o Continuar acompanha o que você estava fazendo</h2>', '<h2>Aba Início: as matérias do plano de estudos soltas na tela</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">Sai a caixa branca do fundo: o título fica numa caixinha flutuante, como a do plano montado, e as matérias ganham um degradê suave. Passe o mouse ou toque numa matéria para ver o movimento.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: o Continuar acompanha o estudo"', 'title="Aba Início: as matérias do plano de estudos soltas na tela"')
sec = troca(sec, '<p>O cartão acompanha o estudo desse jeito.</p>', '<p>As matérias soltas na tela ficam assim.</p>')
assert sec.count('name="ico37"') == 3 and 'id="op37-quadro" src="inicio-pro37.html"' in sec
s = s[:a] + sec + s[a:]
s = troca(s, '<iframe id="op36-quadro" src="inicio-pro36.html"', '<iframe id="op36-quadro" loading="lazy" src="inicio-pro36.html"')
a = s.index('  // proposta "o Continuar acompanha o estudo" do Início (28/12/2026, rodada 36)')
b = s.index('  // proposta "', a + 10)
js = s[a:b].replace('36', '37')
js = troca(js, '// proposta "o Continuar acompanha o estudo" do Início (28/12/2026, rodada 37)', '// proposta "as matérias do plano de estudos soltas na tela" do Início (29/12/2026, rodada 37)')
assert 'inicio-op2-37' in js and 'rodada: 37' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
