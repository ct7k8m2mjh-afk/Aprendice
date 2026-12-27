#!/usr/bin/env python3
"""Rodada 29 da aba Início (27/12/2026, pedidos do Aaron): Meta da semana com o alvo; três jeitos para o link de
inscrição; sai o botão "Escolher a prova" de quem acabou de entrar; "Meus resultados" vira "Minhas estatísticas" e
"Ver todas" abre a pista inteira, com as estatísticas dentro dela.
Lê inicio/pro28.html e grava inicio/pro30.html (rodada 30). Uso: python3 r30.py <pasta da página>"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio', 'pro28.html'), encoding='utf-8').read()
css = open(os.path.join(AQUI, 'r30.css'), encoding='utf-8').read()
js = open(os.path.join(AQUI, 'r30.js'), encoding='utf-8').read()

# o caminho do camaleão: o meio do asfalto medido em caminho.py (mundo de 2400 x 600), levado ao mundo da tela (2720 x 680);
# os últimos pontos saem (a medição entorta no fim, já em cima da faixa quadriculada)
cam = json.load(open(os.path.join(AQUI, 'caminho.json'), encoding='utf-8'))
k = 2720 / cam['mundo'][0]
via = [[round(x * k, 1), round(y * k, 1)] for x, y in cam['pontos'][:-5]]
assert js.count('/*VIA*/[]') == 1 and len(via) > 150
js = js.replace('/*VIA*/[]', json.dumps(via, separators=(',', ':')))
assert '</script' not in js


def troca(velho, novo, n=1):
    global s
    assert s.count(velho) == n, (s.count(velho), velho[:90])
    s = s.replace(velho, novo)


# classe da rodada, estilos e programa
troca('class="grade-texto r15 r16 r17 r18 r19 r20 r24 r25 r28"', 'class="grade-texto r15 r16 r17 r18 r19 r20 r24 r25 r28 r29"')
troca('</style><div class="casca">', css + '</style><div class="casca">')
troca('</body>', '<script>' + js + '</script>\n</body>')

# o cartão da pista no Início: "Minhas estatísticas" e "Ver todas", que abre a pista inteira
troca('<h2 class="tt" id="pv-t">Meus <span class="t2">resultados</span></h2>', '<h2 class="tt" id="pv-t">Minhas <span class="t2">estatísticas</span></h2>')
troca('<button type="button" class="pv-todos">Ver todos<svg', '<button type="button" class="pv-todos">Ver todas<svg')
troca("if (e.target.closest('.pv-todos')) vai14('simulados/resultados');", "if (e.target.closest('.pv-todos')) vai14('estatisticas');")

# o motor do camaleão 3D fica à mão da tela nova (continua um só para a página), e ela pode pedir que ele comece já
troca("let atual = null;\n  window.montaPista13 = (sec, res, prova, modo) => {",
      "let atual = null;\n  window.__pv29 = { pegaMotor, ZOOM3 };\n  window.montaPista13 = (sec, res, prova, modo) => {")
troca("const vai = (porque) => { if (feito) return; feito = true; window.__vez24 = porque + ' ' + Math.round(performance.now()); if (io) io.disconnect(); ok(); };",
      "const vai = (porque) => { if (feito) return; feito = true; window.__vez24 = porque + ' ' + Math.round(performance.now()); if (io) io.disconnect(); ok(); };\n    window.__vai24 = vai;")

# enquanto a pista grande está aberta (window.__fora29), a pista do Início não corre nem pega o camaleão; na volta, ela o adota de novo
troca("    const corre = () => {\n      quer = true; if (!m) return;", "    const corre = () => {\n      quer = true; if (!m || window.__fora29) return;")
troca("    pegaMotor().then((mm) => {\n      if (!palco.isConnected) return;\n      if (mm.erro) { aviso.hidden = false; res.forEach((_, i) => levanta(i, false)); return; }\n      m = mm; palco.append(m.canvas);",
      "    const adota = (mm) => {\n      if (!palco.isConnected) return;\n      if (mm.erro) { aviso.hidden = false; res.forEach((_, i) => levanta(i, false)); return; }\n      m = mm; if (window.__fora29) return; palco.append(m.canvas);")
troca("      if (calmo) fim(); else { desenhaParado(DE, 'neutro'); if (quer) corre(); }\n    });", "      if (calmo) fim(); else { desenhaParado(DE, 'neutro'); if (quer) corre(); }\n    };\n    pegaMotor().then(adota);")
troca("    return { H, corre: calmo ? fim : corre, fim, teste, para: () => { rodando++; }, medidas: { chao: PARA - DE, vmax: VMAX, ac: AC } };",
      "    return { H, corre: calmo ? fim : corre, fim, teste, adota: () => pegaMotor().then(adota), para: () => { rodando++; }, medidas: { chao: PARA - DE, vmax: VMAX, ac: AC } };")
troca("    window.__pista = { corre: () => cena.corre(), fim: () => cena.fim(), teste: (u) => (cena.teste ? cena.teste(u) : false), modo };",
      "    window.__pista = { corre: () => cena.corre(), fim: () => cena.fim(), teste: (u) => (cena.teste ? cena.teste(u) : false), adota: () => (cena.adota ? cena.adota() : null), modo };")

# a tela de destino diz o nome da prova da bandeira, não a frase inteira lida pelo leitor de tela
troca("    let t = x.getAttribute('aria-label') || '';\n", "    if (x.dataset && x.dataset.nome28) return x.dataset.nome28;\n    let t = x.getAttribute('aria-label') || '';\n")
open(os.path.join(PAG, 'inicio', 'pro30.html'), 'w', encoding='utf-8').write(s)
print('pro30.html', len(s.encode('utf-8')), 'bytes;', len(via), 'pontos do caminho')
