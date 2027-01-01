"""Rodada 8: página de comparação (inicio-pro8.html) e proposta nova na página de aprovação do Aaron (index.html).
Opção 2, tema claro, computador. Três formas de escolher o que estudar; as propostas anteriores ficam como estão."""
import pathlib
P = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')


def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)


# ---------- comparação: antes = rodada 7; depois = rodada 8, com as três formas ----------
s = (P / 'inicio-pro7.html').read_text(encoding='utf8')
a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + ('<title>Aba Início, opção 2: três formas de escolher o que estudar</title>\n'
             '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, opção 2: antes, o montador do plano com sugestões já marcadas; depois, nada vem marcado e o aluno busca ou navega por todas as matérias, temas e conteúdos em três formas (lista, cartões por matéria, três colunas), com menos texto e sombras novas nos objetos. Dá para trocar de forma, de largura (1440 e 1280) e comparar com o antes. É uma prévia de design, não o site.">\n') + s[b:]
s = troca(s, '  .seg button:focus-visible {', '  .seg-forma button { font-weight: 700; }\n  .seg-forma button[aria-pressed="true"] { background: #B6D312; color: #17181C; }\n  .seg button:focus-visible {')
s = troca(s, '  <div class="topo">\n    <div>\n',
          '  <div class="topo">\n    <div>\n      <div class="seg seg-forma" id="forma" role="group" aria-label="Forma de escolher o que estudar"><button type="button" data-f="a" aria-pressed="true">Forma 1: lista</button><button type="button" data-f="b" aria-pressed="false">Forma 2: cartões</button><button type="button" data-f="c" aria-pressed="false">Forma 3: colunas</button></div>\n    </div>\n    <div>\n')
a = s.index('  <p class="nota" id="nota">'); b = s.index('</p>', a) + 4
s = s[:a] + ('  <p class="nota" id="nota">Tudo é clicável, com o mouse ou com o dedo. Troque de forma nos botões acima; '
             'nada vem marcado: busque ou navegue e toque no que quer estudar.</p>') + s[b:]
s = troca(s, '<h3>Antes<small>a opção 2 como você viu por último</small></h3>', '<h3>Antes<small>o montador como você viu por último</small></h3>')
s = troca(s, '<iframe id="antes" src="inicio/pro6.html?op=b" title="Aba Início, opção 2 como você viu por último" tabindex="-1"></iframe>',
          '<iframe id="antes" src="inicio/pro7.html" title="Aba Início, opção 2 como você viu por último" tabindex="-1"></iframe>')
s = troca(s, '<h3>Depois<small>caixa para montar o plano, pausa com o mouse e check verde</small></h3>', '<h3>Depois<small>escolha livre, com busca, em três formas</small></h3>')
s = troca(s, '<iframe id="depois" src="inicio/pro7.html" title="Aba Início, opção 2 com as mudanças"></iframe>',
          '<iframe id="depois" src="inicio/pro8.html?forma=a" title="Aba Início, opção 2: escolher o que estudar"></iframe>')
s = troca(s, 'parent.aoAlturaOp7 && parent.aoAlturaOp7()', 'parent.aoAlturaOp8 && parent.aoAlturaOp8()')
s = troca(s, "  // a página do \"depois\" avisa quando muda de altura",
          "  // as três formas: troca dentro da página do \"depois\" e já abre o montador\n"
          "  let forma = 'a';\n"
          "  const aplicaForma = () => { try { depois.contentWindow.__plano8.forma(forma); } catch (e) { /* quadro ainda abrindo */ } };\n"
          "  window.mostraForma = (f) => { forma = f; document.querySelectorAll('#forma button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === f))); aplicaForma(); ajusta(); setTimeout(ajusta, 400); };\n"
          "  grupo('forma', 'f', (v) => window.mostraForma(v));\n"
          "  // a página do \"depois\" avisa quando muda de altura")
(P / 'inicio-pro8.html').write_text(s, encoding='utf8')
print('comparacao', len(s))

# ---------- página de aprovação: proposta nova em cima das que já existem ----------
f = P / 'index.html'
bak = P / 'index-antes-pro8.html'
if not bak.exists():
    bak.write_text(f.read_text(encoding='utf8'), encoding='utf8')
s = bak.read_text(encoding='utf8')
nova = '''  <section id="inicio-op2-formas">
    <h2>Aba Início, opção 2: três formas de escolher o que estudar</h2>
    <p class="sub">Nada vem marcado: você busca ou navega por tudo que há para estudar e escolhe até 4 tarefas por dia. Teste as três formas no quadro e escolha uma; a tela tem menos texto e as sombras foram refeitas.</p>
    <iframe id="op8-quadro" src="inicio-pro8.html" title="Aba Início, opção 2: três formas de escolher o que estudar" style="display:block;width:100%;height:1500px;border:0"></iframe>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:14px">
      <div class="op"><div class="op-txt"><span class="rot">Forma 1</span><span class="frase">Lista</span><p>Filtro por matéria e temas que abrem em lista.</p><label class="marcar"><input type="radio" name="iop8" value="Forma 1 (Lista)" data-f="a"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Forma 2</span><span class="frase">Cartões</span><p>Um cartão por matéria; os conteúdos aparecem em botões.</p><label class="marcar"><input type="radio" name="iop8" value="Forma 2 (Cartões)" data-f="b"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Forma 3</span><span class="frase">Colunas</span><p>Matéria, tema e conteúdo lado a lado.</p><label class="marcar"><input type="radio" name="iop8" value="Forma 3 (Colunas)" data-f="c"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Nenhuma</span><span class="frase">Quero mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="iop8" value="Nenhuma, quero mudanças (ver comentário)"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op8-obs" placeholder="Comentário sobre esta proposta (opcional)" aria-label="Comentário sobre as três formas de escolher o que estudar"></textarea>
      <button type="button" id="op8-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op8-estado" role="status"></p>
    </div>
  </section>

'''
s = troca(s, '  <section id="inicio-op2">\n', nova + '  <section id="inicio-op2">\n')
s = troca(s, '<div class="escolha-resumo">Início, opção 2 com o plano para montar: <b id="r-iop2">nenhuma</b>',
          '<div class="escolha-resumo">Início, forma de escolher o que estudar: <b id="r-iop8">nenhuma</b> · Início, opção 2 com o plano para montar: <b id="r-iop2">nenhuma</b>')
js = '''  // proposta "três formas de escolher o que estudar" do Início (17/12/2026): resposta própria, guardada em prototipos/inicio-op2-8
  const quadroOp8 = document.getElementById('op8-quadro');
  window.aoAlturaOp8 = () => { try { quadroOp8.style.height = Math.ceil(quadroOp8.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op8Estado = document.getElementById('op8-estado'), op8Obs = document.getElementById('op8-obs');
  const op8Le = () => ({ resposta: (document.querySelector('input[name=iop8]:checked') || {}).value || '', comentario: op8Obs.value.trim().slice(0, 4000) });
  const op8Resumo = () => { const v = op8Le().resposta; document.getElementById('r-iop8').textContent = v ? v.split(' (')[0].replace(', quero mudanças', '') : 'nenhuma'; };
  const op8Salva = async () => {
    const d = op8Le(); op8Resumo(); noNavegador.gravar('inicio-op2-8', d); op8Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-8').set({ resposta: d.resposta, comentario: d.comentario, rodada: 8, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op8Estado.textContent = noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.';
  };
  document.querySelectorAll('input[name=iop8]').forEach((r) => r.addEventListener('change', () => {
    if (r.dataset.f) { try { quadroOp8.contentWindow.mostraForma(r.dataset.f); } catch (e) { /* quadro ainda abrindo */ } }
    op8Salva();
  }));
  document.getElementById('op8-salvar').addEventListener('click', op8Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-8').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-8');
    if (!d || (d.rodada && d.rodada !== 8)) return;
    if (document.querySelector('input[name=iop8]:checked') || op8Obs.value) return;
    const resp = String(d.resposta || '');
    document.querySelectorAll('input[name=iop8]').forEach((r) => { r.checked = r.value === resp; });
    op8Obs.value = String(d.comentario || ''); op8Resumo();
  })();

'''
s = troca(s, '  // proposta "opção 2 com o plano para montar" do Início (17/12/2026)', js + '  // proposta "opção 2 com o plano para montar" do Início (17/12/2026)')
f.write_text(s, encoding='utf8')
print('index', len(s))
