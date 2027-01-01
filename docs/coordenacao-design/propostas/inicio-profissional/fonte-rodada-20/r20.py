"""Rodada 20 do Início: aplica r20.css e r20.js por cima da página da rodada 19 e põe no programa as medidas
do camaleão (tamanho do quadro, onde fica o olho, alinhamento com a imagem que já estava no banner).
Uso: python3 r20.py <pro19.html> <r20.css> <r20.js> <cm20.json> <olho x> <olho y> <pro20.html>"""
import json
import sys

origem, css, js, medidas, ox, oy, destino = sys.argv[1:8]
s = open(origem, encoding='utf-8').read()
assert 'html.r20' not in s, 'a rodada 20 já está na página'

# a classe da rodada no <html>
i = s.index('<html')
j = s.index('>', i)
tag = s[i:j]
assert 'r19' in tag, tag
s = s[:i] + tag.replace('r19', 'r19 r20', 1) + s[j:]

# as medidas do camaleão: o corpo novo fica do mesmo tamanho e no mesmo lugar do que já estava no banner
m = json.load(open(medidas, encoding='utf-8'))
W, H = m['largura'], m['altura']
nx0, ny0, nx1, ny1 = m['caixa_nova']
ve = 640.0 / m['antiga'][0]                      # o site desenha a imagem antiga como se tivesse 640 px de largura
vx0, vy0, vx1, vy1 = [v * ve for v in m['caixa_antiga']]
vh = m['antiga'][1] * ve
r = (vx1 - vx0) / (nx1 - nx0)
folga = 10
bx0, by0 = max(0, nx0 - folga), max(0, min(ny0, m['aceno_cima']) - folga)
bx1, by1 = min(W, max(nx1, m['aceno_direita']) + folga), min(H, ny1 + folga)
M = dict(w=W, h=H, olho=[int(ox), int(oy)], cw=round(W * r, 2), cx=round(vx0 - nx0 * r, 2), cy=round((vh - vy1) - (H - ny1) * r, 2),
         bt=[round(100 * bx0 / W, 2), round(100 * by0 / H, 2), round(100 * (bx1 - bx0) / W, 2), round(100 * (by1 - by0) / H, 2)])
print('medidas no programa:', json.dumps(M), 'proporção corpo novo/antigo: %.4f' % r)

programa = open(js, encoding='utf-8').read()
marca = '/*CM20*/null/*FIM-CM20*/'
assert programa.count(marca) == 1
programa = programa.replace(marca, json.dumps(M))

# a imagem animada antiga fica escondida: troca o endereço dela pelo da imagem parada, para o navegador não baixar 1,4 MB à toa
velha = '<picture class="bv18-cm"><source media="(prefers-reduced-motion: reduce)" srcset="pista/cm-ola-parado.webp"><img src="pista/cm-ola.webp" alt="" width="640" height="338" draggable="false"></picture>'
assert s.count(velha) == 1, s.count(velha)
s = s.replace(velha, '<picture class="bv18-cm"><img src="pista/cm-inicio.webp" alt="" width="704" height="352" draggable="false"></picture>')

# o CSS, depois de tudo
k = s.rindex('</style>')
s = s[:k] + '\n' + open(css, encoding='utf-8').read() + '\n' + s[k:]

# o programa, por último (depois do programa da rodada 19)
k = s.rindex('</body>')
s = s[:k] + '<script>\n' + programa + '</script>\n' + s[k:]

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
