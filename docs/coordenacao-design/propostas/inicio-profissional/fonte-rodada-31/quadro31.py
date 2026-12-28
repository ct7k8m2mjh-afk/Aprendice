#!/usr/bin/env python3
"""Rodada 31: o quadro de comparação (antes = rodada 30, depois = rodada 31), feito a partir do quadro da rodada 30.
No alto, as três formas do "Continuar" e as três do link de inscrição, lado a lado: clicar numa troca a tela de baixo.
Uso: python3 quadro31.py <pasta da página>"""
import os, sys
PAG = sys.argv[1]
s = open(os.path.join(PAG, 'inicio-pro30.html'), encoding='utf-8').read()


def troca(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + '''<title>Aba Início: o Continuar e o link de inscrição</title>
<meta name="claude:search" content="Protótipo clicável da aba Início de um site de estudos para vestibular, rodada 31. Três formas para o Continuar do cartão Continue de onde parou (trilha de questões, anel de progresso, deslizar) e três para o link de inscrição da prova (cupom, carimbo, linha), lado a lado, com o antes e o depois.">
''' + s[b:]

# ----- estilos da vitrine (as formas lado a lado)
troca('  .atalho { align-self: flex-end;', '''  .vit { margin: 0 0 18px; }
  .vit h3 { margin: 0 0 8px; font: 800 17px/1.2 'Inter Tight', system-ui, sans-serif; letter-spacing: -.02em; }
  .vit h3 small { font: 400 15px 'Familjen Grotesk', system-ui, sans-serif; color: var(--suave); margin-left: 6px; letter-spacing: 0; }
  .vit-l { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; padding: 4px; }
  .vit-l button { display: grid; grid-template-rows: auto auto 1fr; gap: 4px; padding: 0 0 12px; border: 1px solid var(--linha); border-radius: 14px; background: var(--cartao); color: var(--texto); text-align: left; cursor: pointer; overflow: hidden;
    font: 400 15px/1.35 'Familjen Grotesk', system-ui, sans-serif; transition: transform .2s ease, box-shadow .2s ease; }
  .vit-l img { display: block; width: 100%; height: auto; border-bottom: 1px solid var(--linha); margin-bottom: 6px; }
  .vit-l b { padding: 0 14px; font: 800 16px/1.2 'Inter Tight', system-ui, sans-serif; letter-spacing: -.02em; }
  .vit-l span { padding: 0 14px; color: var(--suave); }
  .vit-l b i { font: 700 12.5px/1 'Familjen Grotesk', system-ui, sans-serif; letter-spacing: 0; margin-left: 8px; padding: 3px 8px 4px; border-radius: 99px; background: #B6D312; color: #17181C; vertical-align: 2px; visibility: hidden; }
  .vit-l button[aria-pressed="true"] { border-color: #B6D312; box-shadow: 0 0 0 3px #B6D312, 0 14px 18px -14px rgb(60 70 10 / .55); transform: translateY(-2px); }
  .vit-l button[aria-pressed="true"] b i { visibility: visible; }
  .sem-formas .vit-l button[aria-pressed="true"] { border-color: var(--linha); box-shadow: none; transform: none; }
  .sem-formas .vit-l button[aria-pressed="true"] b i { visibility: hidden; }
  .vit-l button:hover { transform: translateY(-2px); }
  .vit-l button:focus-visible { outline: 3px solid #5F6F05; outline-offset: 3px; }
  @media (prefers-reduced-motion: reduce) { .vit-l button { transition: none; } }
  .atalho { align-self: flex-end;''')

# ----- os controles: sai o atalho da pista (assunto da rodada 30)
troca('      <button type="button" class="atalho" id="abre-est">Abrir Minhas estatísticas</button>\n',
      '      <div class="campo"><span id="cont-r">Continuar</span><div class="seg" id="cont-s" role="group" aria-labelledby="cont-r"><button type="button" data-c="a" aria-pressed="true">Trilha</button><button type="button" data-c="b" aria-pressed="false">Anel</button><button type="button" data-c="c" aria-pressed="false">Deslizar</button></div></div>\n'
      '      <div class="campo"><span id="lnk-r">Link de inscrição</span><div class="seg" id="lnk-s" role="group" aria-labelledby="lnk-r"><button type="button" data-i="a" aria-pressed="false">Cupom</button><button type="button" data-i="b" aria-pressed="true">Carimbo</button><button type="button" data-i="c" aria-pressed="false">Linha</button></div></div>\n')

FORMAS = '''  <div class="vit"><h3>Continuar<small>três formas; clique numa para ver funcionando na tela</small></h3><div class="vit-l" id="cont">
    <button type="button" data-c="a" aria-pressed="true"><img src="inicio/r31/cont-a.webp" width="940" height="300" alt=""><b>Trilha<i>na tela</i></b><span>Uma bolinha por questão. As feitas ficam cheias e a próxima é a tecla.</span></button>
    <button type="button" data-c="b" aria-pressed="false"><img src="inicio/r31/cont-b.webp" width="940" height="300" alt=""><b>Anel<i>na tela</i></b><span>Sem botão: o cartão inteiro leva de volta, e o anel mostra o quanto já foi.</span></button>
    <button type="button" data-c="c" aria-pressed="false"><img src="inicio/r31/cont-c.webp" width="940" height="300" alt=""><b>Deslizar<i>na tela</i></b><span>Arraste a seta até o fim do trilho. Um toque nela também vale.</span></button>
  </div></div>
  <div class="vit"><h3>Link de inscrição<small>três formas</small></h3><div class="vit-l" id="lnk">
    <button type="button" data-i="a" aria-pressed="false"><img src="inicio/r31/ins-a.webp" width="1352" height="624" alt=""><b>Cupom<i>na tela</i></b><span>A ponta do canhoto, do mesmo papel, depois do picote. Sem o endereço.</span></button>
    <button type="button" data-i="b" aria-pressed="true"><img src="inicio/r31/ins-b.webp" width="1352" height="624" alt=""><b>Carimbo<i>na tela</i></b><span>Vira um carimbo no ingresso, e o canhoto fica só com a data.</span></button>
    <button type="button" data-i="c" aria-pressed="false"><img src="inicio/r31/ins-c.webp" width="1352" height="624" alt=""><b>Linha<i>na tela</i></b><span>Só o texto sublinhado com a seta, sem caixa.</span></button>
  </div></div>
'''
troca('  <div class="topo">\n', FORMAS + '  <div class="topo" id="topo">\n')
troca('  <p class="nota" id="nota">Clique no botão verde para abrir a pista. Cada parada agora é um canteiro com o nome em cima e a legenda de cada número. Em “Primeiro acesso”, as boas-vindas ficam só com a mensagem.</p>\n',
      '  <p class="nota" id="nota">Tudo funciona na tela: o Continuar leva para o estudo, e o link mostra o site de inscrição que ele abre. Troque de prova na aba do ingresso para ver o link mudar.</p>\n')
troca('<h3>Antes<small>as estatísticas soltas na grama; boas-vindas com botão</small></h3>', '<h3>Antes<small>o botão verde “Continuar” e a faixa escura do link</small></h3>')
troca('title="Aba Início como estava na rodada 29"', 'title="Aba Início como estava na rodada 30"')
troca('<h3>Depois<small>um canteiro por parada, com título e legenda</small></h3>', '<h3>Depois<small>a forma escolhida aqui em cima</small></h3>')
troca('<iframe id="depois" src="inicio/pro30.html?jeito=a&amp;aluno=ativo&amp;ins29=b" title="Aba Início: a pista em canteiros" scrolling="no">',
      '<iframe id="depois" src="inicio/pro31.html?jeito=a&amp;aluno=ativo&amp;cont31=a&amp;ins31=b" title="Aba Início: o Continuar e o link de inscrição" scrolling="no">')

# ----- o programa
troca("let larg = 1440, aluno = 'ativo', ins = 'b', abre = '', vista = 'depois';", "let larg = 1440, aluno = 'ativo', cont = 'a', ins = 'b', vista = 'depois';")
troca("const PAGINA = { antes: 'pro29', depois: 'pro30' };", "const PAGINA = { antes: 'pro30', depois: 'pro31' };")
troca("const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + '&ins29=' + ins + (abre ? '&abre29=' + abre : '');",
      "const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro31' ? '&cont31=' + cont + '&ins31=' + ins : '&ins29=b');")
a = s.index("  // o atalho para a tela nova: a pista das estatísticas")
b = s.index("  // a página de dentro avisa quando muda de altura")
s = s[:a] + """  // as formas: a tela do depois troca na hora, sem recarregar; se ela estava escondida, aparece
  const naTela = (nome, v) => { if (aluno !== 'ativo') { window.mostraAluno31('ativo'); return; } if (!soDepois()) return; try { depois.contentWindow[nome](v); } catch (e) { depois.src = endereco('pro31'); } };
  window.mostraCont31 = (v) => { if (!['a', 'b', 'c'].includes(v)) return; cont = v; marca('cont', 'c', v); marca('cont-s', 'c', v); naTela('mudaCont31', v); };
  window.mostraIns31 = (v) => { if (!['a', 'b', 'c'].includes(v)) return; ins = v; marca('lnk', 'i', v); marca('lnk-s', 'i', v); naTela('mudaIns31', v); };
  // clicar numa miniatura leva a página até a tela, onde os mesmos controles ficam à mão
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desce = () => {
    const y = document.getElementById('topo').getBoundingClientRect().top + scrollY;
    try { if (parent !== window && parent.aoPontoSuaveOp31) { parent.aoPontoSuaveOp31(y); return; } } catch (e) { /* aberta sozinha */ }
    scrollTo({ top: Math.max(0, y - 12), behavior: calmo ? 'auto' : 'smooth' });
  };
  grupo('cont', 'c', (v) => { window.mostraCont31(v); desce(); });
  grupo('lnk', 'i', (v) => { window.mostraIns31(v); desce(); });
  grupo('cont-s', 'c', (v) => window.mostraCont31(v));
  grupo('lnk-s', 'i', (v) => window.mostraIns31(v));
""" + s[b:]
troca('mostraAluno30', 'mostraAluno31', 2)
# no primeiro acesso não há cartão de continuar nem link: a nota avisa (e escolher uma forma volta para quem já estuda)
troca("window.mostraAluno31 = (v) => { aluno = v === 'novo' ? 'novo' : 'ativo'; marca('aluno', 'a', aluno); carrega(true); };",
      "const NOTA = document.getElementById('nota').textContent;\n  window.mostraAluno31 = (v) => { aluno = v === 'novo' ? 'novo' : 'ativo'; marca('aluno', 'a', aluno); document.getElementById('nota').textContent = aluno === 'novo' ? 'No primeiro acesso ainda não há de onde continuar, e o link de inscrição só aparece depois de escolher a prova. Clique numa forma para voltar a ver quem já está estudando.' : NOTA; document.body.classList.toggle('sem-formas', aluno === 'novo'); carrega(true); };")
for nome in ('aoAlturaOp30', 'aoPontoOp30', 'aoRotaOp30'):
    assert nome in s, nome
    s = s.replace(nome, nome.replace('30', '31'))
assert 'abre' not in s.split('<script>')[1].replace('aberta', ''), 'sobrou o atalho da pista'
open(os.path.join(PAG, 'inicio-pro31.html'), 'w', encoding='utf-8').write(s)
print('inicio-pro31.html', len(s.encode('utf-8')))
