"""Rodada 6: página de comparação (inicio-pro6.html) e proposta nova na página de aprovação do Aaron (index.html).
As propostas das rodadas 5 e 4 ficam como estão; a nova entra em cima delas, com resposta própria."""
import pathlib
P = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')


def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)


# ---------- comparação: antes = o visual da rodada 5; depois = as três opções ----------
s = (P / 'inicio-pro5.html').read_text(encoding='utf8')
a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + ('<title>Aba Início: três opções do Plano de hoje para baixo</title>\n'
             '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular: o visual anterior ao lado de três opções novas para mostrar o plano de hoje, a meta da semana, os resultados dos simulados, o desempenho por matéria e a preparação para a prova. Dá para trocar entre as três opções, entre claro e escuro, entre 1440 e 1280 de largura, e abrir só a versão nova para clicar nela. É uma prévia de design, não o site.">\n') + s[b:]
s = troca(s, '<iframe id="antes" src="inicio/pro.html" title="Aba Início como está agora" tabindex="-1"></iframe>', '<iframe id="antes" src="inicio/pro5.html" title="Aba Início no visual anterior" tabindex="-1"></iframe>')
s = troca(s, '<h3>Antes<small>como está agora</small></h3>', '<h3>Antes<small>o visual que você viu por último</small></h3>')
s = troca(s, '<h3>Depois<small>mais espaço, letra maior e menos caixas</small></h3>', '<h3>Depois<small id="leg-op">Opção 1</small></h3>')
s = troca(s, '<iframe id="depois" src="inicio/pro5.html" title="Aba Início com o novo visual"></iframe>', '<iframe id="depois" src="inicio/pro6.html" title="Aba Início: opção escolhida"></iframe>')
# o seletor das três opções, em destaque, na frente dos outros controles
s = troca(s, '  <div class="topo">\n    <div>\n', '  <div class="topo">\n    <div>\n      <div class="seg seg-op" id="opc" role="group" aria-label="Opção"><button type="button" data-o="a" aria-pressed="true">Opção 1</button><button type="button" data-o="b" aria-pressed="false">Opção 2</button><button type="button" data-o="c" aria-pressed="false">Opção 3</button></div>\n')
s = troca(s, '</style>', '  .seg-op button { font-weight: 700; min-width: 92px; }\n  .seg-op button[aria-pressed="true"] { background: #B6D312; color: #17181C; }\n</style>')
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a) + 4
s = s[:a] + '<p class="nota" id="nota">Até o cartão da Unesp nada mudou: as três opções começam no Plano de hoje. As informações são as mesmas em todas; muda a forma de mostrar. Para clicar e ver o movimento, use “Só o depois, para clicar”.</p>' + s[b:]
s = troca(s, 'parent.aoAlturaNovo && parent.aoAlturaNovo()', 'parent.aoAlturaOp6 && parent.aoAlturaOp6()')
a = s.index('  // o "antes" abre com o que o Aaron tinha marcado'); b = s.index("  quadros.forEach((f) => f.addEventListener('load'")
s = s[:a] + ("  // as três opções: troca dentro da página do \"depois\"\n"
             "  const LEG = { a: 'Opção 1, Roteiro: o dia como um caminho e cada dado com o seu desenho', b: 'Opção 2, Cartões: cartões que abrem, crescem e se enchem', c: 'Opção 3, Palco: uma tarefa em destaque e o progresso num quadro só' };\n"
             "  let opcao = 'a';\n"
             "  const aplicaOpcao = () => { try { depois.contentWindow.ed.opcao('op', opcao); } catch (e) { /* ainda abrindo */ } document.getElementById('leg-op').textContent = LEG[opcao]; ajusta(); setTimeout(ajusta, 400); setTimeout(ajusta, 1300); };\n"
             "  grupo('opc', 'o', (v) => { opcao = v; aplicaOpcao(); });\n"
             "  window.mostraOpcao = (v) => { if (!LEG[v]) return; opcao = v; document.querySelectorAll('#opc button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.o === v))); aplicaOpcao(); };\n"
             "  depois.addEventListener('load', aplicaOpcao);\n"
             "  document.getElementById('leg-op').textContent = LEG[opcao];\n") + s[b:]
(P / 'inicio-pro6.html').write_text(s, encoding='utf8')
print('comparacao', len(s))

# ---------- página de aprovação: proposta nova em cima das que já existem ----------
f = P / 'index.html'
bak = P / 'index-antes-pro6.html'
if not bak.exists():
    bak.write_text(f.read_text(encoding='utf8'), encoding='utf8')
s = bak.read_text(encoding='utf8')
nova = '''  <section id="inicio-tres">
    <h2>Aba Início: três opções do Plano de hoje para baixo</h2>
    <p class="sub">As mesmas informações, mostradas de três jeitos diferentes, com cartões e movimento. Troque entre Opção 1, 2 e 3 no topo do quadro e escolha uma embaixo.</p>
    <iframe id="op6-quadro" src="inicio-pro6.html" title="Aba Início: três opções do Plano de hoje para baixo" style="display:block;width:100%;height:1500px;border:0"></iframe>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:14px">
      <div class="op"><div class="op-txt"><span class="rot">Opção 1</span><span class="frase">Roteiro</span><p>O dia vira um caminho com paradas; a semana, uma régua; as notas, uma linha que sobe.</p><label class="marcar"><input type="radio" name="iop6" value="Opção 1 (Roteiro)" data-o="a"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Opção 2</span><span class="frase">Cartões</span><p>Cartões que abrem e passam sozinhos, copos que enchem por dia e canhotos de prova.</p><label class="marcar"><input type="radio" name="iop6" value="Opção 2 (Cartões)" data-o="b"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Opção 3</span><span class="frase">Palco</span><p>Uma tarefa em destaque e o progresso num quadro só, que troca de assunto. A página fica curta.</p><label class="marcar"><input type="radio" name="iop6" value="Opção 3 (Palco)" data-o="c"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Nenhuma</span><span class="frase">Quero mudanças</span><p>Escreva embaixo o que mudar. Dá para misturar partes de opções diferentes.</p><label class="marcar"><input type="radio" name="iop6" value="Nenhuma, quero mudanças (ver comentário)"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op6-obs" placeholder="Comentário sobre esta proposta (opcional)" aria-label="Comentário sobre as três opções do Início"></textarea>
      <button type="button" id="op6-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op6-estado" role="status"></p>
    </div>
  </section>

'''
s = troca(s, '  <section id="inicio-novo">\n', nova + '  <section id="inicio-novo">\n')
s = troca(s, '<div class="escolha-resumo">Início, novo visual: <b id="r-inovo">nenhuma</b>', '<div class="escolha-resumo">Início, três opções: <b id="r-iop6">nenhuma</b> · Início, novo visual: <b id="r-inovo">nenhuma</b>')
js = '''  // proposta "três opções" do Início (17/12/2026): resposta própria, guardada em prototipos/inicio-opcoes-6
  const quadroOp6 = document.getElementById('op6-quadro');
  window.aoAlturaOp6 = () => { try { quadroOp6.style.height = Math.ceil(quadroOp6.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op6Estado = document.getElementById('op6-estado'), op6Obs = document.getElementById('op6-obs');
  const op6Le = () => ({ resposta: (document.querySelector('input[name=iop6]:checked') || {}).value || '', comentario: op6Obs.value.trim().slice(0, 4000) });
  const op6Resumo = () => { const v = op6Le().resposta; document.getElementById('r-iop6').textContent = v ? v.split(' (')[0].split(',')[0] : 'nenhuma'; };
  const op6Salva = async () => {
    const d = op6Le(); op6Resumo(); noNavegador.gravar('inicio-opcoes-6', d); op6Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-opcoes-6').set({ resposta: d.resposta, comentario: d.comentario, rodada: 6, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op6Estado.textContent = noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.';
  };
  document.querySelectorAll('input[name=iop6]').forEach((r) => r.addEventListener('change', () => {
    // escolher uma opção também mostra essa opção no quadro
    if (r.dataset.o) { try { quadroOp6.contentWindow.mostraOpcao(r.dataset.o); } catch (e) { /* quadro ainda abrindo */ } }
    op6Salva();
  }));
  document.getElementById('op6-salvar').addEventListener('click', op6Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-opcoes-6').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-opcoes-6');
    if (!d || (d.rodada && d.rodada !== 6)) return;
    if (document.querySelector('input[name=iop6]:checked') || op6Obs.value) return;
    const resp = String(d.resposta || '');
    document.querySelectorAll('input[name=iop6]').forEach((r) => { r.checked = r.value === resp; });
    op6Obs.value = String(d.comentario || ''); op6Resumo();
  })();

'''
s = troca(s, "  // proposta \"novo visual\" do Início (17/12/2026)", js + "  // proposta \"novo visual\" do Início (17/12/2026)")
f.write_text(s, encoding='utf8')
print('index', len(s))
