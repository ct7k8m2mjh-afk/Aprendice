#!/usr/bin/env python3
"""Rodada 40, artefato "Alterações simulado aron": põe no alto da página a proposta com os três pedidos que o Aaron escreveu nas
respostas das rodadas 24, 25 e 30 (antes: a tela da rodada 39, opção A; depois: a da rodada 40), sem tirar nada. A seção e o
programa saem dos da rodada 39. Uso: python3 sim40.py <index.html>"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'aj-r40' not in s and 'aj-r39' in s and 'window.__r38' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:90])
    return t.replace(velho, novo)


# 1. estilo: as regras da seção da rodada 39 valem também para a nova; aqui voltam a ser 3 respostas
a = s.index('  /* rodada 39 (29/12/2026)')
b = s.index('\n', s.rindex('  #aj-r39 ', a, s.index('</style>', a))) + 1
css = s[a:b]
assert css.count('#aj-r39') >= 15
css = css.replace('rodada 39 (29/12/2026): primeira vez do aluno, mesma moldura', 'rodada 40 (30/12/2026): cartões, acertos em número e título, mesma moldura').replace('#aj-r39', '#aj-r40')
css = troca(css, '  #aj-r40 .textos { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n', '')
s = s[:b] + css + s[b:]

# 2. resumo do topo
s = troca(s, '<div class="barra"><div>Aluno novo: <b id="r-r39">sem resposta</b>', '<div class="barra"><div>Acertos, cartão e título: <b id="r-r40">sem resposta</b> · Aluno novo: <b id="r-r39">sem resposta</b>')

# 3. seção
a = s.index('  <section id="aj-r39">')
b = s.index('  <section id="aj-r38">')
sec = s[a:b]
sec = troca(sec, 'src="simulados-mapa-r38.html?inteira=1&amp;aluno=novo"', 'src="simulados-mapa-ANTES.html?inteira=1&amp;aluno=ativo&amp;baixo=a"')
sec = troca(sec, 'src="simulados-mapa-r39.html?inteira=1&amp;aluno=novo"', 'src="simulados-mapa-DEPOIS.html?inteira=1&amp;aluno=ativo"')
sec = sec.replace('r39', 'r40').replace('simulados-mapa-ANTES.html', 'simulados-mapa-r39.html').replace('simulados-mapa-DEPOIS.html', 'simulados-mapa-r40.html')
sec = troca(sec, '<h2>Simulados: a primeira vez do aluno</h2>', '<h2>Simulados: acertos em número, cartão claro e título novo</h2>')
x = sec.index('<p class="sub">'); y = sec.index('</p>', x)
sec = sec[:x] + '<p class="sub">Os resultados passam a aparecer em número de questões (65/80), o “Simulado por conteúdo” fica claro, com o cartão ao lado em degradê, e o título “Seus simulados” muda. Em “Título” há três frases para você escolher.' + sec[y:]
sec = troca(sec, '<button type="button" data-m="mapa" aria-pressed="false">Mapa</button><button type="button" data-m="resultados" aria-pressed="false">Meus resultados</button>',
            '<button type="button" data-m="cartoes" aria-pressed="false">Cartões de baixo</button><button type="button" data-m="resultados" aria-pressed="false">Meus resultados</button>')
sec = troca(sec, '<button type="button" data-a="novo" aria-pressed="true">Aluno novo</button><button type="button" data-a="ativo" aria-pressed="false">Já fez simulados</button>',
            '<button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button>')
sec = troca(sec, '<span class="par"><span class="rot" id="r40-baixo-r">Embaixo da busca</span>\n'
            '      <div class="seg" role="group" aria-labelledby="r40-baixo-r" id="r40-baixo"><button type="button" data-b="a" aria-pressed="true">A · Estados</button><button type="button" data-b="b" aria-pressed="false">B · Ingresso</button></div></span>',
            '<span class="par"><span class="rot" id="r40-titulo-r">Título</span>\n'
            '      <div class="seg" role="group" aria-labelledby="r40-titulo-r" id="r40-titulo"><button type="button" data-t="a" aria-pressed="true">Acompanhe seus simulados</button><button type="button" data-t="b" aria-pressed="false">Histórico de simulados</button><button type="button" data-t="c" aria-pressed="false">Retome ou reveja</button></div></span>')
sec = troca(sec, '<h3><b>Antes</b> · como está na proposta anterior (dá para usar)</h3>', '<h3><b>Antes</b> · como você aprovou na rodada 39 (dá para usar)</h3>')
sec = troca(sec, '<h3><b>Depois</b> · com as três mudanças (dá para usar)</h3>', '<h3><b>Depois</b> · com os seus três pedidos (dá para usar)</h3>')
sec = troca(sec, 'title="Aba Simulados com as mudanças da primeira vez do aluno"', 'title="Aba Simulados com os acertos em número, o cartão claro e o título novo"')
sec = troca(sec, 'aria-label="Comentário sobre a primeira vez do aluno na aba Simulados"', 'aria-label="Comentário sobre os acertos em número, o cartão claro e o título novo"')
sec = troca(sec, '<div class="op"><div class="op-txt"><span class="frase">Aprovo com a opção A</span><p>Painel com os estados por região.</p><label class="marcar"><input type="radio" name="r40" value="Aprovo com a opção A"> Escolher</label></div></div>\n'
            '      <div class="op"><div class="op-txt"><span class="frase">Aprovo com a opção B</span><p>Painel com o ingresso da prova sugerida.</p><label class="marcar"><input type="radio" name="r40" value="Aprovo com a opção B"> Escolher</label></div></div>',
            '<div class="op"><div class="op-txt"><span class="frase">Aprovo</span><p>Com o título que estiver escolhido em “Título”.</p><label class="marcar"><input type="radio" name="r40" value="Aprovo"> Escolher</label></div></div>')
assert sec.count('name="r40"') == 3 and 'id="r40-quadro" src="simulados-mapa-r40.html?inteira=1&amp;aluno=ativo"' in sec and 'id="r40-quadro-a" src="simulados-mapa-r39.html?inteira=1&amp;aluno=ativo&amp;baixo=a"' in sec
s = s[:a] + sec + '\n' + s[a:]
# a tela da proposta anterior deixa de carregar ao abrir a página (a nova é a primeira)
# (o navegador carrega sozinho os quadros "lazy" até uns 5000 px abaixo da tela, e são telas pesadas: as telas "depois" das outras
#  propostas só recebem o endereço quando a página chega perto delas; as telas "antes" ficam como estão, só carregam ao aparecer)
s = troca(s, '<iframe id="r39-quadro" src="simulados-mapa-r39.html?inteira=1&amp;aluno=novo" title="Aba Simulados com as mudanças da primeira vez do aluno" scrolling="no">',
          '<iframe id="r39-quadro" src="simulados-mapa-r39.html?inteira=1&amp;aluno=novo" title="Aba Simulados com as mudanças da primeira vez do aluno" scrolling="no" loading="lazy">')
import re
def adia(m):
    t = m.group(0)
    if re.search(r'id="[^"]*-quadro-a"', t) or 'id="r40-quadro"' in t or ' loading="lazy"' not in t: return t
    return t.replace(' src="', ' data-src40="').replace(' loading="lazy"', '')
antes_n = s.count(' loading="lazy"')
s = re.sub(r'<iframe [^>]*>', adia, s)
assert s.count('data-src40="') >= 8 and 'id="r40-quadro" src="simulados-mapa-r40.html' in s, s.count('data-src40="')

# 4. programa
a = s.index("  (() => {\n    const lado = document.getElementById('r39-lado')")
b = s.index('  })();\n', a) + len('  })();\n')
js = s[a:b]
assert js.count("'r39-") + js.count('#r39-') >= 10 and "ctl.repoe(39," in js
js = js.replace('r39', 'r40')
js = troca(js, "'aprendice-aaron-simulados-ajustes-39'", "'aprendice-aaron-simulados-ajustes-40'")
js = troca(js, "'respostas/simulados-ajustes-39'", "'respostas/simulados-ajustes-40'")
js = troca(js, 'rodada: 39,', 'rodada: 40,')
js = troca(js, 'ctl.repoe(39,', 'ctl.repoe(40,')
js = troca(js, "let larg = 1440, vista = 'depois', aluno = 'novo', cartoes = '1', baixo = 'a';",
           "let larg = 1440, vista = 'depois', aluno = 'ativo', titulo = 'a';\n    const TITULOS = { a: 'Acompanhe seus simulados', b: 'Histórico de simulados', c: 'Retome ou reveja' };")
# cada tela entra no aluno escolhido; o título vale só na tela nova; o visual dos cartões é o de cada tela (não se troca aqui)
js = troca(js, "      try { quadro.contentWindow.__mapa21.baixo(baixo); } catch (e) { /* a tela de antes não tem o painel */ }\n"
           "      try { quadro.contentWindow.__mapa21.cartoes(cartoes); } catch (e) { /* fica a opção 1 */ } try { new ResizeObserver(mede)",
           "      try { quadro.contentWindow.__mapa21.titulo(titulo); } catch (e) { /* a tela de antes não troca de título */ }\n"
           "      try { new ResizeObserver(mede)")
a2 = js.index("    // opção do painel embaixo da busca: só a tela nova tem\n"); b2 = js.index("    // \"Mostrar\": leva as duas telas")
js = js[:a2] + ("    // frase do título: só a tela nova tem; a escolhida vai junto com a resposta\n"
                "    const poeTitulo = (t, gravar) => { if (!TITULOS[t]) return; titulo = t; marca('r40-titulo', 't', t); try { novo.contentWindow.__mapa21.titulo(t); } catch (e) { /* recebe ao carregar */ } if (gravar && rs.some((x) => x.checked)) grava(); };\n"
                "    document.querySelectorAll('#r40-titulo button').forEach((b) => b.addEventListener('click', () => poeTitulo(b.dataset.t, true)));\n") + js[b2:]
js = troca(js, "      poeAluno('novo');\n", "")
js = troca(js, "rola(m === 'mapa' ? '#palco' : '#b4')", "rola(m === 'cartoes' ? '#b2' : '#b4')")
js = troca(js, "const le = () => ({ resposta: (rs.find((x) => x.checked) || {}).value || '', comentario: ob.value.trim().slice(0, 4000) });",
           "const le = () => ({ resposta: (rs.find((x) => x.checked) || {}).value || '', comentario: ob.value.trim().slice(0, 4000), titulo: TITULOS[titulo] });")
js = troca(js, "document.getElementById('r-r40').textContent = d.resposta ? d.resposta : 'sem resposta';",
           "document.getElementById('r-r40').textContent = d.resposta ? d.resposta + (d.resposta === 'Aprovo' ? ' (' + d.titulo + ')' : '') : 'sem resposta';")
js = troca(js, "      rs.forEach((x) => { x.checked = x.value === String(d.resposta || ''); }); ob.value = String(d.comentario || ''); pinta();",
           "      const t = Object.keys(TITULOS).find((k) => TITULOS[k] === d.titulo); if (t) poeTitulo(t, false);\n"
           "      rs.forEach((x) => { x.checked = x.value === String(d.resposta || ''); }); ob.value = String(d.comentario || ''); pinta();")
assert '39' not in js and 'baixo' not in js and 'cartoes(' not in js, [js[i - 40:i + 40] for i in range(len(js)) if js.startswith('39', i) or js.startswith('baixo', i)][:6]
js += ("  // rodada 40: as telas das duas propostas seguintes só carregam quando a página chega perto delas\n"
       "  (() => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.src = e.target.dataset.src40; io.unobserve(e.target); } }), { rootMargin: '700px 0px' });\n"
       "    document.querySelectorAll('iframe[data-src40]').forEach((f) => io.observe(f)); })();\n")
s = s[:b] + js + s[b:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', s.count('<section id="'))
