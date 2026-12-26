"""Rodada 23: põe a proposta "Meus resultados na aba Simulados" no topo do index.html do artefato "Alterações simulado aron",
sem tirar nada do que já estava. A seção e o roteiro são os da proposta do mapa colorido (rodada 22), com os nomes trocados.
Uso: python3 res_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()
assert 'res-r23' not in s, 'a proposta já está na página'


def um(texto, de, para, n=1):
    assert texto.count(de) == n, f'achei {texto.count(de)}: {de[:80]!r}'
    return texto.replace(de, para)


def renomeia(t):
    return t.replace('cor-r22', 'res-r23').replace('c22', 'r23').replace('vezC', 'vezR')


# regras
ini, fim = s.index('  /* mapa claro e colorido (23/12/2026) */'), s.index('</style>')
regras = s[ini:fim]
assert regras.count('#cor-r22') >= 10
s = s[:fim] + renomeia(regras).replace('/* mapa claro e colorido (23/12/2026) */', '/* meus resultados (23/12/2026) */') + s[fim:]

# seção
ini = s.index('  <section id="cor-r22">'); fim = s.index('  </section>\n', ini) + len('  </section>\n')
sec = renomeia(s[ini:fim])
sec = um(sec, '<h2>Mapa mais claro e colorido</h2>', '<h2>Meus resultados na aba Simulados</h2>')
sec = um(sec, 'A tela saiu do preto: palco claro, cada região do país num tom de uma cor do site e botões novos. O antes é o mapa escuro da rodada anterior.',
         'No fim da tela entra o bloco "Meus resultados": a nota do simulado terminado, os acertos por matéria e o botão de refazer as erradas. Só aparece com números depois do primeiro simulado (troque para "Aluno novo" para ver antes).')
sec = um(sec, '<b>Antes</b> · mapa escuro (dá para usar)', '<b>Antes</b> · sem os resultados (dá para usar)')
sec = um(sec, 'src="simulados-mapa.html?inteira=1" title="Aba Simulados no mapa, versão escura"', 'src="simulados-mapa-cor.html?inteira=1" title="Aba Simulados no mapa, sem os resultados"')
sec = um(sec, '<b>Depois</b> · claro e colorido (dá para usar)', '<b>Depois</b> · com Meus resultados (dá para usar)')
sec = um(sec, 'src="simulados-mapa-cor.html?inteira=1" title="Aba Simulados no mapa, versão clara e colorida" scrolling="no"', 'src="simulados-mapa-res.html?inteira=1" title="Aba Simulados no mapa, com Meus resultados" scrolling="no"')
sec = um(sec, 'aria-label="Comentário sobre o mapa claro e colorido"', 'aria-label="Comentário sobre Meus resultados na aba Simulados"')
# a prévia do mapa colorido deixa de ser a primeira: só carrega quando chegar perto da tela
s = um(s, 'title="Aba Simulados no mapa, versão clara e colorida" scrolling="no"></iframe>', 'title="Aba Simulados no mapa, versão clara e colorida" scrolling="no" loading="lazy"></iframe>')
s = um(s, '  <section id="cor-r22">\n', sec + '\n  <section id="cor-r22">\n')

# roteiro
ini = s.index('  // proposta "Mapa mais claro e colorido"'); fim = s.index('\n  })();\n', ini) + len('\n  })();\n')
rot = renomeia(s[ini:fim])
rot = um(rot, '// proposta "Mapa mais claro e colorido" (23/12/2026)', '// proposta "Meus resultados na aba Simulados" (23/12/2026)')
rot = um(rot, 'respostas/simulados-mapa-cor-22', 'respostas/simulados-resultados-23', 2)
rot = um(rot, "'aprendice-aaron-simulados-mapa-cor-22'", "'aprendice-aaron-simulados-resultados-23'")
rot = um(rot, 'rodada: 22,', 'rodada: 23,')
s = s[:fim] + '\n' + rot + s[fim:]

s = um(s, '<div class="barra"><div>Mapa colorido: <b id="r-c22">sem resposta</b>', '<div class="barra"><div>Resultados: <b id="r-r23">sem resposta</b> · Mapa colorido: <b id="r-c22">sem resposta</b>')
s = um(s, 'A mais nova: o mapa do Brasil numa versão clara e colorida.', 'A mais nova: o bloco Meus resultados na aba Simulados. Antes dela: o mapa do Brasil numa versão clara e colorida.')

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode()))
