"""Rodada 25: a página de comparação (inicio-pro25.html) a partir da da rodada 24 (inicio-pro24.html, como está no ar).
Antes = inicio/pro24.html (o link de inscrição a 12 px da borda); depois = inicio/pro25.html (com folga).
As duas telas abrem já com uma prova escolhida, para o link aparecer sem precisar clicar.
Uso: python3 r25_comparacao.py <inicio-pro24.html> <inicio-pro25.html>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para, vezes=1):
    global s
    assert s.count(de) == vezes, f'achei {s.count(de)}: {de[:90]!r}'
    s = s.replace(de, para)


troca('<title>Aba Início: camaleão mais fluido e mais rápido</title>', '<title>Aba Início: link de inscrição com folga</title>')
ini = s.index('<meta name="claude:search" content="'); fim = s.index('">', ini)
s = s[:ini] + ('<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, rodada 25. No cartão da '
               'prova escolhida, o link do site de inscrição ficava quase em cima da borda de baixo da parte verde; agora tem folga embaixo '
               'e em cima. Com botões para ver o antes, o depois ou os dois lado a lado, trocar a prova e a largura da tela.') + s[fim:]

# no lugar de "Ver o camaleão de novo": qual prova aparece escolhida (nomes de banca curtos e longos)
troca('<div class="seg" id="acoes"><button type="button" id="bt-cm">Ver o camaleão de novo</button></div>',
      '<div class="seg" id="prova25" role="group" aria-label="Prova escolhida na tela"><button type="button" data-q="UnB" aria-pressed="true">UnB</button>'
      '<button type="button" data-q="Unesp" aria-pressed="false">Unesp</button><button type="button" data-q="ENEM" aria-pressed="false">ENEM</button>'
      '<button type="button" data-q="UFMG" aria-pressed="false">UFMG</button></div>')
troca('  #bt-cm { font-weight: 700; background: #B6D312; color: #17181C; }\n', '')
troca('<p class="nota" id="nota">O camaleão é o mesmo; mudou o movimento. Toque em "Ver o camaleão de novo" para repetir a entrada, e no próprio camaleão para ele acenar.</p>',
      '<p class="nota" id="nota">A tela já abre com a prova escolhida: olhe o pé da parte verde do cartão. Toque em "Informar a data" para ver também com a data.</p>')
troca('<h3>Antes<small>o camaleão de hoje</small></h3>', '<h3>Antes<small>link quase na borda</small></h3>')
troca('title="Aba Início com o camaleão de hoje"', 'title="Aba Início com o link de inscrição quase na borda"')
troca('<h3>Depois<small>mais fluido e mais rápido</small></h3>', '<h3>Depois<small>link com folga</small></h3>')
troca('<iframe id="depois" src="inicio/pro24.html?jeito=a&amp;aluno=novo" title="Aba Início: camaleão mais fluido e mais rápido"', '<iframe id="depois" src="inicio/pro25.html?jeito=a&amp;aluno=novo" title="Aba Início: link de inscrição com folga"')

# os avisos para a página de fora
troca('parent.aoAlturaOp24', 'parent.aoAlturaOp25', 2)
troca('parent.aoPontoOp24', 'parent.aoPontoOp25', 4)
troca('parent.aoRotaOp24', 'parent.aoRotaOp25')
troca('fora.aoRotaOp20(rota, topo)', 'fora.aoRotaOp25(rota, topo)')
troca("  const PAGINA = { antes: 'pro20', depois: 'pro24' };", "  const PAGINA = { antes: 'pro24', depois: 'pro25' };")

# a prova já escolhida: o mesmo toque que o aluno daria num dos nomes do cartão (com o dedo, não pelo teclado)
a = s.index("  // a entrada do camaleão toca uma vez só; este botão repete (e leva a página até ele)\n")
b = s.index("  // a página de dentro avisa quando muda de altura")
novo = """  // Rodada 25: as telas abrem com a prova já escolhida, para o link de inscrição aparecer sem precisar clicar
  let prova25 = 'UnB';
  const poeProva = (f) => {
    try {
      const w = f.contentWindow, d = f.contentDocument;
      if (!w.__r20 || w.__prova25) return;   // em branco, ou esta tela já recebeu a prova (uma vez por carga: depois quem manda é o aluno)
      const bt = d.querySelector('.sp17-lista button[data-prova="' + prova25 + '"]');
      if (!bt) return;
      w.__prova25 = true;
      if (!w.__r20.prova()) bt.dispatchEvent(new w.MouseEvent('click', { bubbles: true, detail: 1 }));
      ajusta(); setTimeout(ajusta, 350);
    } catch (e) { /* tela ainda em branco */ }
  };
  grupo('prova25', 'q', (v) => { prova25 = v; recomeca(); });
"""
s = s[:a] + novo + s[b:]
troca("  quadros.forEach((f) => f.addEventListener('load', () => { ajusta(); setTimeout(ajusta, 400); setTimeout(ajusta, 1200); }));",
      "  quadros.forEach((f) => f.addEventListener('load', () => { poeProva(f); ajusta(); setTimeout(ajusta, 400); setTimeout(ajusta, 1200); }));\n"
      "  // não espera as imagens da tela: assim que o cartão da prova existe, a prova entra\n"
      "  setInterval(() => quadros.forEach(poeProva), 200);")
assert 'bt-cm' not in s and 'Op24' not in s
open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode('utf-8')))
