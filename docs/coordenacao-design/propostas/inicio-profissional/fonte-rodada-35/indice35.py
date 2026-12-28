#!/usr/bin/env python3
"""Rodada 35: põe a proposta "a folha com o camaleão apontando" no alto da página do artefato, sem tirar nada.
A seção e o programa saem dos da rodada 34. Uso: python3 indice35.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r35' not in s and 'inicio-r34' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 34: <b id="r-iop34">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 35: <b id="r-iop35">nenhuma</b> · Início, rodada 34: <b id="r-iop34">nenhuma</b>')
a = s.index('  <section id="inicio-r34" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r33" style="scroll-margin-top: 150px">')
sec = s[a:b]
i = sec.index('    <h3 style="margin:22px 0 0">Qual versão fica?</h3>')
j = sec.index('    <div class="comentario"')
op = lambda nome, txt: f'      <div class="op"><div class="op-txt"><span class="frase">{nome}</span><p>{txt}</p><label class="marcar"><input type="radio" name="ico34" value="{nome}"> Escolher</label></div></div>\n'
sec = (sec[:i] + '    <h3 style="margin:22px 0 0">Sua resposta</h3>\n    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px">\n'
       + op('Aprovo', 'A folha com o camaleão fica assim.') + op('Peço mudanças', 'Escreva embaixo o que mudar.') + op('Recuso', 'Escreva embaixo o porquê.')
       + '    </div>\n' + sec[j:])
sec = troca(sec, '<h2>Aba Início: os textos do ingresso no primeiro acesso</h2>', '<h2>Aba Início: a folha com o camaleão apontando</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">A folha da questão fica como está; só a seta vai para a beira direita. O camaleão, em pose nova, sai de trás dela pelo lado esquerdo e aponta para a folha.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: os textos do ingresso no primeiro acesso"', 'title="Aba Início: a folha com o camaleão apontando"')
sec = troca(sec, 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma delas)"', 'placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)"')
sec = sec.replace('34', '35')
assert sec.count('name="ico35"') == 3 and 'id="op35-quadro" src="inicio-pro35.html"' in sec
s = s[:a] + sec + s[a:]
s = troca(s, '<iframe id="op34-quadro" src="inicio-pro34.html"', '<iframe id="op34-quadro" loading="lazy" src="inicio-pro34.html"')
a = s.index('  // proposta "os textos do ingresso no primeiro acesso" do Início (28/12/2026, rodada 34)')
b = s.index('  // proposta "', a + 10)
js = s[a:b]
js = troca(js, "const op34Le = () => ({ comentario: op34Obs.value.trim().slice(0, 4000), texto: op34Marcado('ico34') });", "const op34Le = () => ({ comentario: op34Obs.value.trim().slice(0, 4000), resposta: op34Marcado('ico34') });")
js = troca(js, "document.getElementById('r-iop34').textContent = d.texto || 'nenhuma';", "document.getElementById('r-iop34').textContent = d.resposta || 'nenhuma';")
js = troca(js, "const op34Falta = (d) => d.texto === 'Nenhuma delas' && !d.comentario;", "const op34Falta = (d) => (d.resposta === 'Peço mudanças' || d.resposta === 'Recuso') && !d.comentario;")
js = troca(js, "const OP34_CONT = { 'Selecione seu vestibular': 'a', 'Selecione sua prova': 'b', 'Defina sua prova-alvo': 'c' };", "const OP34_CONT = {};")
js = troca(js, "r.checked = r.value === String(d.texto || '');", "r.checked = r.value === String(d.resposta || '');")
js = troca(js, '// proposta "os textos do ingresso no primeiro acesso" do Início (28/12/2026, rodada 34)', '// proposta "a folha com o camaleão apontando" do Início (28/12/2026, rodada 34)')
js = js.replace('34', '35')
assert 'inicio-op2-35' in js and 'rodada: 35' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
