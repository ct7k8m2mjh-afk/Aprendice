#!/usr/bin/env python3
"""Rodada 30: correções pedidas pela revisão independente (roda uma vez, sobre r30.js, r30.css, r30.py e sim30.py)."""
import os
A = os.path.dirname(os.path.abspath(__file__))


def muda(nome, pares):
    p = os.path.join(A, nome)
    s = open(p, encoding='utf-8').read()
    open(p + '.antes-revisao', 'w', encoding='utf-8').write(s)
    for velho, novo in pares:
        assert s.count(velho) == 1, (nome, s.count(velho), velho[:90])
        s = s.replace(velho, novo)
    open(p, 'w', encoding='utf-8').write(s)
    print(nome, 'ok', len(pares))


muda('r30.js', [
    # A1: em 1280 o canteiro "Onde você erra" fica no meio da janela, não colado na borda
    ("{ nome: 'Onde você erra', p: [1560, 430], cam: [1040, 1300] },", "{ nome: 'Onde você erra', p: [1560, 430], cam: [1040, 1082] },"),
    # A2: soltou a pista num ponto sem nenhum canteiro inteiro: a câmera assenta na parada mais perto
    ("function aoParar() { const i = perto(); marca(i); if (",
     "function aoParar() { const i = perto(); marca(i); if (!PECAS.some((q) => q.on) && Math.abs(camDe(i) - cam) > 2) { segue = true; inercia = false; camAlvo = camDe(i); pede(); } if ("),
    # A3: os três canteiros altos com 196 px; matérias com objeto de 48 px e respiro embaixo
    ("canteiro('pq30', 0, 548, 222, 190,", "canteiro('pq30', 0, 548, 222, 196,"),
    ("canteiro('mt30', 1, 800, 476, 190,", "canteiro('mt30', 1, 800, 476, 196,"),
    ("canteiro('er30', 2, 1306, 524, 190,", "canteiro('er30', 2, 1306, 524, 196,"),
    ("y = a ? 20 : 104;", "y = a ? 24 : 106;"),
    ('<img src="pro/${obj}.webp" alt="" width="54" height="54" draggable="false">', '<img src="pro/${obj}.webp" alt="" width="48" height="48" draggable="false">'),
    # A5: o nome da matéria aparece ao parar o mouse em cima
    ("""aria-label="${nome}: ${novo ? 'nenhuma questão respondida' : n + '% de acerto'}"><span class="c">""",
     """aria-label="${nome}: ${novo ? 'nenhuma questão respondida' : n + '% de acerto'}" title="${nome}"><span class="c">"""),
    # A4 e A8: o nome falado começa pelo texto que se vê; a tela de destino recebe só o nome da prova
    ("""aria-label="${s.n}% de acerto, ${esc(s.nome)}${s.melhor ? ', a sua melhor nota' : ''}. Ver o resultado\"""",
     """data-nome28="${esc(s.nome)}" aria-label="${s.n}% ${esc(s.nome)}: acerto no simulado${s.melhor ? ', a sua melhor nota' : ''}. Ver o resultado\""""),
    # A6: simulados e chegada com o mesmo vão dos outros e mais longe da árvore
    ("canteiro('sm30', 3, 1866, 500, 120,", "canteiro('sm30', 3, 1860, 488, 120,"),
    ("canteiro('cg30', 4, 2386, 168, 76,", "canteiro('cg30', 4, 2372, 176, 76,"),
])

muda('r30.css', [
    ("html.r29 .pc30 .tt29 img { width: 54px; height: 54px; }",
     "html.r29 .pc30 .tt29 img { width: 48px; height: 48px; }\nhtml.r29 .pc30 .tt29 b { padding: 4px 9px 5px; }"),
    ("html.r30 .bv17-bt { display: none !important; }",
     "html.r30 .bv17-bt { display: none !important; }\n/* sem o botão, a frase das boas-vindas usa a largura que sobrou e não deixa palavra sozinha na linha de baixo */\nhtml.r30 .nv-cont.bv18 .bv17-p { max-width: none; text-wrap: balance; }"),
])

muda('r30.py', [
    ("open(os.path.join(PAG, 'inicio', 'pro30.html'), 'w', encoding='utf-8').write(s)",
     "# a tela de destino diz o nome da prova da bandeira, não a frase inteira lida pelo leitor de tela\n"
     "troca(\"    let t = x.getAttribute('aria-label') || '';\\n\", \"    if (x.dataset && x.dataset.nome28) return x.dataset.nome28;\\n    let t = x.getAttribute('aria-label') || '';\\n\")\n"
     "open(os.path.join(PAG, 'inicio', 'pro30.html'), 'w', encoding='utf-8').write(s)"),
])

muda('sim30.py', [
    ("html[data-r30] .r-det { margin-top: 30px; }",
     "html[data-r30] .r-det { margin-top: 30px; }\n"
     "/* os ingressos das pontas crescem para dentro, sem sair da coluna */\n"
     "html[data-r30] .r-bi:first-child { transform-origin: left center; }\n"
     "html[data-r30] .r-bi:last-child { transform-origin: right center; }\n"
     "/* fechado, o canhoto da melhor nota fica um tom abaixo: quem chama é o ingresso aberto */\n"
     "html[data-r30] .r-bi.melhor[aria-checked='false'] .r-bd { background: color-mix(in srgb, var(--lima) 48%, var(--folha)); }"),
])
