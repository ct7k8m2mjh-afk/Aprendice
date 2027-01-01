"""Rodada 20: monta a página de comparação (inicio-pro20.html) a partir da página da rodada 19.
Uso: python3 r20_comparacao.py <inicio-pro19.html> <inicio-pro20.html>"""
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


troca('<title>Aba Início: novos ajustes</title>', '<title>Aba Início: camaleão que acena e inscrição</title>')
corta('<meta name="claude:search"', '<style>',
      '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, rodada 20. No banner de boas-vindas, '
      'o camaleão mascote começa camuflado na caixa verde, ganha cor a partir do olho e dá um aceno; um toque nele faz acenar de novo. '
      'No cartão da prova, a parte verde ganha um cupom com o site oficial de inscrição da prova escolhida. '
      'Com botões para ver o primeiro acesso ou o aluno que já estuda, repetir a entrada do camaleão e comparar com a tela anterior.">\n')

troca('<div class="seg" id="acoes"><button type="button" id="bt-zero">Recomeçar</button></div>',
      '<div class="seg" id="acoes"><button type="button" id="bt-cm">Ver o camaleão de novo</button><button type="button" id="bt-zero">Recomeçar</button></div>')
corta('  <p class="nota" id="nota">', '  <div class="lado so-depois" id="lado">',
      '  <p class="nota" id="nota">O camaleão começa camuflado e acena; toque nele para acenar de novo. Escolha uma prova para ver o site de inscrição na parte verde.</p>\n')
troca('<iframe id="antes" src="inicio/pro18.html?jeito=a&amp;aluno=novo"', '<iframe id="antes" src="inicio/pro19.html?jeito=a&amp;aluno=novo"')
troca('<h3>Depois<small>com os novos ajustes</small></h3><div class="palco"><iframe id="depois" src="inicio/pro19.html?jeito=a&amp;aluno=novo" title="Aba Início: novos ajustes"',
      '<h3>Depois<small>com o aceno e a inscrição</small></h3><div class="palco"><iframe id="depois" src="inicio/pro20.html?jeito=a&amp;aluno=novo" title="Aba Início: camaleão que acena e inscrição"')

# o programa
troca('parent.aoAlturaOp19) { parent.aoAlturaOp19();', 'parent.aoAlturaOp20) { parent.aoAlturaOp20();')
troca('parent.aoPontoOp19) { parent.aoPontoOp19(topo); return; }', 'parent.aoPontoOp20) { parent.aoPontoOp20(topo); return; }')
troca("const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + (pagina === 'pro19' ? '&prova19=' + provat + '&verde19=' + verdet : '');",
      "const endereco = (pagina) => 'inicio/' + pagina + '.html?jeito=a&aluno=' + aluno + '&prova19=' + provat + '&verde19=' + verdet;")
troca("const recomeca = () => { depois.src = endereco('pro19'); antes.src = endereco('pro18'); };",
      "const recomeca = () => { depois.src = endereco('pro20'); antes.src = endereco('pro19'); };")
# o título e a frase verde agora existem no antes e no depois
troca("try { depois.contentWindow.mudaProva19(provat); } catch (e) { recomeca(); } };",
      "try { depois.contentWindow.mudaProva19(provat); antes.contentWindow.mudaProva19(provat); } catch (e) { recomeca(); } };")
troca("try { depois.contentWindow.mudaVerde19(verdet); } catch (e) { recomeca(); } };",
      "try { depois.contentWindow.mudaVerde19(verdet); antes.contentWindow.mudaVerde19(verdet); } catch (e) { recomeca(); } };")
troca("  document.getElementById('bt-zero').addEventListener('click', recomeca);",
      "  document.getElementById('bt-zero').addEventListener('click', recomeca);\n"
      "  // a entrada do camaleão toca uma vez só; este botão repete (e leva a página até ele)\n"
      "  document.getElementById('bt-cm').addEventListener('click', () => {\n"
      "    const vaiAoBanner = () => { try { const c = depois.contentDocument.querySelector('.nv-cont'); mostra(Math.max(0, c.getBoundingClientRect().top + depois.contentWindow.scrollY - 150)); } catch (e) { /* fica onde está */ } };\n"
      "    const deNovo = () => { depois.addEventListener('load', () => setTimeout(vaiAoBanner, 700), { once: true }); };\n"
      "    if (aluno !== 'novo') { deNovo(); window.mostraAluno19('novo'); return; }\n"
      "    let ok = false; try { ok = depois.contentWindow.reveCamaleao20(); } catch (e) { ok = false; }\n"
      "    if (!ok) { deNovo(); recomeca(); return; }\n"
      "    vaiAoBanner();\n"
      "  });")
troca('if (parent !== window && parent.aoRotaOp19) fora = parent;', 'if (parent !== window && parent.aoRotaOp20) fora = parent;')
troca('if (fora) { fora.aoRotaOp19(rota, topo); return; }', 'if (fora) { fora.aoRotaOp20(rota, topo); return; }')

assert 'Op19' not in s and 'pro18' not in s, [l[:120] for l in s.split('\n') if 'Op19' in l or 'pro18' in l]
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
