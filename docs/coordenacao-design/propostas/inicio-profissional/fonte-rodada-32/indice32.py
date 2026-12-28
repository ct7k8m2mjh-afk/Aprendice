#!/usr/bin/env python3
"""Rodada 32: põe a proposta nova no alto da página do artefato "Alterações Aaron", sem tirar nada.
A seção e o programa saem dos da rodada 31. Uso: python3 indice32.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r32' not in s and 'inicio-r31' in s and 'inicio-r30' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 31: <b id="r-iop31">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 32: <b id="r-iop32">nenhuma</b> · Início, rodada 31: <b id="r-iop31">nenhuma</b>')

# ----- a seção
a = s.index('  <section id="inicio-r31" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r30" style="scroll-margin-top: 150px">')
sec = s[a:b]
i = sec.index('    <h3 style="margin:22px 0 0">Continuar: qual forma?</h3>')
j = sec.index('    <div class="comentario"')
sec = sec[:i] + '''    <h3 style="margin:22px 0 0">Continuar: qual ideia?</h3>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Marca-página</span><p>A fita marca a questão onde você parou.</p><label class="marcar"><input type="radio" name="ico31" value="Marca-página"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Folha</span><p>A próxima questão espia para fora do cartão.</p><label class="marcar"><input type="radio" name="ico31" value="Folha"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Camaleão</span><p>O camaleão chama para a próxima questão.</p><label class="marcar"><input type="radio" name="ico31" value="Camaleão"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Nenhuma das três</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="ico31" value="Nenhuma das três"> Escolher</label></div></div>
    </div>
    <h3 style="margin:22px 0 0">Carimbo na parte verde</h3>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><p>O carimbo fica no canhoto verde, embaixo da data.</p><label class="marcar"><input type="radio" name="iin31" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="iin31" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="iin31" value="Recuso"> Escolher</label></div></div>
    </div>
''' + sec[j:]
sec = troca(sec, '<h2>Aba Início: o Continuar e o link de inscrição</h2>', '<h2>Aba Início: o Continuar como objeto e o carimbo no verde</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">Três ideias novas para o “Continuar”, sem botão: clique numa para ver funcionando na tela. O carimbo da inscrição foi para dentro da parte verde do ingresso.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: o Continuar e o link de inscrição"', 'title="Aba Início: o Continuar como objeto e o carimbo no canhoto"')
sec = troca(sec, 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma das três)"', 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma das três, Peço mudanças e Recuso)"')
sec = sec.replace('31', '32')
assert sec.count('name="ico32"') == 4 and sec.count('name="iin32"') == 3 and 'inicio-pro32.html' in sec and 'id="op32-quadro" src=' in sec
s = s[:a] + sec + s[a:]   # a proposta nova vai antes de todas
# a tela da rodada 31 deixa de carregar junto com a página (só quando aparece)
s = troca(s, '<iframe id="op31-quadro" src="inicio-pro31.html"', '<iframe id="op31-quadro" loading="lazy" src="inicio-pro31.html"')

# ----- o programa
a = s.index('  // proposta "o Continuar e o link de inscrição" do Início (28/12/2026, rodada 31)')
b = s.index('  // proposta "', a + 10)
js = s[a:b]
js = troca(js, "d.inscricao ? 'inscrição: ' + d.inscricao.toLowerCase() : ''", "d.inscricao ? 'carimbo no verde: ' + d.inscricao.toLowerCase() : ''")
js = troca(js, "const op31Falta = (d) => (d.continuar === 'Nenhuma das três' || d.inscricao === 'Nenhuma das três') && !d.comentario;",
           "const op31Falta = (d) => (d.continuar === 'Nenhuma das três' || d.inscricao === 'Peço mudanças' || d.inscricao === 'Recuso') && !d.comentario;")
js = troca(js, "const OP31_CONT = { 'Trilha': 'a', 'Anel': 'b', 'Deslizar': 'c' }, OP31_INS = { 'Cupom': 'a', 'Carimbo': 'b', 'Linha': 'c' };", "const OP31_CONT = { 'Marca-página': 'a', 'Folha': 'b', 'Camaleão': 'c' };")
js = troca(js, "document.querySelectorAll('input[name=iin31]').forEach((r) => r.addEventListener('change', () => { op31Mostra('mostraIns31', OP31_INS[r.value]); op31Salva(); }));",
           "document.querySelectorAll('input[name=iin31]').forEach((r) => r.addEventListener('change', op31Salva));")
js = troca(js, '// proposta "o Continuar e o link de inscrição" do Início (28/12/2026, rodada 31)', '// proposta "o Continuar como objeto e o carimbo no verde" do Início (28/12/2026, rodada 31)')
js = js.replace('31', '32')
assert 'inicio-op2-32' in js and 'rodada: 32' in js and 'mostraCont32' in js and 'mostraIns' not in js and 'aoPontoSuaveOp32' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
