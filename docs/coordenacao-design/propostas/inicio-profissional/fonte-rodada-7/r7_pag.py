"""Rodada 7: página de comparação (inicio-pro7.html) e proposta nova na página de aprovação do Aaron (index.html).
Só a opção 2 e só o tema claro (ordens do Aaron, 17/12/2026). As propostas anteriores ficam como estão."""
import pathlib
P = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')


def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)


# ---------- comparação: antes = opção 2 da rodada 6; depois = rodada 7 ----------
s = (P / 'inicio-pro6.html').read_text(encoding='utf8')
a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + ('<title>Aba Início, opção 2: montar o plano e ajustes nos cartões</title>\n'
             '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, opção 2: antes, o plano de hoje em cartões que passam sozinhos; depois, uma caixa para montar o plano de hoje ou da semana, cartões que param com o mouse em cima, troca a cada 10 segundos, imagem verde com check ao marcar como feita e sombras melhores nos objetos. Dá para trocar entre 1440 e 1280 de largura e abrir só a versão nova para clicar nela. É uma prévia de design, não o site.">\n') + s[b:]
# sem seletor de opções e sem tema escuro
a = s.index('      <div class="seg seg-op" id="opc"'); b = s.index('</div>\n', s.index('</button></div>', a))
s = s[:a] + s[s.index('\n', a) + 1:]
a = s.index('      <div class="seg" id="tema"'); s = s[:a] + s[s.index('\n', a) + 1:]
s = troca(s, '<iframe id="antes" src="inicio/pro5.html" title="Aba Início no visual anterior" tabindex="-1"></iframe>',
          '<iframe id="antes" src="inicio/pro6.html?op=b" title="Aba Início, opção 2 como você viu por último" tabindex="-1"></iframe>')
s = troca(s, '<h3>Antes<small>o visual que você viu por último</small></h3>', '<h3>Antes<small>a opção 2 como você viu por último</small></h3>')
s = troca(s, '<h3>Depois<small id="leg-op">Opção 1</small></h3>', '<h3>Depois<small>caixa para montar o plano, pausa com o mouse e check verde</small></h3>')
s = troca(s, '<iframe id="depois" src="inicio/pro6.html" title="Aba Início: opção escolhida"></iframe>',
          '<iframe id="depois" src="inicio/pro7.html" title="Aba Início, opção 2 com as mudanças"></iframe>')
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a) + 4
s = s[:a] + ('<p class="nota" id="nota">Só muda o Plano de hoje. Para clicar na caixa, montar o plano, '
             'parar o mouse em cima dos cartões e marcar como feita, use “Só o depois, para clicar”.</p>') + s[b:]
s = troca(s, 'parent.aoAlturaOp6 && parent.aoAlturaOp6()', 'parent.aoAlturaOp7 && parent.aoAlturaOp7()')
# tira o tema e as opções do script
s = troca(s, "  let tema = 'claro', larg = 1440, vista = 'lado';", "  let larg = 1440, vista = 'lado';")
a = s.index('  const aplicaTema = '); s = s[:a] + s[s.index('\n', a) + 1:]
a = s.index("  grupo('tema', 't'"); s = s[:a] + s[s.index('\n', a) + 1:]
a = s.index('  // as três opções: troca dentro da página do "depois"'); b = s.index("  quadros.forEach((f) => f.addEventListener('load'")
s = s[:a] + ("  // a página do \"depois\" avisa quando muda de altura (montador aberto, cartões de volta)\n"
             "  window.ajustaQuadros = () => { ajusta(); setTimeout(ajusta, 350); };\n") + s[b:]
s = troca(s, "quadros.forEach((f) => f.addEventListener('load', () => { aplicaTema(); setTimeout(ajusta, 600); }));",
          "quadros.forEach((f) => f.addEventListener('load', () => { setTimeout(ajusta, 600); }));")
s = troca(s, '  .seg-op button { font-weight: 700; min-width: 92px; }\n  .seg-op button[aria-pressed="true"] { background: #B6D312; color: #17181C; }\n', '')
# Aaron, 17/12: o depois sempre clicável (mouse e dedo) e abrindo já sozinho, grande, para testar o montador
s = troca(s, '  .lado.so-depois .palco iframe { pointer-events: auto; }\n', '  .lado.so-depois .palco iframe { pointer-events: auto; }\n  .palco #depois { pointer-events: auto; touch-action: manipulation; }\n')
s = troca(s, '<button type="button" data-v="lado" aria-pressed="true">Antes e depois</button><button type="button" data-v="depois" aria-pressed="false">Só o depois, para clicar</button>',
          '<button type="button" data-v="depois" aria-pressed="true">Só o depois, para clicar</button><button type="button" data-v="lado" aria-pressed="false">Antes e depois</button>')
s = troca(s, '<div class="lado" id="lado">', '<div class="lado so-depois" id="lado">')
s = troca(s, "  let larg = 1440, vista = 'lado';", "  let larg = 1440, vista = 'depois';")
s = troca(s, "depois.tabIndex = v === 'depois' ? 0 : -1; ", '')
s = troca(s, '  depois.tabIndex = -1;\n', '')
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a) + 4
s = s[:a] + ('<p class="nota" id="nota">Tudo aqui é clicável, com o mouse ou com o dedo: toque na caixa “Monte o seu plano de hoje”, '
             'escolha “Só hoje” ou “A semana toda”, marque as tarefas e toque em “Montar plano”. Depois dá para marcar como feita, '
             'trocar de dia e tocar em “Editar plano”. Para comparar com o que era antes, toque em “Antes e depois”.</p>') + s[b:]
# a explicação vai para cima do quadro, onde se vê antes de tocar
a = s.index('  <p class="nota" id="nota">'); b = s.index('</p>', a) + 5
nota = s[a:b]; s = s[:a] + s[b:]
s = troca(s, '  <div class="lado so-depois" id="lado">', nota + '  <div class="lado so-depois" id="lado">')
s = troca(s, '  .nota { margin: 8px 0 0;', '  .nota { margin: 0 0 12px;')
assert 'tema' not in s.split('<script>')[1] and 'opc' not in s.split('<script>')[1], 'sobrou tema ou opção'
(P / 'inicio-pro7.html').write_text(s, encoding='utf8')
print('comparacao', len(s))

# ---------- página de aprovação: proposta nova em cima das que já existem ----------
f = P / 'index.html'
bak = P / 'index-antes-pro7.html'
if not bak.exists():
    bak.write_text(f.read_text(encoding='utf8'), encoding='utf8')
s = bak.read_text(encoding='utf8')
nova = '''  <section id="inicio-op2">
    <h2>Aba Início, opção 2: montar o plano e ajustes nos cartões</h2>
    <p class="sub">Tudo é clicável, com o mouse ou com o dedo: toque na caixa para montar o plano de hoje ou da semana. Os cartões trocam a cada 10 segundos, param com o mouse em cima e ficam verdes com o check ao marcar como feita.</p>
    <iframe id="op7-quadro" src="inicio-pro7.html" title="Aba Início, opção 2: antes e depois" style="display:block;width:100%;height:1500px;border:0"></iframe>
    <div class="textos" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:14px">
      <div class="op"><div class="op-txt"><span class="rot">Sim</span><span class="frase">Quero assim</span><p>Segue para o Josué aprovar.</p><label class="marcar"><input type="radio" name="iop2" value="Sim, quero a opção 2 com estas mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Não</span><span class="frase">Quero mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="iop2" value="Não, quero mudanças (ver comentário)"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op7-obs" placeholder="Comentário sobre esta proposta (opcional)" aria-label="Comentário sobre a opção 2 com o plano para montar"></textarea>
      <button type="button" id="op7-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op7-estado" role="status"></p>
    </div>
  </section>

'''
s = troca(s, '  <section id="inicio-tres">\n', nova + '  <section id="inicio-tres">\n')
s = troca(s, '<div class="escolha-resumo">Início, três opções: <b id="r-iop6">nenhuma</b>',
          '<div class="escolha-resumo">Início, opção 2 com o plano para montar: <b id="r-iop2">nenhuma</b> · Início, três opções: <b id="r-iop6">nenhuma</b>')
js = '''  // proposta "opção 2 com o plano para montar" do Início (17/12/2026): resposta própria, guardada em prototipos/inicio-op2-7
  const quadroOp7 = document.getElementById('op7-quadro');
  window.aoAlturaOp7 = () => { try { quadroOp7.style.height = Math.ceil(quadroOp7.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op7Estado = document.getElementById('op7-estado'), op7Obs = document.getElementById('op7-obs');
  const op7Le = () => ({ resposta: (document.querySelector('input[name=iop2]:checked') || {}).value || '', comentario: op7Obs.value.trim().slice(0, 4000) });
  const op7Resumo = () => { const v = op7Le().resposta; document.getElementById('r-iop2').textContent = v ? (v.startsWith('Sim') ? 'Sim' : 'Não') : 'nenhuma'; };
  const op7Salva = async () => {
    const d = op7Le(); op7Resumo(); noNavegador.gravar('inicio-op2-7', d); op7Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-7').set({ resposta: d.resposta, comentario: d.comentario, rodada: 7, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op7Estado.textContent = noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.';
  };
  document.querySelectorAll('input[name=iop2]').forEach((r) => r.addEventListener('change', op7Salva));
  document.getElementById('op7-salvar').addEventListener('click', op7Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-7').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-7');
    if (!d || (d.rodada && d.rodada !== 7)) return;
    if (document.querySelector('input[name=iop2]:checked') || op7Obs.value) return;
    const resp = String(d.resposta || '');
    document.querySelectorAll('input[name=iop2]').forEach((r) => { r.checked = r.value === resp; });
    op7Obs.value = String(d.comentario || ''); op7Resumo();
  })();

'''
s = troca(s, '  // proposta "três opções" do Início (17/12/2026)', js + '  // proposta "três opções" do Início (17/12/2026)')
f.write_text(s, encoding='utf8')
print('index', len(s))
