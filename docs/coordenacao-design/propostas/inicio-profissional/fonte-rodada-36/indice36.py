#!/usr/bin/env python3
"""Rodada 36: põe a proposta "o Continuar acompanha o estudo" no alto da página do artefato, sem tirar nada.
A seção e o programa saem dos da rodada 35. Uso: python3 indice36.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r36' not in s and 'inicio-r35' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 35: <b id="r-iop35">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 36: <b id="r-iop36">nenhuma</b> · Início, rodada 35: <b id="r-iop35">nenhuma</b>')
a = s.index('  <section id="inicio-r35" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r34" style="scroll-margin-top: 150px">')
sec = s[a:b].replace('35', '36')
sec = troca(sec, '<h2>Aba Início: a folha com o camaleão apontando</h2>', '<h2>Aba Início: o Continuar acompanha o que você estava fazendo</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">O cartão mostra sempre a matéria, o conteúdo e a questão em que você parou, e a folha com o camaleão mostra esse mesmo número. Toque nos exemplos, ou estude na tela e volte ao Início, para ver o cartão mudar.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: a folha com o camaleão apontando"', 'title="Aba Início: o Continuar acompanha o estudo"')
sec = troca(sec, '<p>A folha com o camaleão fica assim.</p>', '<p>O cartão acompanha o estudo desse jeito.</p>')
assert sec.count('name="ico36"') == 3 and 'id="op36-quadro" src="inicio-pro36.html"' in sec
s = s[:a] + sec + s[a:]
s = troca(s, '<iframe id="op35-quadro" src="inicio-pro35.html"', '<iframe id="op35-quadro" loading="lazy" src="inicio-pro35.html"')
a = s.index('  // proposta "a folha com o camaleão apontando" do Início (28/12/2026, rodada 35)')
b = s.index('  // proposta "', a + 10)
js = s[a:b].replace('35', '36')
js = troca(js, '// proposta "a folha com o camaleão apontando" do Início (28/12/2026, rodada 36)', '// proposta "o Continuar acompanha o estudo" do Início (28/12/2026, rodada 36)')
assert 'inicio-op2-36' in js and 'rodada: 36' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
