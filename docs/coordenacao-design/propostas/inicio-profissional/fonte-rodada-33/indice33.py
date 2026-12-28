#!/usr/bin/env python3
"""Rodada 33: põe a proposta nova no alto da página do artefato "Alterações Aaron", sem tirar nada.
A seção e o programa saem dos da rodada 32. Uso: python3 indice33.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r33' not in s and 'inicio-r32' in s and 'inicio-r31' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 32: <b id="r-iop32">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 33: <b id="r-iop33">nenhuma</b> · Início, rodada 32: <b id="r-iop32">nenhuma</b>')

# ----- a seção
a = s.index('  <section id="inicio-r32" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r31" style="scroll-margin-top: 150px">')
sec = s[a:b]
i = sec.index('    <h3 style="margin:22px 0 0">Continuar: qual ideia?</h3>')
j = sec.index('    <div class="comentario"')
op = lambda nome, grupo, frase, txt: f'      <div class="op"><div class="op-txt"><span class="frase">{frase}</span><p>{txt}</p><label class="marcar"><input type="radio" name="{grupo}" value="{nome}"> Escolher</label></div></div>\n'
sec = (sec[:i] + '    <h3 style="margin:22px 0 0">Continuar: qual fica?</h3>\n    <div class="textos" style="grid-template-columns:repeat(5,minmax(0,1fr));margin-top:12px">\n'
       + op('Folha', 'ico32', 'Folha', 'Como você aprovou.')
       + op('Camaleão com a folha', 'ico32', 'Camaleão com a folha', 'Ele chega na folha da questão.')
       + op('Camaleão pela lateral', 'ico32', 'Camaleão pela lateral', 'Entra pela beira do cartão e chama.')
       + op('Camaleão de perto', 'ico32', 'Camaleão de perto', 'Grande, por trás da beira do cartão.')
       + op('Nenhuma delas', 'ico32', 'Nenhuma delas', 'Escreva embaixo o que mudar.')
       + '    </div>\n    <h3 style="margin:22px 0 0">Link de inscrição: qual forma?</h3>\n    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">\n'
       + op('Linha', 'iin32', 'Linha', 'Só o texto sublinhado com a seta.')
       + op('Cupom', 'iin32', 'Cupom', 'A ponta do canhoto, depois do picote.')
       + op('Botão vazado', 'iin32', 'Botão vazado', 'Par do “Informar a data”, só com o contorno.')
       + op('Nenhuma das três', 'iin32', 'Nenhuma das três', 'Escreva embaixo o que mudar.')
       + '    </div>\n' + sec[j:])
sec = troca(sec, '<h2>Aba Início: o Continuar como objeto e o carimbo no verde</h2>', '<h2>Aba Início: a folha, o camaleão e o link sem carimbo</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">A folha fica. O camaleão ganhou três posições novas, e o link de inscrição voltou a ser link, sem carimbo: clique numa miniatura para ver funcionando na tela.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: o Continuar como objeto e o carimbo no canhoto"', 'title="Aba Início: a folha, o camaleão e o link sem carimbo"')
sec = troca(sec, 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma das três, Peço mudanças e Recuso)"', 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma delas e Nenhuma das três)"')
sec = sec.replace('32', '33')
assert sec.count('name="ico33"') == 5 and sec.count('name="iin33"') == 4 and 'inicio-pro33.html' in sec and 'id="op33-quadro" src=' in sec
s = s[:a] + sec + s[a:]   # a proposta nova vai antes de todas
# a tela da rodada 32 deixa de carregar junto com a página (só quando aparece)
s = troca(s, '<iframe id="op32-quadro" src="inicio-pro32.html"', '<iframe id="op32-quadro" loading="lazy" src="inicio-pro32.html"')

# ----- o programa
a = s.index('  // proposta "o Continuar como objeto e o carimbo no verde" do Início (28/12/2026, rodada 32)')
b = s.index('  // proposta "', a + 10)
js = s[a:b]
js = troca(js, "d.inscricao ? 'carimbo no verde: ' + d.inscricao.toLowerCase() : ''", "d.inscricao ? 'link: ' + d.inscricao.toLowerCase() : ''")
js = troca(js, "const op32Falta = (d) => (d.continuar === 'Nenhuma das três' || d.inscricao === 'Peço mudanças' || d.inscricao === 'Recuso') && !d.comentario;",
           "const op32Falta = (d) => (d.continuar === 'Nenhuma delas' || d.inscricao === 'Nenhuma das três') && !d.comentario;")
js = troca(js, "const OP32_CONT = { 'Marca-página': 'a', 'Folha': 'b', 'Camaleão': 'c' };",
           "const OP32_CONT = { 'Folha': 'b', 'Camaleão com a folha': 'c1', 'Camaleão pela lateral': 'c2', 'Camaleão de perto': 'c3' }, OP32_INS = { 'Linha': 'c', 'Cupom': 'a', 'Botão vazado': 'o' };")
js = troca(js, "document.querySelectorAll('input[name=iin32]').forEach((r) => r.addEventListener('change', op32Salva));",
           "document.querySelectorAll('input[name=iin32]').forEach((r) => r.addEventListener('change', () => { op32Mostra('mostraIns32', OP32_INS[r.value]); op32Salva(); }));")
js = troca(js, '// proposta "o Continuar como objeto e o carimbo no verde" do Início (28/12/2026, rodada 32)', '// proposta "a folha, o camaleão e o link sem carimbo" do Início (28/12/2026, rodada 32)')
js = js.replace('32', '33')
assert 'inicio-op2-33' in js and 'rodada: 33' in js and 'mostraCont33' in js and 'mostraIns33' in js and 'aoPontoSuaveOp33' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
