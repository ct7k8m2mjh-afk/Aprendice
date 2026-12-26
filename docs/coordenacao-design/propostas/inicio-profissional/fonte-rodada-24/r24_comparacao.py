"""Rodada 24: a página de comparação (inicio-pro24.html) a partir da da rodada 20 (inicio-pro20.html, como está no ar).
Antes = o camaleão da rodada 20 (inicio/pro20.html); depois = o da rodada 24 (inicio/pro24.html).
Só um dos dois roda de cada vez, a não ser em "Antes e depois": as duas telas dividem o mesmo processador, e o antes
rodando junto atrapalharia a fluidez do depois.
Uso: python3 r24_comparacao.py <inicio-pro20.html> <inicio-pro24.html>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para, vezes=1):
    global s
    assert s.count(de) == vezes, f'achei {s.count(de)}: {de[:90]!r}'
    s = s.replace(de, para)


troca('<title>Aba Início: camaleão que acena e inscrição</title>', '<title>Aba Início: camaleão mais fluido e mais rápido</title>')
ini = s.index('<meta name="claude:search" content="'); fim = s.index('">', ini)
s = s[:ini] + ('<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, rodada 24. O camaleão '
               'mascote do banner de boas-vindas ficou mais fluido (60 quadros por segundo em vez de 24) e mais rápido para sair da '
               'camuflagem e acenar. O desenho dele é o mesmo. Com botões para ver o antes, o depois ou os dois lado a lado, repetir a '
               'entrada do camaleão e trocar a largura da tela.') + s[fim:]

# só o que interessa nesta rodada: os botões de aluno, título e frase verde saem (o camaleão só existe no primeiro acesso)
a = s.index('      <div class="seg seg-teste" id="aluno"'); b = s.index('      <div class="seg" id="acoes">')
s = s[:a] + s[b:]
troca('<div class="seg" id="acoes"><button type="button" id="bt-cm">Ver o camaleão de novo</button><button type="button" id="bt-zero">Recomeçar</button></div>',
      '<div class="seg" id="acoes"><button type="button" id="bt-cm">Ver o camaleão de novo</button></div>')
troca('  .seg-teste button { font-weight: 700; }', '  .seg-teste button { font-weight: 700; }\n  #bt-cm { font-weight: 700; background: #B6D312; color: #17181C; }')
troca('<button type="button" data-v="depois" aria-pressed="true">Só o depois</button><button type="button" data-v="lado" aria-pressed="false">Antes e depois</button>',
      '<button type="button" data-v="antes" aria-pressed="false">Só o antes</button><button type="button" data-v="depois" aria-pressed="true">Só o depois</button><button type="button" data-v="lado" aria-pressed="false">Antes e depois</button>')
troca('<p class="nota" id="nota">O camaleão começa camuflado e acena; toque nele para acenar de novo. Escolha uma prova para ver o site de inscrição na parte verde.</p>',
      '<p class="nota" id="nota">O camaleão é o mesmo; mudou o movimento. Toque em "Ver o camaleão de novo" para repetir a entrada, e no próprio camaleão para ele acenar.</p>')
troca('  .lado.so-depois .col-antes { display: none; }',
      '  .lado.so-depois .col-antes { display: none; }\n  .lado.so-antes { grid-template-columns: 1fr; }\n  .lado.so-antes .col-depois { display: none; }')
troca('<div class="col col-antes"><h3>Antes<small>como você viu por último</small></h3><div class="palco"><iframe id="antes" src="inicio/pro19.html?jeito=a&amp;aluno=novo" title="Aba Início como você viu por último" scrolling="no"></iframe></div></div>',
      '<div class="col col-antes"><h3>Antes<small>o camaleão de hoje</small></h3><div class="palco"><iframe id="antes" src="about:blank" title="Aba Início com o camaleão de hoje" scrolling="no"></iframe></div></div>')
troca('<div class="col"><h3>Depois<small>com o aceno e a inscrição</small></h3><div class="palco"><iframe id="depois" src="inicio/pro20.html?jeito=a&amp;aluno=novo" title="Aba Início: camaleão que acena e inscrição" scrolling="no"></iframe></div></div>',
      '<div class="col col-depois"><h3>Depois<small>mais fluido e mais rápido</small></h3><div class="palco"><iframe id="depois" src="inicio/pro24.html?jeito=a&amp;aluno=novo" title="Aba Início: camaleão mais fluido e mais rápido" scrolling="no"></iframe></div></div>')

# os avisos para a página de fora
troca('parent.aoAlturaOp20', 'parent.aoAlturaOp24', 2)
troca('parent.aoPontoOp20', 'parent.aoPontoOp24', 2)
troca('parent.aoRotaOp20', 'parent.aoRotaOp24')

# o que está à vista: só essas telas ficam carregadas
troca("  grupo('vista', 'v', (v) => { lado.classList.toggle('so-depois', v === 'depois'); ajusta(); setTimeout(ajusta, 500); });",
      "  let vista = 'depois';\n"
      "  const PAGINA = { antes: 'pro20', depois: 'pro24' };\n"
      "  const aVista = (f) => vista === 'lado' || (f === antes ? vista === 'antes' : vista === 'depois');\n"
      "  const emBranco = (f) => { try { return !f.contentWindow.__cm20 && !/inicio\\/pro2/.test(f.contentWindow.location.href); } catch (e) { return true; } };\n"
      "  // a tela escondida é esvaziada: as duas dividem o mesmo processador, e uma rodando escondida atrapalharia a outra\n"
      "  const carrega = (tudo) => quadros.forEach((f) => { const nome = f === antes ? 'antes' : 'depois'; if (!aVista(f)) { if (!emBranco(f)) f.src = 'about:blank'; } else if (tudo || emBranco(f)) f.src = endereco(PAGINA[nome]); });\n"
      "  grupo('vista', 'v', (v) => { vista = v; lado.classList.toggle('so-depois', v === 'depois'); lado.classList.toggle('so-antes', v === 'antes'); carrega(false); ajusta(); setTimeout(ajusta, 500); });")
troca("  const recomeca = () => { depois.src = endereco('pro20'); antes.src = endereco('pro19'); };", "  const recomeca = () => carrega(true);")
troca("  window.mostraAluno19 = (v) => { aluno = v === 'ativo' ? 'ativo' : 'novo'; marca('aluno', 'a', aluno); ['provat', 'verdet'].forEach((g) => { document.getElementById(g).style.display = aluno === 'ativo' ? 'none' : ''; }); recomeca(); };",
      "  window.mostraAluno19 = (v) => { aluno = v === 'ativo' ? 'ativo' : 'novo'; recomeca(); };")
troca("  document.getElementById('bt-zero').addEventListener('click', recomeca);\n", '')

# "Ver o camaleão de novo": repete a entrada em cada tela que está à vista (as duas, lado a lado, começam juntas)
a = s.index("  document.getElementById('bt-cm').addEventListener('click', () => {"); b = s.index("  // a página de dentro avisa quando muda de altura")
s = s[:a] + """  document.getElementById('bt-cm').addEventListener('click', () => {
    const visiveis = quadros.filter(aVista), guia = visiveis[visiveis.length - 1];
    const vaiAoBanner = () => { try { const c = guia.contentDocument.querySelector('.nv-cont'), e = guia.getBoundingClientRect().width / guia.offsetWidth; const topo = guia.parentElement.getBoundingClientRect().top + Math.max(0, c.getBoundingClientRect().top + guia.contentWindow.scrollY - 150) * e; if (parent !== window && parent.aoPontoOp24) parent.aoPontoOp24(topo); else scrollTo(0, Math.max(0, topo + scrollY - 12)); } catch (e) { /* fica onde está */ } };
    if (aluno !== 'novo') { aluno = 'novo'; guia.addEventListener('load', () => setTimeout(vaiAoBanner, 700), { once: true }); recomeca(); return; }
    visiveis.forEach((f) => {
      let ok = false; try { ok = f.contentWindow.reveCamaleao20(); } catch (e) { ok = false; }
      if (!ok) f.src = endereco(PAGINA[f === antes ? 'antes' : 'depois']);
    });
    vaiAoBanner();
  });
""" + s[b:]

# o ponto pedido pela página de dentro é medido na tela que está à vista
troca("    const s = depois.getBoundingClientRect().width / depois.offsetWidth, topo = depois.parentElement.getBoundingClientRect().top + y * s;",
      "    const f = aVista(depois) ? depois : antes, s = f.getBoundingClientRect().width / f.offsetWidth, topo = f.parentElement.getBoundingClientRect().top + y * s;")
troca("    const topo = depois.parentElement.getBoundingClientRect().top;", "    const topo = (aVista(depois) ? depois : antes).parentElement.getBoundingClientRect().top;")

assert 'pro19' not in s, 'sobrou a tela da rodada 19'
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode('utf-8')))
