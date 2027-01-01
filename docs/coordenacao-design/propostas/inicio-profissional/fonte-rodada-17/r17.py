"""Rodada 17 do Início: aplica r17.css e r17.js por cima da página da rodada 16.
Uso: python3 r17.py <pro16.html> <r17.css> <r17.js> <pro17.html>"""
import sys

origem, css, js, destino = sys.argv[1:5]
s = open(origem, encoding='utf-8').read()
assert 'html.r17' not in s, 'a rodada 17 já está na página'

# a classe da rodada no <html>
assert s.count('class="r15 r16"') == 1 or s.count(' r16') >= 1
i = s.index('<html')
j = s.index('>', i)
tag = s[i:j]
assert 'r16' in tag, tag
s = s[:i] + tag.replace('r16', 'r16 r17', 1) + s[j:]

# o CSS, depois de tudo
k = s.rindex('</style>')
s = s[:k] + '\n' + open(css, encoding='utf-8').read() + '\n' + s[k:]

# o programa, por último (depois da pista)
k = s.rindex('</body>')
s = s[:k] + '<script>\n' + open(js, encoding='utf-8').read() + '</script>\n' + s[k:]

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
