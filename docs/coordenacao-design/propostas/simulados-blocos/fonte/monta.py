#!/usr/bin/env python3
"""Monta pagina/simulados-blocos.html (um arquivo só) a partir de sim.html, sim.css e sim.js.
Embute as fontes do site (Inter Tight e Familjen Grotesk), o fundo aprovado das abas (fibra de papel, aguada lima e o "A" grande), os dados das provas e os ícones e o logo da casca."""
import base64, json, re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SAIDA = AQUI.parent / 'pagina' / 'simulados-blocos.html'
PAGINA = Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')
PROPOSTA = Path('/home/user/Aprendice/docs/coordenacao-design/propostas/simulados-provas')

b64 = lambda p: base64.b64encode(p.read_bytes()).decode()

fontes = ''
for familia, arq, peso in [('Familjen Grotesk', 'familjen-grotesk-latin-wght-normal.woff2', '400 700'), ('Inter Tight', 'inter-tight-latin-wght-normal.woff2', '100 900')]:
    fontes += "@font-face { font-family: '%s'; font-style: normal; font-weight: %s; font-display: block; src: url(data:font/woff2;base64,%s) format('woff2'); }\n" % (familia, peso, b64(PAGINA / 'fontes' / arq))
fundo = PAGINA / 'inicio' / 'fundo'
# o fundo aprovado das abas: fibra de papel, as duas máscaras da aguada lima (corpo e veio) e o "A" grande
fontes += ":root { %s }\n" % ' '.join('--%s: url(data:image/webp;base64,%s);' % (nome, b64(fundo / arq)) for nome, arq in
    [('fibra', 'fibra-claro.webp'), ('corpo', 'corpo.webp'), ('veio', 'veio.webp'), ('a-claro', 'a-claro.webp')])

casca = (PROPOSTA / 'casca.js').read_text(encoding='utf-8')
pega = lambda nome: re.search(r'const %s = (\{.*?\});\n' % nome, casca, re.S).group(1)
icones, logo, risco = pega('I'), pega('LOGO'), pega('RISCO')
for x in (icones, logo, risco):
    json.loads(x)  # confere que é JSON válido

dados = (PROPOSTA / 'dados.js').read_text(encoding='utf-8')
js = (AQUI / 'sim.js').read_text(encoding='utf-8')
js = js.replace('/*ICONES*/{}/*FIM*/', icones).replace('/*LOGO*/{}/*FIM*/', logo).replace('/*RISCO*/{}/*FIM*/', risco)
assert '/*FIM*/' not in js

html = (AQUI / 'sim.html').read_text(encoding='utf-8')
for marca, valor in [('/*FONTES*/', fontes), ('/*CSS*/', (AQUI / 'sim.css').read_text(encoding='utf-8')), ('/*DADOS*/', dados), ('/*JS*/', js)]:
    assert html.count(marca) == 1, marca
    html = html.replace(marca, valor)
assert '</script>' not in dados and '</script>' not in js
SAIDA.parent.mkdir(parents=True, exist_ok=True)
SAIDA.write_text(html, encoding='utf-8')
print(SAIDA, len(html.encode()), 'bytes')
