"""Rodada 5: página de comparação (inicio-pro5.html) e proposta nova na página de aprovação do Aaron (index.html).
A proposta da rodada 4 fica como está; a nova entra em cima dela, com resposta própria."""
import pathlib
P = pathlib.Path('/tmp/claude-0/s/103782816177/scratchpad/aaron/pagina')


def troca(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:80])
    return s.replace(a, b)


# ---------- comparação: antes = como está agora (rodada 4, com o que o Aaron marcou); depois = o novo visual ----------
s = (P / 'inicio-pro.html').read_text(encoding='utf8')
a = s.index('<title>'); b = s.index('<style>')
s = s[:a] + ('<title>Aba Início: como está agora e o novo visual</title>\n'
             '<meta name="claude:search" content="Comparação de duas versões da aba Início de um site de estudos para vestibular: como está agora ao lado do novo visual, com as mesmas informações, mais espaço entre as partes, letras maiores e menos caixas. Dá para trocar entre claro e escuro, entre 1440 e 1280 de largura, e abrir só a versão nova para clicar nela. É uma prévia de design, não o site.">\n') + s[b:]
s = troca(s, '<iframe id="antes" src="inicio/pro-v3.html" title="Aba Início na versão anterior" tabindex="-1"></iframe>', '<iframe id="antes" src="inicio/pro.html" title="Aba Início como está agora" tabindex="-1"></iframe>')
s = troca(s, '<h3>Antes<small>a versão que você viu por último</small></h3>', '<h3>Antes<small>como está agora</small></h3>')
s = troca(s, '<h3>Depois<small>sem bolinhas, barras de volta e menos ícones</small></h3>', '<h3>Depois<small>mais espaço, letra maior e menos caixas</small></h3>')
s = troca(s, '<iframe id="depois" src="inicio/pro.html" title="Aba Início mais limpa"></iframe>', '<iframe id="depois" src="inicio/pro5.html" title="Aba Início com o novo visual"></iframe>')
a = s.index('<p class="nota" id="nota">'); b = s.index('</p>', a) + 4
s = s[:a] + '<p class="nota" id="nota">As informações são as mesmas dos dois lados; mudou a forma de mostrar. O plano de hoje, os ícones e os botões continuam funcionando em “Só o depois, para clicar”.</p>' + s[b:]
s = troca(s, 'parent.aoAlturaPro && parent.aoAlturaPro()', 'parent.aoAlturaNovo && parent.aoAlturaNovo()')
# o "antes" abre com as escolhas que o Aaron já tinha marcado; o "depois" não tem opções nesta rodada
a = s.index('  // opções para escolher:'); b = s.index('  quadros.forEach((f) => f.addEventListener(\'load\'')
s = s[:a] + ("  // o \"antes\" abre com o que o Aaron tinha marcado na rodada 4 (vitrine, tomada, tubos, calendário do mês e continuar à mão)\n"
             "  const marcadas = { plano: 'vitrine', fis: 'tomada', qui: 'tubos', cal: 'b', cont: 'mao', des: 'limpo' };\n"
             "  antes.addEventListener('load', () => { try { Object.entries(marcadas).forEach(([k, v]) => antes.contentWindow.ed.opcao(k, v)); antes.contentWindow.ed.plano.irPara(0, false); } catch (e) { /* ainda abrindo */ } });\n") + s[b:]
(P / 'inicio-pro5.html').write_text(s, encoding='utf8')
print('comparacao', len(s))

# ---------- página de aprovação: proposta nova em cima da que já existe ----------
f = P / 'index.html'
bak = P / 'index-antes-pro5.html'
if not bak.exists():
    bak.write_text(f.read_text(encoding='utf8'), encoding='utf8')
s = bak.read_text(encoding='utf8')
nova = '''  <section id="inicio-novo">
    <h2>Aba Início: novo visual, mais simples de ler</h2>
    <p class="sub">As mesmas informações, com mais espaço entre as partes, letras maiores e menos caixas. À esquerda como está agora, à direita o novo.</p>
    <iframe id="novo-quadro" src="inicio-pro5.html" title="Aba Início: como está agora e o novo visual" style="display:block;width:100%;height:1500px;border:0"></iframe>
    <div class="textos" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:14px">
      <div class="op"><div class="op-txt"><span class="rot">Sim</span><span class="frase">Quero o Início assim</span><p>Segue para o Josué aprovar.</p><label class="marcar"><input type="radio" name="inovo" value="Sim, quero o novo visual do Início"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="rot">Não</span><span class="frase">Não quero assim</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="inovo" value="Não, quero mudanças (ver comentário)"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="novo-obs" placeholder="Comentário sobre esta proposta (opcional)" aria-label="Comentário sobre o novo visual do Início"></textarea>
      <button type="button" id="novo-salvar">Salvar minha resposta</button>
      <p class="aviso" id="novo-estado" role="status"></p>
    </div>
  </section>

'''
s = troca(s, '  <section id="inicio-pro">\n', nova + '  <section id="inicio-pro">\n')
s = troca(s, '<div class="escolha-resumo">Início profissional: <b id="r-ipro">nenhuma</b>', '<div class="escolha-resumo">Início, novo visual: <b id="r-inovo">nenhuma</b> · Início profissional: <b id="r-ipro">nenhuma</b>')
js = '''  // proposta "novo visual" do Início (17/12/2026): resposta própria, guardada em prototipos/inicio-novo
  const quadroNovo = document.getElementById('novo-quadro');
  window.aoAlturaNovo = () => { try { quadroNovo.style.height = Math.ceil(quadroNovo.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const novoEstado = document.getElementById('novo-estado'), novoObs = document.getElementById('novo-obs');
  const novoLe = () => ({ resposta: (document.querySelector('input[name=inovo]:checked') || {}).value || '', comentario: novoObs.value.trim().slice(0, 4000) });
  const novoResumo = () => { const v = novoLe().resposta; document.getElementById('r-inovo').textContent = v ? (v.startsWith('Sim') ? 'Sim' : 'Não') : 'nenhuma'; };
  const novoSalva = async () => {
    const d = novoLe(); novoResumo(); noNavegador.gravar('inicio-novo-5', d); novoEstado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-novo').set({ resposta: d.resposta, comentario: d.comentario, rodada: 5, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    novoEstado.textContent = noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.';
  };
  document.querySelectorAll('input[name=inovo]').forEach((r) => r.addEventListener('change', novoSalva));
  document.getElementById('novo-salvar').addEventListener('click', novoSalva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-novo').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-novo-5');
    if (!d || (d.rodada && d.rodada !== 5)) return;
    if (document.querySelector('input[name=inovo]:checked') || novoObs.value) return;
    const resp = String(d.resposta || '');
    document.querySelectorAll('input[name=inovo]').forEach((r) => { r.checked = r.value === resp; });
    novoObs.value = String(d.comentario || ''); novoResumo();
  })();

'''
s = troca(s, "  const quadroPro = document.getElementById('pro-quadro');\n", js + "  const quadroPro = document.getElementById('pro-quadro');\n")
f.write_text(s, encoding='utf8')
print('index', len(s))
