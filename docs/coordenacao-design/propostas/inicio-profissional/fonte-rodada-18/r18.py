"""Rodada 18 do Início: aplica r18.css e r18.js por cima da página da rodada 17.
Uso: python3 r18.py <pro17.html> <r18.css> <r18.js> <pro18.html>"""
import sys

origem, css, js, destino = sys.argv[1:5]
s = open(origem, encoding='utf-8').read()
assert 'html.r18' not in s, 'a rodada 18 já está na página'

# a classe da rodada no <html>
i = s.index('<html')
j = s.index('>', i)
tag = s[i:j]
assert 'r17' in tag, tag
s = s[:i] + tag.replace('r17', 'r17 r18', 1) + s[j:]

# o CSS, depois de tudo
k = s.rindex('</style>')
s = s[:k] + '\n' + open(css, encoding='utf-8').read() + '\n' + s[k:]

# o programa, por último (depois do programa da rodada 17)
k = s.rindex('</body>')
s = s[:k] + '<script>\n' + open(js, encoding='utf-8').read() + '</script>\n' + s[k:]

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
