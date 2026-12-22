"""Rodada 18: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r18_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r18' not in s, 'a rodada 18 já está na página'

troca('<div class="escolha-resumo">Início, rodada 17: <b id="r-iop17">',
      '<div class="escolha-resumo">Início, rodada 18: <b id="r-iop18">nenhuma</b> · Início, rodada 17: <b id="r-iop17">')

SECAO = """  <section id="inicio-r18">
    <h2>Aba Início: ajustes finos</h2>
    <p class="sub">Cartão da prova com busca e cantos arredondados, boas-vindas com o camaleão, meta em caixa escura, degradê e o camaleão em Meus resultados, e cartões fechados do plano mais largos. Toque em tudo na janela e responda embaixo.</p>
    <iframe id="op18-quadro" src="inicio-pro18.html" title="Aba Início: ajustes finos" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <h3 style="margin:18px 0 8px;font-size:16px">1. A tela com os ajustes</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="itela18" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="itela18" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="itela18" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">2. Título do cartão da prova</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Comece pela sua prova</span><label class="marcar"><input type="radio" name="iprova18" value="Título 1: Comece pela sua prova" data-p="1"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Para qual prova você estuda?</span><label class="marcar"><input type="radio" name="iprova18" value="Título 2: Para qual prova você estuda?" data-p="2"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Escolha a sua prova</span><label class="marcar"><input type="radio" name="iprova18" value="Título 3: Escolha a sua prova" data-p="3"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op18-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 18 da aba Início"></textarea>
      <button type="button" id="op18-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op18-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r17">', SECAO + '  <section id="inicio-r17">')

ROTEIRO = """  // proposta "ajustes finos" do Início (22/12/2026, rodada 18): guardada em prototipos/inicio-op2-18
  const quadroOp18 = document.getElementById('op18-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp18 = () => { try { quadroOp18.style.height = Math.ceil(quadroOp18.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op18Topo = () => quadroOp18.getBoundingClientRect().top + scrollY;
  // a barra de cima fica presa no alto da página: o ponto de chegada fica logo abaixo dela
  const op18Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp18 = (y) => scrollTo(0, Math.max(0, op18Topo() + y - op18Barra() - 12));
  let op18Volta = null;
  window.aoRotaOp18 = (rota, y) => {
    window.aoAlturaOp18();
    if (rota) { if (op18Volta == null) op18Volta = scrollY; window.aoPontoOp18(y || 0); }
    else if (op18Volta != null) { const v = op18Volta; op18Volta = null; scrollTo(0, v); }
  };
  quadroOp18.addEventListener('load', () => { window.aoAlturaOp18(); try { new ResizeObserver(window.aoAlturaOp18).observe(quadroOp18.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op18Estado = document.getElementById('op18-estado'), op18Obs = document.getElementById('op18-obs');
  const OP18 = { tela: 'itela18', prova: 'iprova18' };
  const op18Le = () => { const d = { comentario: op18Obs.value.trim().slice(0, 4000) }; Object.entries(OP18).forEach(([k, n]) => { d[k] = (document.querySelector('input[name=' + n + ']:checked') || {}).value || ''; }); return d; };
  const op18Resumo = () => { const d = op18Le(), p = []; if (d.tela) p.push(d.tela.toLowerCase()); if (d.prova) p.push(d.prova.split(':')[0].toLowerCase()); document.getElementById('r-iop18').textContent = p.length ? p.join('; ') : 'nenhuma'; };
  const op18Falta = (d) => (d.tela === 'Peço mudanças' || d.tela === 'Recuso') && !d.comentario;
  const op18Salva = async () => {
    const d = op18Le(); op18Resumo(); noNavegador.gravar('inicio-op2-18', d); op18Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-18').set({ ...d, rodada: 18, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op18Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op18Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  Object.values(OP18).forEach((n) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => r.addEventListener('change', () => {
    try { if (r.dataset.p) quadroOp18.contentWindow.mostraProva18(r.dataset.p); } catch (e) { /* quadro ainda abrindo */ }
    op18Salva();
  })));
  document.getElementById('op18-salvar').addEventListener('click', op18Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-18').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-18');
    if (!d || (d.rodada && d.rodada !== 18)) return;
    if (document.querySelector('#inicio-r18 input:checked') || op18Obs.value) return;
    Object.entries(OP18).forEach(([k, n]) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => { r.checked = r.value === String(d[k] || ''); }));
    op18Obs.value = String(d.comentario || ''); op18Resumo();
  })();

"""
MARCA = '  // proposta "primeiro acesso" do Início (22/12/2026, rodada 17): guardada em prototipos/inicio-op2-17\n'
troca(MARCA, ROTEIRO + MARCA)

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
