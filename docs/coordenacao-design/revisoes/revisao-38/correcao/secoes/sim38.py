#!/usr/bin/env python3
"""Rodada 38, artefato "Alterações simulado aron": põe no alto da página a proposta das correções da revisão
(antes: a tela da rodada 30; depois: a mesma tela corrigida), sem tirar nada. A seção e o programa saem dos da
rodada 30, já com a rotina comum de gravar a resposta. Uso: python3 sim38.py <index.html>"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'aj-r38' not in s and 'aj-r30' in s and 'window.__r38' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:90])
    return t.replace(velho, novo)


# 1. estilo: as regras da seção da rodada 30 valem também para a nova
a = s.index('  /* rodada 30 (27/12/2026) */')
b = s.index('\n', s.rindex('  #aj-r30 ', a, s.index('</style>', a))) + 1
css = s[a:b]
assert css.count('#aj-r30') >= 15
s = s[:b] + css.replace('rodada 30 (27/12/2026)', 'rodada 38 (29/12/2026): correções da revisão, mesma moldura da rodada 30').replace('#aj-r30', '#aj-r38') + s[b:]

# 2. resumo do topo
s = troca(s, '<div class="barra"><div>Títulos e ingresso: <b id="r-r30">sem resposta</b>',
          '<div class="barra"><div>Correções: <b id="r-r38">sem resposta</b> · Títulos e ingresso: <b id="r-r30">sem resposta</b>')

# 3. seção
a = s.index('  <section id="aj-r30">')
b = s.index('  <section id="aj-r25">')
sec = s[a:b]
sec = troca(sec, 'src="simulados-mapa-r25.html?inteira=1"', 'src="simulados-mapa-ANTES.html?inteira=1"')
sec = sec.replace('r30', 'r38').replace('simulados-mapa-ANTES.html', 'simulados-mapa-r30.html')
sec = troca(sec, '<h2>Simulados: títulos sem o risco verde repetido e ingresso aberto sem borda</h2>', '<h2>Simulados: correções da revisão, sem mudança de visual</h2>')
x = sec.index('<p class="sub">'); y = sec.index('</p>', x)
sec = sec[:x] + '<p class="sub">A busca acha a PUC-SP e aceita o ano (por exemplo, “enem 2024”), o ingresso abre com a animação que já estava desenhada e os botões respondem ao toque. Parada, a tela é a mesma de antes.' + sec[y:]
sec = troca(sec, '<button type="button" data-m="titulos" aria-pressed="false">Títulos</button><button type="button" data-m="ingressos" aria-pressed="false">Ingresso aberto</button>',
            '<button type="button" data-m="busca" aria-pressed="false">Busca</button><button type="button" data-m="ingressos" aria-pressed="false">Ingressos</button>')
sec = troca(sec, '<h3><b>Antes</b> · como está na proposta anterior (dá para usar)</h3>', '<h3><b>Antes</b> · como está na proposta anterior (dá para usar)</h3>')
sec = troca(sec, 'title="Aba Simulados antes desta rodada"', 'title="Aba Simulados antes das correções"')
sec = troca(sec, '<h3><b>Depois</b> · títulos e ingresso novos (dá para usar)</h3>', '<h3><b>Depois</b> · com as correções (dá para usar)</h3>')
sec = troca(sec, 'title="Aba Simulados com os títulos e o ingresso novos"', 'title="Aba Simulados com as correções da revisão"')
sec = troca(sec, 'aria-label="Comentário sobre os títulos e o ingresso aberto na aba Simulados"', 'aria-label="Comentário sobre as correções da revisão na aba Simulados"')
assert sec.count('name="r38"') == 3 and 'id="r38-quadro" src="simulados-mapa-r38.html?inteira=1"' in sec and 'id="r38-quadro-a" src="simulados-mapa-r30.html?inteira=1"' in sec and 'r30-' not in sec
s = s[:a] + sec + '\n' + s[a:]
# a tela da proposta anterior deixa de carregar ao abrir a página (a nova é a primeira)
s = troca(s, '<iframe id="r30-quadro" src="simulados-mapa-r30.html?inteira=1" title="Aba Simulados com os títulos e o ingresso novos" scrolling="no">',
          '<iframe id="r30-quadro" src="simulados-mapa-r30.html?inteira=1" title="Aba Simulados com os títulos e o ingresso novos" scrolling="no" loading="lazy">')

# 4. programa
a = s.index("  (() => {\n    const lado = document.getElementById('r30-lado')")
b = s.index('  })();\n', a) + len('  })();\n')
js = s[a:b]
assert js.count("'r30-") + js.count('#r30-') >= 10 and "ctl.repoe(30," in js
js = js.replace('r30', 'r38')
js = troca(js, "'aprendice-aaron-simulados-ajustes-30'", "'aprendice-aaron-simulados-ajustes-38'")
js = troca(js, "'respostas/simulados-ajustes-30'", "'respostas/simulados-ajustes-38'")
js = troca(js, 'rodada: 30,', 'rodada: 38,')
js = troca(js, 'ctl.repoe(30,', 'ctl.repoe(38,')
js = troca(js, "rola(m === 'titulos' ? '.l2' : '#b4')", "rola(m === 'busca' ? '#q' : '#b4')")
assert '30' not in js.replace('300', '').replace('1300', ''), [js[i - 30:i + 30] for i in range(len(js)) if js.startswith('30', i)][:5]
s = s[:b] + js + s[b:]
# 5. correção A19 (achada na conferência): o aviso "Desfazer" do "Tirar da página" aparecia vazio, como uma mancha escura
# no pé da tela, porque o display: flex vencia o atributo hidden. Escondido de verdade enquanto está vazio.
s = troca(s, "      .tira-aviso span { overflow: hidden;", "      .tira-aviso[hidden] { display: none; }\n      .tira-aviso span { overflow: hidden;")
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', s.count('<section id="'))
