#!/usr/bin/env python3
"""Rodada 36: o quadro de comparação (antes: o exemplo parado em Biologia, questão 7; depois: o cartão acompanha o
estudo), com os exemplos para tocar. Sai do quadro da rodada 35. Uso: python3 quadro36.py <pasta da página>"""
import html, json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro35.html'), encoding='utf-8').read()
EX = json.load(open(os.path.join(AQUI, 'ex36.json'), encoding='utf-8'))


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


e = html.escape
a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: o Continuar acompanha o estudo</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 36. O cartão Continue de onde parou mostra sempre a matéria, o conteúdo e a questão em que o aluno parou; a folha com o camaleão mostra o mesmo número. Com exemplos em várias matérias e um teste dentro da tela.">
''' + s[b:]
troca('</style>', '.vit-l.ex36 button[aria-pressed="true"] b i { visibility: visible; }\n.vit-l.ex36 { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.vit-l.ex36 img { aspect-ratio: 2296 / 364; }\n</style>')
a = s.index('  <div class="vit"><h3>Continuar<small>'); b = s.index('  <div class="topo" id="topo">')
bts = ''.join(f'''
    <button type="button" data-i="{i}" aria-pressed="{'true' if i == 0 else 'false'}"><img src="inicio/r36/ex-{i}.webp" width="2296" height="364" alt="O cartão Continue de onde parou em {e(x['mat'])}, {e(x['sub'])}, com a folha na questão {x['k']} e o camaleão apontando para ela."><b>{e(x['mat'])}, questão {x['k']}<i>na tela</i></b><span>{e(x['sub'])}. Questão {x['k']} de {x['n']}.</span></button>''' for i, x in enumerate(EX))
s = s[:a] + f'''  <div class="vit"><h3>Exemplos<small>toque em um para ver na tela</small></h3><div class="vit-l ex36" id="ex" role="group" aria-label="Exemplos de estudo">{bts}
  </div></div>
''' + s[b:]
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a)
s = s[:a] + '<p class="nota" id="nota">Tudo funciona na tela: clique no cartão, avance algumas questões em “Para testar” e volte ao Início; o cartão mostra a questão em que você parou. Começar outra matéria no plano de estudos também muda o cartão.' + s[b:]
troca('<h3>Antes<small>só a folha</small></h3>', '<h3>Antes<small>o exemplo parado: sempre Biologia, questão 7</small></h3>')
troca('title="Aba Início com a folha no Continuar"', 'title="Aba Início com o Continuar parado em Biologia, questão 7"')
troca('<h3>Depois<small>a folha com o camaleão</small></h3>', '<h3>Depois<small>o cartão acompanha o que você estava fazendo</small></h3>')
troca('<iframe id="depois" src="inicio/pro35.html?jeito=a&amp;aluno=ativo&amp;cont33=d" title="Aba Início: a folha com o camaleão apontando" scrolling="no">',
      '<iframe id="depois" src="inicio/pro36.html?jeito=a&amp;aluno=ativo" title="Aba Início: o Continuar acompanha o estudo" scrolling="no">')
troca("let larg = 1440, vista = 'depois';", "let larg = 1440, vista = 'depois', ex = 0, irAoCartao = false;")
troca("const endereco = (qual) => qual === 'depois' ? 'inicio/pro35.html?jeito=a&aluno=ativo&cont33=d' : 'inicio/pro33.html?jeito=a&aluno=ativo&cont33=b';",
      "// o depois abre no que foi estudado por último (a tela guarda); só o toque num exemplo manda abrir naquele exemplo\n  const endereco = (qual) => qual === 'depois' ? 'inicio/pro36.html?jeito=a&aluno=ativo' : 'inicio/pro35.html?jeito=a&aluno=ativo&cont33=d';")
troca("  // leva a página do artefato até um ponto da tela de dentro (y medido na página de dentro)\n", '''  // os exemplos: o cartão do "depois" passa a mostrar aquele estudo, e a página vai até ele
  const mostraEx = (i) => {
    ex = i; marca('ex', 'i', String(i));
    if (vista === 'antes') document.querySelector('#vista button[data-v="depois"]').click();
    let feito = false;
    try { feito = !!depois.contentWindow.mostraOnde36 && depois.contentWindow.mostraOnde36(i); } catch (e) { feito = false; }
    if (!feito) { irAoCartao = true; depois.src = endereco('depois') + '&onde36=' + i; return; }
    ajusta(); vaiAoCartao();
  };
  const vaiAoCartao = () => { try { const c = depois.contentDocument.querySelector('.nv-cont'); if (c) mostra(Math.max(0, c.getBoundingClientRect().top + depois.contentWindow.scrollY - 150)); } catch (e) { /* sem a tela, fica onde está */ } };
  depois.addEventListener('load', () => { if (!irAoCartao) return; setTimeout(() => { if (irAoCartao && depois.contentWindow.mostraOnde36) { irAoCartao = false; ajusta(); vaiAoCartao(); } }, 900); });
  // a tela avisa qual exemplo está nela (-1: o cartão já mudou pelo estudo)
  window.aoOnde36 = (i) => { if (i >= 0) ex = i; marca('ex', 'i', String(i)); };
  document.querySelectorAll('#ex button').forEach((b) => b.addEventListener('click', () => mostraEx(+b.dataset.i)));
  window.mostraEx36 = mostraEx;
  // leva a página do artefato até um ponto da tela de dentro (y medido na página de dentro)
''')
for nome in ('aoAlturaOp35', 'aoPontoOp35', 'aoRotaOp35'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('35', '36'))
assert 'Op35' not in s and 'r35/' not in s
open(os.path.join(PAG, 'inicio-pro36.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro36.html', len(s.encode('utf-8')))
