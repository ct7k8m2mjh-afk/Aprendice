#!/usr/bin/env python3
"""Rodada 34: põe a proposta dos textos do ingresso no alto da página do artefato "Alterações Aaron", sem tirar nada.
A seção e o programa saem dos da rodada 33. Uso: python3 indice34.py <index.html>"""
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r34' not in s and 'inicio-r33' in s


def troca(t, velho, novo, n=1):
    assert t.count(velho) == n, (t.count(velho), velho[:80])
    return t.replace(velho, novo)


s = troca(s, '<div class="escolha-resumo">Início, rodada 33: <b id="r-iop33">nenhuma</b>',
          '<div class="escolha-resumo">Início, rodada 34: <b id="r-iop34">nenhuma</b> · Início, rodada 33: <b id="r-iop33">nenhuma</b>')

# ----- a seção
a = s.index('  <section id="inicio-r33" style="scroll-margin-top: 150px">')
b = s.index('  <section id="inicio-r32" style="scroll-margin-top: 150px">')
sec = s[a:b]
i = sec.index('    <h3 style="margin:22px 0 0">Continuar: qual fica?</h3>')
j = sec.index('    <div class="comentario"')
op = lambda nome, txt: f'      <div class="op"><div class="op-txt"><span class="frase">{nome}</span><p>{txt}</p><label class="marcar"><input type="radio" name="ico33" value="{nome}"> Escolher</label></div></div>\n'
sec = (sec[:i] + '    <h3 style="margin:22px 0 0">Qual versão fica?</h3>\n    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">\n'
       + op('Selecione seu vestibular', 'Canhoto: “O estudo segue o vestibular selecionado.”')
       + op('Selecione sua prova', 'Canhoto: “O conteúdo é priorizado conforme a prova.”')
       + op('Defina sua prova-alvo', 'Canhoto: “Questões e simulados seguem a prova.”')
       + op('Nenhuma delas', 'Escreva embaixo o que mudar.')
       + '    </div>\n' + sec[j:])
sec = troca(sec, '<h2>Aba Início: a folha, o camaleão e o link sem carimbo</h2>', '<h2>Aba Início: os textos do ingresso no primeiro acesso</h2>')
sec = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">Três versões mais diretas e formais para o título, o campo de busca e a frase do canhoto verde. Clique numa miniatura para ver na tela.</p>', sec, count=1, flags=re.S)
sec = troca(sec, 'title="Aba Início: a folha, o camaleão e o link sem carimbo"', 'title="Aba Início: os textos do ingresso no primeiro acesso"')
sec = troca(sec, 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma delas e Nenhuma das três)"', 'placeholder="Comentário sobre esta proposta (obrigatório em Nenhuma delas)"')
sec = sec.replace('33', '34')
assert sec.count('name="ico34"') == 4 and 'iin34' not in sec and 'id="op34-quadro" src="inicio-pro34.html"' in sec
s = s[:a] + sec + s[a:]   # a proposta nova vai antes de todas
# a tela da rodada 33 deixa de carregar junto com a página (só quando aparece)
s = troca(s, '<iframe id="op33-quadro" src="inicio-pro33.html"', '<iframe id="op33-quadro" loading="lazy" src="inicio-pro33.html"')

# ----- o programa
a = s.index('  // proposta "a folha, o camaleão e o link sem carimbo" do Início (28/12/2026, rodada 33)')
b = s.index('  // proposta "', a + 10)
js = s[a:b]
js = troca(js, "const op33Le = () => ({ comentario: op33Obs.value.trim().slice(0, 4000), continuar: op33Marcado('ico33'), inscricao: op33Marcado('iin33') });",
           "const op33Le = () => ({ comentario: op33Obs.value.trim().slice(0, 4000), texto: op33Marcado('ico33') });")
js = troca(js, "const op33Resumo = () => { const d = op33Le(), t = [d.continuar ? 'continuar: ' + d.continuar.toLowerCase() : '', d.inscricao ? 'link: ' + d.inscricao.toLowerCase() : ''].filter(Boolean).join(', '); document.getElementById('r-iop33').textContent = t || 'nenhuma'; };",
           "const op33Resumo = () => { const d = op33Le(); document.getElementById('r-iop33').textContent = d.texto || 'nenhuma'; };")
js = troca(js, "const op33Falta = (d) => (d.continuar === 'Nenhuma delas' || d.inscricao === 'Nenhuma das três') && !d.comentario;", "const op33Falta = (d) => d.texto === 'Nenhuma delas' && !d.comentario;")
js = troca(js, "const OP33_CONT = { 'Folha': 'b', 'Camaleão com a folha': 'c1', 'Camaleão pela lateral': 'c2', 'Camaleão de perto': 'c3' }, OP33_INS = { 'Linha': 'c', 'Cupom': 'a', 'Botão vazado': 'o' };",
           "const OP33_CONT = { 'Selecione seu vestibular': 'a', 'Selecione sua prova': 'b', 'Defina sua prova-alvo': 'c' };")
js = troca(js, "op33Mostra('mostraCont33', OP33_CONT[r.value]);", "op33Mostra('mostraTexto33', OP33_CONT[r.value]);")
js = troca(js, "  document.querySelectorAll('input[name=iin33]').forEach((r) => r.addEventListener('change', () => { op33Mostra('mostraIns33', OP33_INS[r.value]); op33Salva(); }));\n", '')
js = troca(js, "    document.querySelectorAll('input[name=ico33]').forEach((r) => { r.checked = r.value === String(d.continuar || ''); });\n    document.querySelectorAll('input[name=iin33]').forEach((r) => { r.checked = r.value === String(d.inscricao || ''); });\n",
           "    document.querySelectorAll('input[name=ico33]').forEach((r) => { r.checked = r.value === String(d.texto || ''); });\n")
js = troca(js, '// proposta "a folha, o camaleão e o link sem carimbo" do Início (28/12/2026, rodada 33)', '// proposta "os textos do ingresso no primeiro acesso" do Início (28/12/2026, rodada 33)')
js = js.replace('33', '34')
assert 'inicio-op2-34' in js and 'rodada: 34' in js and 'mostraTexto34' in js and 'iin34' not in js and 'aoPontoSuaveOp34' in js
s = s[:a] + js + s[a:]
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s.encode('utf-8')), 'seções:', len(re.findall(r'<section id="', s)))
