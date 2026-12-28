#!/usr/bin/env python3
"""Rodada 31: põe a proposta nova no alto da página do artefato "Alterações Aaron", sem tirar nada.
A seção e o programa saem dos da rodada 29 (a que já tinha duas perguntas). Uso: python3 indice31.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r31' not in s and 'inicio-r30' in s and 'inicio-r29' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 30: <b id="r-iop30">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 31: <b id="r-iop31">nenhuma</b> · Início, rodada 30: <b id="r-iop30">nenhuma</b>')

# ----- a seção
a = s.index('  <section id="inicio-r29" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r28" style="scroll-margin-top: 150px">')
sec = s[a:b]
i = sec.index('    <h3 style="margin:22px 0 0">Minhas estatísticas na pista</h3>')
j = sec.index('    <div class="comentario"')
sec = sec[:i] + '''    <h3 style="margin:22px 0 0">Continuar: qual forma?</h3>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Trilha</span><p>Uma bolinha por questão; a próxima é a tecla.</p><label class="marcar"><input type="radio" name="ico29" value="Trilha"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Anel</span><p>O cartão inteiro leva de volta; o anel mostra o progresso.</p><label class="marcar"><input type="radio" name="ico29" value="Anel"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Deslizar</span><p>Arrastar a seta até o fim do trilho.</p><label class="marcar"><input type="radio" name="ico29" value="Deslizar"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Nenhuma das três</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="ico29" value="Nenhuma das três"> Escolher</label></div></div>
    </div>
    <h3 style="margin:22px 0 0">Link de inscrição: qual forma?</h3>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Cupom</span><p>A ponta do canhoto, depois do picote.</p><label class="marcar"><input type="radio" name="iin29" value="Cupom"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Carimbo</span><p>Um carimbo no ingresso; o canhoto fica só com a data.</p><label class="marcar"><input type="radio" name="iin29" value="Carimbo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Linha</span><p>Só o texto sublinhado com a seta.</p><label class="marcar"><input type="radio" name="iin29" value="Linha"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Nenhuma das três</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="iin29" value="Nenhuma das três"> Escolher</label></div></div>
    </div>
''' + sec[j:]
sec = troca(sec, '<h2>Aba Início: Minhas estatísticas na pista e o link de inscrição</h2>', '<h2>Aba Início: o Continuar e o link de inscrição</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">O botão “Continuar” e o link de inscrição ganharam três formas cada, lado a lado. Clique numa para ver funcionando na tela e marque a preferida embaixo.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: Minhas estatísticas na pista e o link de inscrição"', 'title="Aba Início: o Continuar e o link de inscrição"')
sec = troca(sec, '<iframe id="op29-quadro" loading="lazy" src="inicio-pro29.html"', '<iframe id="op29-quadro" src="inicio-pro29.html"')
sec = troca(sec, 'placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)"', 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma das três)"')
sec = sec.replace('29', '31')
assert sec.count('name="ico31"') == 4 and sec.count('name="iin31"') == 4 and 'inicio-pro31.html' in sec and 'ies' not in sec
topo = s.index('  <section id="inicio-r30" style="scroll-margin-top: 150px">')   # a proposta nova vai antes de todas
s = s[:topo] + sec + s[topo:]
# a tela da rodada 30 deixa de carregar junto com a página (só quando aparece)
s = troca(s, '<iframe id="op30-quadro" src="inicio-pro30.html"', '<iframe id="op30-quadro" loading="lazy" src="inicio-pro30.html"')

# ----- o programa
a = s.index('  // proposta "Minhas estatísticas na pista e o link de inscrição" do Início (27/12/2026, rodada 29)')
b = s.index('  // proposta "todos os botões com destino e a Meta da semana" do Início (27/12/2026, rodada 28)')
js = s[a:b]
js = troca(js, "estatisticas: op29Marcado('ies29'), inscricao: op29Marcado('iin29') });", "continuar: op29Marcado('ico29'), inscricao: op29Marcado('iin29') });")
js = troca(js, "d.estatisticas ? 'estatísticas: ' + d.estatisticas.toLowerCase() : ''", "d.continuar ? 'continuar: ' + d.continuar.toLowerCase() : ''")
js = troca(js, "const op29Falta = (d) => (d.estatisticas === 'Peço mudanças' || d.estatisticas === 'Recuso') && !d.comentario;",
           "const op29Falta = (d) => (d.continuar === 'Nenhuma das três' || d.inscricao === 'Nenhuma das três') && !d.comentario;")
js = troca(js, "  // ao escolher um visual do link de inscrição, a tela de cima mostra esse visual\n  const OP29_INS = { 'Como está': '0', 'Botão': 'a', 'Faixa escura': 'b', 'Etiqueta': 'c' };",
           "  // ao escolher uma forma, a tela de cima mostra essa forma\n  const OP29_CONT = { 'Trilha': 'a', 'Anel': 'b', 'Deslizar': 'c' }, OP29_INS = { 'Cupom': 'a', 'Carimbo': 'b', 'Linha': 'c' };\n  const op29Mostra = (nome, v) => { if (!v) return; try { quadroOp29.contentWindow[nome](v); } catch (e) { /* a tela de cima ainda não abriu */ } };")
js = troca(js, "document.querySelectorAll('input[name=ies29]').forEach((r) => r.addEventListener('change', op29Salva));",
           "document.querySelectorAll('input[name=ico29]').forEach((r) => r.addEventListener('change', () => { op29Mostra('mostraCont29', OP29_CONT[r.value]); op29Salva(); }));")
js = troca(js, "document.querySelectorAll('input[name=iin29]').forEach((r) => r.addEventListener('change', () => { try { quadroOp29.contentWindow.mostraIns29(OP29_INS[r.value] || '0', true); } catch (e) { /* a tela de cima ainda não abriu */ } op29Salva(); }));",
           "document.querySelectorAll('input[name=iin29]').forEach((r) => r.addEventListener('change', () => { op29Mostra('mostraIns29', OP29_INS[r.value]); op29Salva(); }));")
js = troca(js, "document.querySelectorAll('input[name=ies29]').forEach((r) => { r.checked = r.value === String(d.estatisticas || ''); });",
           "document.querySelectorAll('input[name=ico29]').forEach((r) => { r.checked = r.value === String(d.continuar || ''); });")
js = troca(js, '// proposta "Minhas estatísticas na pista e o link de inscrição" do Início (27/12/2026, rodada 29)', '// proposta "o Continuar e o link de inscrição" do Início (28/12/2026, rodada 29)')
js = js.replace('29', '31')
js = troca(js, "  // a rolagem é anotada enquanto a tela está no Início", "  window.aoPontoSuaveOp31 = (y) => scrollTo({ top: Math.max(0, op31Topo() + y - op31Barra() - 12), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });\n  // a rolagem é anotada enquanto a tela está no Início")
assert 'ies' not in js and 'estatisticas' not in js and 'inicio-op2-31' in js and 'rodada: 31' in js and 'mostraCont31' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
