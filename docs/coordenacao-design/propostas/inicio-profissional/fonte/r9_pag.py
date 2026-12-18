"""Rodada 9: página de comparação (inicio-pro9.html) e proposta nova na página de aprovação do Aaron (index.html).
Opção 2, tema claro, computador. Montar o plano em dois toques, em dois jeitos (na tela inicial ou em outra tela);
as propostas anteriores ficam como estão."""
import pathlib
P = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')


def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)


# ---------- comparação: antes = rodada 8 (forma 1); depois = rodada 9, com os dois jeitos ----------
s = (P / 'inicio-pro8.html').read_text(encoding='utf8')
a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + ('<title>Aba Início, opção 2: montar o plano em dois toques</title>\n'
             '<meta name="claude:search" content="Comparação da aba Início de um site de estudos para vestibular, opção 2: antes, o montador do plano com vagas, filtros, busca e modo semana; depois, o aluno toca na matéria e depois no tema e a tarefa entra no plano, com pouco texto, em dois jeitos: na própria tela inicial ou em uma tela só para montar o plano. Dá para trocar de jeito, de largura (1440 e 1280) e comparar com o antes. É uma prévia de design, não o site.">\n') + s[b:]
a = s.index('      <div class="seg seg-forma" id="forma"'); b = s.index('</div>', a) + 6
s = s[:a] + ('      <div class="seg seg-forma" id="jeito" role="group" aria-label="Onde o plano é montado"><button type="button" data-j="a" aria-pressed="true">Opção A: na tela inicial</button>'
             '<button type="button" data-j="b" aria-pressed="false">Opção B: em outra tela</button></div>') + s[b:]
a = s.index('  <p class="nota" id="nota">'); b = s.index('</p>', a) + 4
s = s[:a] + '  <p class="nota" id="nota">Tudo é clicável, com o mouse ou com o dedo: toque na matéria e depois no tema.</p>' + s[b:]
s = troca(s, '<h3>Antes<small>o montador como você viu por último</small></h3>', '<h3>Antes<small>o montador como você viu por último</small></h3>')
s = troca(s, '<iframe id="antes" src="inicio/pro7.html" title="Aba Início, opção 2 como você viu por último" tabindex="-1"></iframe>',
          '<iframe id="antes" src="inicio/pro8.html?forma=a" title="Aba Início, opção 2 como você viu por último" tabindex="-1"></iframe>')
s = troca(s, '<h3>Depois<small>escolha livre, com busca, em três formas</small></h3>', '<h3>Depois<small>dois toques: a matéria e o tema</small></h3>')
s = troca(s, '<iframe id="depois" src="inicio/pro8.html?forma=a" title="Aba Início, opção 2: escolher o que estudar"></iframe>',
          '<iframe id="depois" src="inicio/pro9.html?jeito=a" title="Aba Início, opção 2: montar o plano em dois toques"></iframe>')
s = troca(s, 'parent.aoAlturaOp8 && parent.aoAlturaOp8()', 'parent.aoAlturaOp9 && parent.aoAlturaOp9()')
a = s.index('  // as três formas: troca dentro da página do "depois"'); b = s.index("  // a página do \"depois\" avisa quando muda de altura")
s = s[:a] + ("  // os dois jeitos: troca dentro da página do \"depois\" e recomeça do plano vazio\n"
             "  let jeito = 'a';\n"
             "  const aplicaJeito = () => { try { depois.contentWindow.__plano9.jeito(jeito); } catch (e) { /* quadro ainda abrindo */ } };\n"
             "  window.mostraJeito = (j) => { jeito = j; document.querySelectorAll('#jeito button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.j === j))); aplicaJeito(); ajusta(); setTimeout(ajusta, 400); };\n"
             "  grupo('jeito', 'j', (v) => window.mostraJeito(v));\n") + s[b:]
s = troca(s, '(montador aberto, cartões de volta)', '(escolha aberta, outra tela, cartões de volta)')
assert 'plano8' not in s and 'mostraForma' not in s and 'id="forma"' not in s, 'sobrou algo da rodada 8'
(P / 'inicio-pro9.html').write_text(s, encoding='utf8')
print('comparacao', len(s))

# ---------- página de aprovação: proposta nova em cima das que já existem ----------
f = P / 'index.html'
bak = P / 'index-antes-pro9.html'
if not bak.exists():
    bak.write_text(f.read_text(encoding='utf8'), encoding='utf8')
s = bak.read_text(encoding='utf8')
nova = '''  <section id="inicio-op2-simples">
    <h2>Aba Início, opção 2: montar o plano em dois toques</h2>
    <p class="sub">Você toca na matéria e depois no tema, e a tarefa entra no plano; saíram as vagas, os filtros, o modo semana e as frases. Teste as duas opções no quadro e escolha uma.</p>
    <iframe id="op9-quadro" src="inicio-pro9.html" title="Aba Início, opção 2: montar o plano em dois toques" style="display:block;width:100%;height:1500px;border:0"></iframe>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:14px">
      <div class="op"><div class="op-txt"><span class="rot">Opção A</span><span class="frase">Na tela inicial</span><p>A escolha acontece dentro do bloco Plano de hoje.</p><label class="marcar"><input type="radio" name="iop9" value="Opção A (Na tela inicial)" data-j="a"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Opção B</span><span class="frase">Em outra tela</span><p>O botão Montar meu plano abre uma tela só para escolher.</p><label class="marcar"><input type="radio" name="iop9" value="Opção B (Em outra tela)" data-j="b"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Nenhuma</span><span class="frase">Quero mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="iop9" value="Nenhuma, quero mudanças (ver comentário)"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op9-obs" placeholder="Comentário sobre esta proposta (opcional)" aria-label="Comentário sobre montar o plano em dois toques"></textarea>
      <button type="button" id="op9-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op9-estado" role="status"></p>
    </div>
  </section>

'''
s = troca(s, '  <section id="inicio-op2-formas">\n', nova + '  <section id="inicio-op2-formas">\n')
s = troca(s, '<div class="escolha-resumo">Início, forma de escolher o que estudar: <b id="r-iop8">nenhuma</b>',
          '<div class="escolha-resumo">Início, montar o plano em dois toques: <b id="r-iop9">nenhuma</b> · Início, forma de escolher o que estudar: <b id="r-iop8">nenhuma</b>')
js = '''  // proposta "montar o plano em dois toques" do Início (18/12/2026): resposta própria, guardada em prototipos/inicio-op2-9
  const quadroOp9 = document.getElementById('op9-quadro');
  window.aoAlturaOp9 = () => { try { quadroOp9.style.height = Math.ceil(quadroOp9.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op9Estado = document.getElementById('op9-estado'), op9Obs = document.getElementById('op9-obs');
  const op9Le = () => ({ resposta: (document.querySelector('input[name=iop9]:checked') || {}).value || '', comentario: op9Obs.value.trim().slice(0, 4000) });
  const op9Resumo = () => { const v = op9Le().resposta; document.getElementById('r-iop9').textContent = v ? v.split(' (')[0].replace(', quero mudanças', '') : 'nenhuma'; };
  const op9Salva = async () => {
    const d = op9Le(); op9Resumo(); noNavegador.gravar('inicio-op2-9', d); op9Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-9').set({ resposta: d.resposta, comentario: d.comentario, rodada: 9, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op9Estado.textContent = noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.';
  };
  document.querySelectorAll('input[name=iop9]').forEach((r) => r.addEventListener('change', () => {
    if (r.dataset.j) { try { quadroOp9.contentWindow.mostraJeito(r.dataset.j); } catch (e) { /* quadro ainda abrindo */ } }
    op9Salva();
  }));
  document.getElementById('op9-salvar').addEventListener('click', op9Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-9').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-9');
    if (!d || (d.rodada && d.rodada !== 9)) return;
    if (document.querySelector('input[name=iop9]:checked') || op9Obs.value) return;
    const resp = String(d.resposta || '');
    document.querySelectorAll('input[name=iop9]').forEach((r) => { r.checked = r.value === resp; });
    op9Obs.value = String(d.comentario || ''); op9Resumo();
  })();

'''
s = troca(s, '  // proposta "três formas de escolher o que estudar" do Início (17/12/2026)', js + '  // proposta "três formas de escolher o que estudar" do Início (17/12/2026)')
f.write_text(s, encoding='utf8')
print('index', len(s))
