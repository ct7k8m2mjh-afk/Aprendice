"""Rodada 19 do Início: aplica r19.css e r19.js por cima da página da rodada 18
e troca os títulos do plano ("Monte seu plano de estudos" e "Plano de estudos").
Uso: python3 r19.py <pro18.html> <r19.css> <r19.js> <pro19.html>"""
import sys

origem, css, js, destino = sys.argv[1:5]
s = open(origem, encoding='utf-8').read()
assert 'html.r19' not in s, 'a rodada 19 já está na página'

# a classe da rodada no <html>
i = s.index('<html')
j = s.index('>', i)
tag = s[i:j]
assert 'r18' in tag, tag
s = s[:i] + tag.replace('r18', 'r18 r19', 1) + s[j:]


def troca(antes, depois, vezes):
    global s
    n = s.count(antes)
    assert n == vezes, (antes, n, vezes)
    s = s.replace(antes, depois)


# os títulos do plano (pedido do Aaron, 23/12/2026)
troca('O que você vai estudar <span class="t2">hoje?</span>', 'Monte seu plano <span class="t2">de estudos</span>', 1)
troca('O que você vai estudar hoje?', 'Monte seu plano de estudos', 2)
troca('Plano <span class="t2">de hoje</span>', 'Plano <span class="t2">de estudos</span>', 2)
troca('>Plano de hoje</h2>', '>Plano de estudos</h2>', 2)
troca('Plano de hoje completo.', 'Plano de estudos completo.', 2)

# o CSS, depois de tudo
k = s.rindex('</style>')
s = s[:k] + '\n' + open(css, encoding='utf-8').read() + '\n' + s[k:]

# o programa, por último (depois do programa da rodada 18)
k = s.rindex('</body>')
s = s[:k] + '<script>\n' + open(js, encoding='utf-8').read() + '</script>\n' + s[k:]

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
