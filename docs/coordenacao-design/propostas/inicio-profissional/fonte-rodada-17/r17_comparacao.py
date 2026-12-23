"""Rodada 17: monta a página de comparação (inicio-pro17.html) a partir da página da rodada 16.
Uso: python3 r17_comparacao.py <inicio-pro16.html> <inicio-pro17.html>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para, n=1):
    global s
    assert s.count(de) == n, f'achei {s.count(de)}: {de[:90]!r}'
    s = s.replace(de, para)


def corta(de, ate, para):
    """troca o trecho que vai de `de` (incluído) até `ate` (não incluído)"""
    global s
    assert s.count(de) == 1 and s.count(ate) >= 1, (s.count(de), s.count(ate), de[:60])
    i = s.index(de)
    j = s.index(ate, i)
    s = s[:i] + para + s[j:]


troca('<title>Aba Início: títulos variados e plano sem caixa</title>', '<title>Aba Início: primeiro acesso</title>')
corta('<meta name="claude:search"', '<style>',
      '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, rodada 17: a tela de quem acabou de entrar. '
      'No lugar de Continue de onde parou aparece uma mensagem de boas-vindas; o cartão de cima pergunta qual prova o aluno vai fazer; a meta da semana é '
      'criada na própria caixa; a Preparação fica na tela com uma mensagem de início até a prova ser escolhida; o título Plano de hoje '
      'fica numa cápsula. Com botões para ver o primeiro acesso ou o aluno que já estuda, a cápsula clara ou escura e três textos de boas-vindas.">\n')

# os botões de cima
corta('      <div class="seg seg-teste" id="pista"', '    </div>\n    <div>\n      <div class="seg" id="vista"',
      '      <div class="seg seg-teste" id="aluno" role="group" aria-label="Qual aluno mostrar"><button type="button" data-a="novo" aria-pressed="true">Primeiro acesso</button><button type="button" data-a="ativo" aria-pressed="false">Já estudando</button></div>\n'
      '      <div class="seg" id="plano" role="group" aria-label="Título do Plano de hoje"><button type="button" data-c="clara" aria-pressed="true">Cápsula clara</button><button type="button" data-c="escura" aria-pressed="false">Cápsula escura</button></div>\n'
      '      <div class="seg" id="texto" role="group" aria-label="Texto de boas-vindas"><button type="button" data-t="1" aria-pressed="true">Texto 1</button><button type="button" data-t="2" aria-pressed="false">Texto 2</button><button type="button" data-t="3" aria-pressed="false">Texto 3</button></div>\n'
      '      <div class="seg" id="prep" role="group" aria-label="A Preparação antes de escolher a prova"><button type="button" data-q="mensagem" aria-pressed="true">Preparação com mensagem</button><button type="button" data-q="some" aria-pressed="false">Sem a Preparação</button></div>\n'
      '      <div class="seg" id="acoes"><button type="button" id="bt-zero">Recomeçar</button></div>\n')
corta('  <p class="nota" id="nota">', '  <div class="lado so-depois" id="lado">',
      '  <p class="nota" id="nota">Toque em tudo: escolha a prova, crie a meta, monte o plano e comece uma tarefa para ver cada bloco aparecer.</p>\n')
troca('<h3>Antes<small>como você viu por último</small></h3><div class="palco"><iframe id="antes" src="inicio/pro15.html?jeito=a"',
      '<h3>Antes<small>como você viu por último</small></h3><div class="palco"><iframe id="antes" src="inicio/pro16.html?jeito=a"')
troca('<h3>Depois<small>plano sem caixa e títulos variados</small></h3><div class="palco"><iframe id="depois" src="inicio/pro16.html?jeito=a" title="Aba Início: cartões do plano soltos e títulos variados"',
      '<h3>Depois<small>a tela de quem acabou de entrar</small></h3><div class="palco"><iframe id="depois" src="inicio/pro17.html?jeito=a&amp;aluno=novo" title="Aba Início: primeiro acesso"')

# o programa
troca("  let larg = 1440, pista = 'caixa';", "  let larg = 1440, aluno = 'novo', plano = 'clara', texto = '1', prep = 'mensagem';")
troca('parent.aoAlturaOp16) { parent.aoAlturaOp16();', 'parent.aoAlturaOp17) { parent.aoAlturaOp17();')
# o palco tem 1 px de borda em cima e embaixo: sem somar, os 2 últimos px da tela ficavam cortados
troca("palco.style.height = Math.ceil(h * s) + 'px';", "palco.style.height = (Math.ceil(h * s) + 2) + 'px';")
troca("grupo('larg', 'w', (v) => { larg = +v; menuDoAntes(); ajusta(); setTimeout(ajusta, 500); });", "grupo('larg', 'w', (v) => { larg = +v; ajusta(); setTimeout(ajusta, 500); });")
troca('parent.aoPontoOp16) { parent.aoPontoOp16(topo); return; }', 'parent.aoPontoOp17) { parent.aoPontoOp17(topo); return; }')
corta("  const mostraPista = () =>", "  // a página de dentro avisa quando muda de altura",
      """  // a página de dentro pede para a página ir até um bloco dela (o botão das boas-vindas, o do primeiro simulado)
  window.irPara17 = (y) => mostra(Math.max(0, y));
  const endereco = () => 'inicio/pro17.html?jeito=a&aluno=' + aluno + '&plano17=' + plano + '&texto17=' + texto + '&prep17=' + prep;
  const recomeca = () => { depois.src = endereco(); };
  // qual aluno: quem acabou de entrar ou quem já estuda (a tela da rodada 16, com a cápsula e o botão de mudar a meta)
  window.mostraAluno17 = (v) => { aluno = v === 'ativo' ? 'ativo' : 'novo'; marca('aluno', 'a', aluno); recomeca(); };
  // o título do plano e o texto de boas-vindas trocam na hora; a página de fora também chama isto
  window.mostraPlano17 = (v) => { plano = v === 'escura' ? 'escura' : 'clara'; marca('plano', 'c', plano); try { depois.contentWindow.mudaPlano17(plano); } catch (e) { recomeca(); } };
  window.mostraTexto17 = (v) => { texto = ['1', '2', '3'].includes(String(v)) ? String(v) : '1'; marca('texto', 't', texto); try { depois.contentWindow.mudaTexto17(texto); } catch (e) { recomeca(); } };
  // antes de escolher a prova: a Preparação com a mensagem de início, ou a forma anterior, sem o bloco e com os resultados na linha inteira
  window.mostraPrep17 = (v) => { prep = v === 'some' ? 'some' : 'mensagem'; marca('prep', 'q', prep); try { depois.contentWindow.mudaPrep17(prep); ajusta(); } catch (e) { recomeca(); } };
  grupo('prep', 'q', (v) => window.mostraPrep17(v));
  grupo('aluno', 'a', (v) => window.mostraAluno17(v));
  grupo('plano', 'c', (v) => window.mostraPlano17(v));
  grupo('texto', 't', (v) => window.mostraTexto17(v));
  document.getElementById('bt-zero').addEventListener('click', recomeca);
""")
troca('if (parent !== window && parent.aoRotaOp16) fora = parent;', 'if (parent !== window && parent.aoRotaOp17) fora = parent;')
troca('if (fora) { fora.aoRotaOp16(rota, topo); return; }', 'if (fora) { fora.aoRotaOp17(rota, topo); return; }')
corta('  // o "antes" (rodada 15) também aparece inteiro', '  addEventListener(\'resize\', ajusta);',
      "  quadros.forEach((f) => f.addEventListener('load', () => { ajusta(); setTimeout(ajusta, 400); setTimeout(ajusta, 1200); }));\n")

assert 'Op16' not in s and 'pista' not in s.lower().replace('pista de', ''), [l[:120] for l in s.split('\n') if 'Op16' in l or 'ista' in l]
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
