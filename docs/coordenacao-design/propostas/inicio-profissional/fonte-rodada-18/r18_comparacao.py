"""Rodada 18: monta a página de comparação (inicio-pro18.html) a partir da página da rodada 17.
Uso: python3 r18_comparacao.py <inicio-pro17.html> <inicio-pro18.html>"""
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


troca('<title>Aba Início: primeiro acesso</title>', '<title>Aba Início: ajustes finos</title>')
corta('<meta name="claude:search"', '<style>',
      '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, rodada 18: ajustes finos na tela de quem acabou '
      'de entrar. O cartão da prova ganha um campo de busca, texto novo e cantos arredondados; as boas-vindas ganham o camaleão mascote e um degradê lima; '
      'a meta da semana volta a ser uma caixa escura com letras claras e números em teclas; Meus resultados ganha degradê e o camaleão chamando para correr; '
      'os cartões fechados do plano ficam mais largos. Com botões para ver o primeiro acesso ou o aluno que já estuda e três títulos para o cartão da prova.">\n')

# os botões de cima: quem é o aluno, o título do cartão da prova e recomeçar
corta('      <div class="seg" id="plano"', '      <div class="seg" id="acoes">',
      '      <div class="seg" id="provat" role="group" aria-label="Título do cartão da prova"><button type="button" data-p="1" aria-pressed="true">Título 1</button><button type="button" data-p="2" aria-pressed="false">Título 2</button><button type="button" data-p="3" aria-pressed="false">Título 3</button></div>\n')
corta('  <p class="nota" id="nota">', '  <div class="lado so-depois" id="lado">',
      '  <p class="nota" id="nota">Toque em tudo: busque a prova, crie a meta, monte o plano e feche os cartões. Em "Antes e depois" a tela anterior fica ao lado.</p>\n')
troca('<h3>Antes<small>como você viu por último</small></h3><div class="palco"><iframe id="antes" src="inicio/pro16.html?jeito=a"',
      '<h3>Antes<small>como você viu por último</small></h3><div class="palco"><iframe id="antes" src="inicio/pro17.html?jeito=a&amp;aluno=novo"')
troca('<h3>Depois<small>a tela de quem acabou de entrar</small></h3><div class="palco"><iframe id="depois" src="inicio/pro17.html?jeito=a&amp;aluno=novo" title="Aba Início: primeiro acesso"',
      '<h3>Depois<small>com os ajustes finos</small></h3><div class="palco"><iframe id="depois" src="inicio/pro18.html?jeito=a&amp;aluno=novo" title="Aba Início: ajustes finos"')

# o programa
troca("  let larg = 1440, aluno = 'novo', plano = 'clara', texto = '1', prep = 'mensagem';", "  let larg = 1440, aluno = 'novo', provat = '1';")
troca('parent.aoAlturaOp17) { parent.aoAlturaOp17();', 'parent.aoAlturaOp18) { parent.aoAlturaOp18();')
troca('parent.aoPontoOp17) { parent.aoPontoOp17(topo); return; }', 'parent.aoPontoOp18) { parent.aoPontoOp18(topo); return; }')
corta("  const endereco = () =>", "  // a página de dentro avisa quando muda de altura",
      """  const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro18' ? '&prova18=' + provat : '');
  // o antes e o depois recomeçam juntos, no mesmo aluno, para dar para comparar
  const recomeca = () => { depois.src = endereco('pro18'); antes.src = endereco('pro17'); };
  // qual aluno: quem acabou de entrar ou quem já estuda
  // o título do cartão da prova só existe no primeiro acesso: em "Já estudando" os botões dele saem
  window.mostraAluno18 = (v) => { aluno = v === 'ativo' ? 'ativo' : 'novo'; marca('aluno', 'a', aluno); document.getElementById('provat').style.display = aluno === 'ativo' ? 'none' : ''; recomeca(); };
  // o título do cartão da prova troca na hora; a página de fora também chama isto
  window.mostraProva18 = (v) => { provat = ['1', '2', '3'].includes(String(v)) ? String(v) : '1'; marca('provat', 'p', provat); try { depois.contentWindow.mudaProva18(provat); } catch (e) { recomeca(); } };
  grupo('aluno', 'a', (v) => window.mostraAluno18(v));
  grupo('provat', 'p', (v) => window.mostraProva18(v));
  document.getElementById('bt-zero').addEventListener('click', recomeca);
""")
troca('if (parent !== window && parent.aoRotaOp17) fora = parent;', 'if (parent !== window && parent.aoRotaOp18) fora = parent;')
troca('if (fora) { fora.aoRotaOp17(rota, topo); return; }', 'if (fora) { fora.aoRotaOp18(rota, topo); return; }')

assert 'Op17' not in s and 'mostraPlano17' not in s and 'prep17' not in s, [l[:120] for l in s.split('\n') if 'Op17' in l or 'prep17' in l]
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
