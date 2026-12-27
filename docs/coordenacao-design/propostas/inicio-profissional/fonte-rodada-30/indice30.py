#!/usr/bin/env python3
"""Rodada 30: põe a proposta nova no alto da página do artefato "Alterações Aaron", sem tirar nada.
A seção e o programa saem dos da rodada 29 que já estão na página. Uso: python3 indice30.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r30' not in s and 'inicio-r29' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 29: <b id="r-iop29">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 30: <b id="r-iop30">nenhuma</b> · Início, rodada 29: <b id="r-iop29">nenhuma</b>')

# ----- a seção: a da rodada 29, sem a pergunta do link de inscrição
a = s.index('  <section id="inicio-r29" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r28" style="scroll-margin-top: 150px">')
sec = s[a:b]
i = sec.index('    <h3 style="margin:22px 0 0">Link de inscrição: qual visual?</h3>')
j = sec.index('    <div class="comentario"')
sec = sec[:i] + sec[j:]
sec = sec.replace('29', '30')
sec = troca(sec, '<h2>Aba Início: Minhas estatísticas na pista e o link de inscrição</h2>', '<h2>Aba Início: a pista em canteiros e as boas-vindas sem botão</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">Na pista de “Minhas estatísticas”, cada parada virou um canteiro com o nome em cima, tudo na mesma linha e sem encostar em cone, pneu ou árvore; todo número tem a sua legenda. Nas boas-vindas, saiu o botão “Escolher a matéria”.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: Minhas estatísticas na pista e o link de inscrição"', 'title="Aba Início: a pista em canteiros"')
sec = troca(sec, '<h3 style="margin:22px 0 0">Minhas estatísticas na pista</h3>', '<h3 style="margin:22px 0 0">A pista em canteiros e as boas-vindas</h3>')
assert 'iin30' not in sec and sec.count('name="ies30"') == 3 and 'inicio-pro30.html' in sec
s = s[:a] + sec + s[a:]
# a tela da rodada 29 deixa de carregar junto com a página (só quando aparece)
s = troca(s, '<iframe id="op29-quadro" src="inicio-pro29.html"', '<iframe id="op29-quadro" loading="lazy" src="inicio-pro29.html"')

# ----- o programa: o da rodada 29, sem a parte do link
a = s.index('  // proposta "Minhas estatísticas na pista e o link de inscrição" do Início (27/12/2026, rodada 29)')
b = s.index('  // proposta "todos os botões com destino e a Meta da semana" do Início (27/12/2026, rodada 28)')
js = s[a:b]
js = troca(js, "estatisticas: op29Marcado('ies29'), inscricao: op29Marcado('iin29') });", "estatisticas: op29Marcado('ies29') });")
js = troca(js, "t = [d.estatisticas ? 'estatísticas: ' + d.estatisticas.toLowerCase() : '', d.inscricao ? 'inscrição: ' + d.inscricao.toLowerCase() : ''].filter(Boolean).join(', ');", "t = d.estatisticas ? d.estatisticas.toLowerCase() : '';")
i = js.index("  // ao escolher um visual do link de inscrição")
j = js.index("  document.querySelectorAll('input[name=ies29]').forEach((r) => r.addEventListener('change', op29Salva));")
js = js[:i] + js[j:]
i = js.index("  document.querySelectorAll('input[name=iin29]').forEach((r) => r.addEventListener('change'")
j = js.index("  document.getElementById('op29-salvar')")
js = js[:i] + js[j:]
js = troca(js, "    document.querySelectorAll('input[name=iin29]').forEach((r) => { r.checked = r.value === String(d.inscricao || ''); });\n", '')
js = js.replace('29', '30')
js = troca(js, '// proposta "Minhas estatísticas na pista e o link de inscrição" do Início (27/12/2026, rodada 30)', '// proposta "a pista em canteiros e as boas-vindas sem botão" do Início (27/12/2026, rodada 30)')
assert 'iin' not in js and 'inscricao' not in js and "inicio-op2-30" in js and 'rodada: 30' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
