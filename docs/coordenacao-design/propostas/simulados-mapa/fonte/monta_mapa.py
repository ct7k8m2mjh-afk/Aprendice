#!/usr/bin/env python3
"""Monta pagina/simulados-mapa.html (um arquivo só) a partir de mapa.html, do sim.css da proposta em blocos, de mapa.css, mapa.js e mapa-dados.js.
Embute as fontes do site, o fundo aprovado das abas, os dados das provas, os ícones e o logo da casca (como o monta.py da proposta em blocos)."""
import base64, json, re
from pathlib import Path

AQUI = Path(__file__).resolve().parent.parent / 'fonte'
import os
R25 = os.environ.get('VARIANTE') == 'r25'
R24 = R25 or os.environ.get('VARIANTE') == 'r24'
RES = R24 or os.environ.get('VARIANTE') == 'res'
COR = RES or os.environ.get('VARIANTE') == 'cor'
SAIDA = Path(os.environ.get('SAIDA') or (AQUI.parent / 'pagina' / ('simulados-mapa-r25.html' if R25 else 'simulados-mapa-r24.html' if R24 else 'simulados-mapa-res.html' if RES else 'simulados-mapa-cor.html' if COR else 'simulados-mapa.html')))
PAGINA = Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')
PROPOSTA = Path('/home/user/Aprendice/docs/coordenacao-design/propostas/simulados-provas')
BLOCOS = Path('/home/user/Aprendice/docs/coordenacao-design/propostas/simulados-blocos/fonte')

b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
fontes = ''
for familia, arq, peso in [('Familjen Grotesk', 'familjen-grotesk-latin-wght-normal.woff2', '400 700'), ('Inter Tight', 'inter-tight-latin-wght-normal.woff2', '100 900')]:
    fontes += "@font-face { font-family: '%s'; font-style: normal; font-weight: %s; font-display: block; src: url(data:font/woff2;base64,%s) format('woff2'); }\n" % (familia, peso, b64(PAGINA / 'fontes' / arq))
fundo = PAGINA / 'inicio' / 'fundo'
fontes += ":root { %s }\n" % ' '.join('--%s: url(data:image/webp;base64,%s);' % (nome, b64(fundo / arq)) for nome, arq in
    [('fibra', 'fibra-claro.webp'), ('corpo', 'corpo.webp'), ('veio', 'veio.webp'), ('a-claro', 'a-claro.webp')])

casca = (PROPOSTA / 'casca.js').read_text(encoding='utf-8')
pega = lambda nome: re.search(r'const %s = (\{.*?\});\n' % nome, casca, re.S).group(1)
icones, logo, risco = pega('I'), pega('LOGO'), pega('RISCO')
for x in (icones, logo, risco):
    json.loads(x)

dados = (PROPOSTA / 'dados.js').read_text(encoding='utf-8')
mapa = (AQUI / 'mapa-dados.js').read_text(encoding='utf-8')
js = (AQUI / 'mapa.js').read_text(encoding='utf-8')
js = js.replace('/*ICONES*/{}/*FIM*/', icones).replace('/*LOGO*/{}/*FIM*/', logo).replace('/*RISCO*/{}/*FIM*/', risco)
assert '/*FIM*/' not in js

html = (AQUI / 'mapa.html').read_text(encoding='utf-8')
for marca, valor in [('/*FONTES*/', fontes), ('/*CSS*/', (BLOCOS / 'sim.css').read_text(encoding='utf-8')), ('/*CSS-MAPA*/', (AQUI / 'mapa.css').read_text(encoding='utf-8') + ((AQUI / 'mapa-cor.css').read_text(encoding='utf-8') if COR else '') + ((AQUI / 'mapa-res.css').read_text(encoding='utf-8') if RES else '') + ((AQUI / 'mapa-r24.css').read_text(encoding='utf-8').replace('/*ESPIA*/', 'url(data:image/webp;base64,%s)' % b64(AQUI / 'espia.webp')) if R24 else '') + ((AQUI / 'mapa-r25.css').read_text(encoding='utf-8').replace('/*ESPIA2*/', 'url(data:image/webp;base64,%s)' % b64(AQUI / 'espia2.webp')) if R25 else '')),
                     ('/*DADOS*/', dados), ('/*MAPA*/', mapa), ('/*JS*/', js)]:
    assert html.count(marca) == 1, marca
    html = html.replace(marca, valor)
if COR:
    assert html.count('<html lang="pt-BR">') == 1
    html = html.replace('<html lang="pt-BR">', '<html lang="pt-BR" data-visual="cor">').replace('<title>Simulados no mapa · proposta</title>', '<title>Simulados no mapa, claro e colorido · proposta</title>')
assert '</script>' not in dados and '</script>' not in js and '</script>' not in mapa
if RES:
    assert html.count('data-visual="cor">') == 1
    html = html.replace('data-visual="cor">', 'data-visual="cor" data-res="1">').replace('claro e colorido · proposta</title>', 'com resultados · proposta</title>')
if R24:
    assert html.count('data-res="1">') == 1 and '/*ESPIA*/' not in html
    html = html.replace('data-res="1">', 'data-res="1" data-r24="1" data-cartoes="1">').replace('com resultados · proposta</title>', 'rodada 24 · proposta</title>')
if R25:
    assert html.count('data-res="1" data-r24="1"') == 1 and '/*ESPIA2*/' not in html
    html = html.replace('data-res="1" data-r24="1"', 'data-res="1" data-r24="1" data-r25="1"').replace('rodada 24 · proposta</title>', 'rodada 25 · proposta</title>')
SAIDA.parent.mkdir(parents=True, exist_ok=True)
SAIDA.write_text(html, encoding='utf-8')
print(SAIDA, len(html.encode()), 'bytes')
