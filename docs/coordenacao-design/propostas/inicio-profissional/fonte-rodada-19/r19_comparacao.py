"""Rodada 19: monta a página de comparação (inicio-pro19.html) a partir da página da rodada 18.
Uso: python3 r19_comparacao.py <inicio-pro18.html> <inicio-pro19.html>"""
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


troca('<title>Aba Início: ajustes finos</title>', '<title>Aba Início: novos ajustes</title>')
corta('<meta name="claude:search"', '<style>',
      '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, rodada 19: novos ajustes na tela de quem acabou '
      'de entrar. O cartão da prova vira um bilhete com a emenda do preto com o verde refeita e textos novos em opções; o plano passa a se chamar Monte seu '
      'plano de estudos e, depois de montado, Plano de estudos; a meta da semana aceita o número que o aluno digitar e a tecla fica verde com o dedo por cima; '
      'o cartão Sua preparação deixa de ficar vazio. Com botões para ver o primeiro acesso ou o aluno que já estuda, três títulos e três frases para a parte verde.">\n')

# os botões de cima: o título e a frase da parte verde
troca('<div class="seg" id="provat" role="group" aria-label="Título do cartão da prova"><button type="button" data-p="1" aria-pressed="true">Título 1</button><button type="button" data-p="2" aria-pressed="false">Título 2</button><button type="button" data-p="3" aria-pressed="false">Título 3</button></div>\n',
      '<div class="seg" id="provat" role="group" aria-label="Título do cartão da prova"><button type="button" data-p="1" aria-pressed="true">Título 1</button><button type="button" data-p="2" aria-pressed="false">Título 2</button><button type="button" data-p="3" aria-pressed="false">Título 3</button></div>\n'
      '      <div class="seg" id="verdet" role="group" aria-label="Frase da parte verde do cartão da prova"><button type="button" data-v="1" aria-pressed="true">Verde 1</button><button type="button" data-v="2" aria-pressed="false">Verde 2</button><button type="button" data-v="3" aria-pressed="false">Verde 3</button></div>\n')
corta('  <p class="nota" id="nota">', '  <div class="lado so-depois" id="lado">',
      '  <p class="nota" id="nota">Toque em tudo: troque o título e a frase verde, digite a sua meta, monte o plano. Em "Antes e depois" a tela anterior fica ao lado.</p>\n')
troca('<iframe id="antes" src="inicio/pro17.html?jeito=a&amp;aluno=novo"', '<iframe id="antes" src="inicio/pro18.html?jeito=a&amp;aluno=novo"')
troca('<h3>Depois<small>com os ajustes finos</small></h3><div class="palco"><iframe id="depois" src="inicio/pro18.html?jeito=a&amp;aluno=novo" title="Aba Início: ajustes finos"',
      '<h3>Depois<small>com os novos ajustes</small></h3><div class="palco"><iframe id="depois" src="inicio/pro19.html?jeito=a&amp;aluno=novo" title="Aba Início: novos ajustes"')

# o programa
troca("  let larg = 1440, aluno = 'novo', provat = '1';", "  let larg = 1440, aluno = 'novo', provat = '1', verdet = '1';")
troca('parent.aoAlturaOp18) { parent.aoAlturaOp18();', 'parent.aoAlturaOp19) { parent.aoAlturaOp19();')
troca('parent.aoPontoOp18) { parent.aoPontoOp18(topo); return; }', 'parent.aoPontoOp19) { parent.aoPontoOp19(topo); return; }')
corta("  const endereco = (pagina) =>", "  document.getElementById('bt-zero').addEventListener('click', recomeca);",
      """  const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro19' ? '&prova19=' + provat + '&verde19=' + verdet : '');
  // o antes e o depois recomeçam juntos, no mesmo aluno, para dar para comparar
  const recomeca = () => { depois.src = endereco('pro19'); antes.src = endereco('pro18'); };
  // qual aluno: quem acabou de entrar ou quem já estuda
  // o título e a frase verde só existem no primeiro acesso: em "Já estudando" os botões deles saem
  window.mostraAluno19 = (v) => { aluno = v === 'ativo' ? 'ativo' : 'novo'; marca('aluno', 'a', aluno); ['provat', 'verdet'].forEach((g) => { document.getElementById(g).style.display = aluno === 'ativo' ? 'none' : ''; }); recomeca(); };
  // o título e a frase verde trocam na hora; a página de fora também chama isto
  window.mostraProva19 = (v) => { provat = ['1', '2', '3'].includes(String(v)) ? String(v) : '1'; marca('provat', 'p', provat); try { depois.contentWindow.mudaProva19(provat); } catch (e) { recomeca(); } };
  window.mostraVerde19 = (v) => { verdet = ['1', '2', '3'].includes(String(v)) ? String(v) : '1'; marca('verdet', 'v', verdet); try { depois.contentWindow.mudaVerde19(verdet); } catch (e) { recomeca(); } };
  grupo('aluno', 'a', (v) => window.mostraAluno19(v));
  grupo('provat', 'p', (v) => window.mostraProva19(v));
  grupo('verdet', 'v', (v) => window.mostraVerde19(v));
""")
troca('if (parent !== window && parent.aoRotaOp18) fora = parent;', 'if (parent !== window && parent.aoRotaOp19) fora = parent;')
troca('if (fora) { fora.aoRotaOp18(rota, topo); return; }', 'if (fora) { fora.aoRotaOp19(rota, topo); return; }')

assert 'Op18' not in s and 'mostraProva18' not in s and 'pro17' not in s, [l[:120] for l in s.split('\n') if 'Op18' in l or 'pro17' in l or 'mostraProva18' in l]
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
