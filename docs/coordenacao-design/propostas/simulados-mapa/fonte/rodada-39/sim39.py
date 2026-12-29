#!/usr/bin/env python3
"""Rodada 39, artefato "Alterações simulado aron": põe no alto da página a proposta da primeira vez do aluno na aba Simulados
(antes: a tela da rodada 38; depois: a da rodada 39, com as duas opções do painel), sem tirar nada. A seção e o programa saem
dos da rodada 38. Uso: python3 sim39.py <index.html>"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'aj-r39' not in s and 'aj-r38' in s and 'window.__r38' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:90])
    return t.replace(velho, novo)


# 1. estilo: as regras da seção da rodada 38 valem também para a nova; aqui são 4 respostas (uma por opção do painel)
a = s.index('  /* rodada 38 (29/12/2026)')
b = s.index('\n', s.rindex('  #aj-r38 ', a, s.index('</style>', a))) + 1
css = s[a:b]
assert css.count('#aj-r38') >= 15
css = css.replace('rodada 38 (29/12/2026): correções da revisão, mesma moldura da rodada 30', 'rodada 39 (29/12/2026): primeira vez do aluno, mesma moldura').replace('#aj-r38', '#aj-r39')
css += '  #aj-r39 .textos { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n'
s = s[:b] + css + s[b:]

# 2. resumo do topo
s = troca(s, '<div class="barra"><div>Correções: <b id="r-r38">sem resposta</b>', '<div class="barra"><div>Aluno novo: <b id="r-r39">sem resposta</b> · Correções: <b id="r-r38">sem resposta</b>')

# 3. seção
a = s.index('  <section id="aj-r38">')
b = s.index('  <section id="aj-r30">')
sec = s[a:b]
sec = troca(sec, 'src="simulados-mapa-r30.html?inteira=1"', 'src="simulados-mapa-ANTES.html?inteira=1&amp;aluno=novo"')
sec = troca(sec, 'src="simulados-mapa-r38.html?inteira=1"', 'src="simulados-mapa-DEPOIS.html?inteira=1&amp;aluno=novo"')
sec = sec.replace('r38', 'r39').replace('simulados-mapa-ANTES.html', 'simulados-mapa-r38.html').replace('simulados-mapa-DEPOIS.html', 'simulados-mapa-r39.html')
sec = troca(sec, '<h2>Simulados: correções da revisão, sem mudança de visual</h2>', '<h2>Simulados: a primeira vez do aluno</h2>')
x = sec.index('<p class="sub">'); y = sec.index('</p>', x)
sec = sec[:x] + '<p class="sub">O aluno novo não vê mais “Suas provas”, o espaço vazio embaixo da busca ganha um painel (opção A ou B) e o “Meus resultados” vazio vira um ingresso em branco. Para quem já fez simulados, só o painel é novo.' + sec[y:]
sec = troca(sec, '<button type="button" data-m="busca" aria-pressed="false">Busca</button><button type="button" data-m="ingressos" aria-pressed="false">Ingressos</button>',
            '<button type="button" data-m="mapa" aria-pressed="false">Mapa</button><button type="button" data-m="resultados" aria-pressed="false">Meus resultados</button>')
sec = troca(sec, '<button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div></span>',
            '<button type="button" data-a="novo" aria-pressed="true">Aluno novo</button><button type="button" data-a="ativo" aria-pressed="false">Já fez simulados</button></div></span>\n'
            '      <span class="par"><span class="rot" id="r39-baixo-r">Embaixo da busca</span>\n'
            '      <div class="seg" role="group" aria-labelledby="r39-baixo-r" id="r39-baixo"><button type="button" data-b="a" aria-pressed="true">A · Estados</button><button type="button" data-b="b" aria-pressed="false">B · Ingresso</button></div></span>')
sec = troca(sec, 'title="Aba Simulados antes das correções"', 'title="Aba Simulados antes desta rodada"')
sec = troca(sec, '<h3><b>Depois</b> · com as correções (dá para usar)</h3>', '<h3><b>Depois</b> · com as três mudanças (dá para usar)</h3>')
sec = troca(sec, 'title="Aba Simulados com as correções da revisão"', 'title="Aba Simulados com as mudanças da primeira vez do aluno"')
sec = troca(sec, 'aria-label="Comentário sobre as correções da revisão na aba Simulados"', 'aria-label="Comentário sobre a primeira vez do aluno na aba Simulados"')
sec = troca(sec, '<div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="r39" value="Aprovo"> Escolher</label></div></div>',
            '<div class="op"><div class="op-txt"><span class="frase">Aprovo com a opção A</span><p>Painel com os estados por região.</p><label class="marcar"><input type="radio" name="r39" value="Aprovo com a opção A"> Escolher</label></div></div>\n'
            '      <div class="op"><div class="op-txt"><span class="frase">Aprovo com a opção B</span><p>Painel com o ingresso da prova sugerida.</p><label class="marcar"><input type="radio" name="r39" value="Aprovo com a opção B"> Escolher</label></div></div>')
assert sec.count('name="r39"') == 4 and 'id="r39-quadro" src="simulados-mapa-r39.html?inteira=1&amp;aluno=novo"' in sec and 'id="r39-quadro-a" src="simulados-mapa-r38.html?inteira=1&amp;aluno=novo"' in sec and 'r38-' not in sec
s = s[:a] + sec + '\n' + s[a:]
# a tela da proposta anterior deixa de carregar ao abrir a página (a nova é a primeira)
s = troca(s, '<iframe id="r38-quadro" src="simulados-mapa-r38.html?inteira=1" title="Aba Simulados com as correções da revisão" scrolling="no">',
          '<iframe id="r38-quadro" src="simulados-mapa-r38.html?inteira=1" title="Aba Simulados com as correções da revisão" scrolling="no" loading="lazy">')

# 4. programa
a = s.index("  (() => {\n    const lado = document.getElementById('r38-lado')")
b = s.index('  })();\n', a) + len('  })();\n')
js = s[a:b]
assert js.count("'r38-") + js.count('#r38-') >= 10 and "ctl.repoe(38," in js
js = js.replace('window.__r38', 'window.__COMUM').replace('r38', 'r39').replace('window.__COMUM', 'window.__r38')
js = troca(js, "'aprendice-aaron-simulados-ajustes-38'", "'aprendice-aaron-simulados-ajustes-39'")
js = troca(js, "'respostas/simulados-ajustes-38'", "'respostas/simulados-ajustes-39'")
js = troca(js, 'rodada: 38,', 'rodada: 39,')
js = troca(js, 'ctl.repoe(38,', 'ctl.repoe(39,')
js = troca(js, "let larg = 1440, vista = 'depois', aluno = 'ativo', cartoes = '1';", "let larg = 1440, vista = 'depois', aluno = 'novo', cartoes = '1', baixo = 'a';")
# cada tela entra no aluno e na opção escolhidos, qualquer que seja a hora em que carrega
js = troca(js, "      if (aluno !== 'ativo') { try { quadro.contentWindow.__mapa21.aluno(aluno); } catch (e) { /* fica o aluno padrão */ } }",
           "      try { quadro.contentWindow.__mapa21.aluno(aluno); } catch (e) { /* fica o aluno padrão */ }\n      try { quadro.contentWindow.__mapa21.baixo(baixo); } catch (e) { /* a tela de antes não tem o painel */ }")
js = troca(js, "    // visual dos cartões: vale nas duas telas\n",
           "    // opção do painel embaixo da busca: só a tela nova tem\n"
           "    document.querySelectorAll('#r39-baixo button').forEach((b) => b.addEventListener('click', () => { baixo = b.dataset.b; marca('r39-baixo', 'b', baixo);\n"
           "      try { novo.contentWindow.__mapa21.brasil(); novo.contentWindow.__mapa21.baixo(baixo); } catch (e) { /* recebe ao carregar */ } }));\n"
           "    // visual dos cartões: vale nas duas telas\n")
js = troca(js, "      poeAluno('ativo');\n", "      poeAluno('novo');\n")
js = troca(js, "rola(m === 'busca' ? '#q' : '#b4')", "rola(m === 'mapa' ? '#palco' : '#b4')")
js = troca(js, "// r39 A1-A5, A7:", "// r38 A1-A5, A7:")
js = troca(js, "// r39 A4:", "// r38 A4:")
assert '38' not in js.replace('__r38', '').replace('r38 A1', '').replace('r38 A4', ''), [js[i - 30:i + 30] for i in range(len(js)) if js.startswith('38', i)][:6]
s = s[:b] + js + s[b:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', s.count('<section id="'))
