"""Rodada 19: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r19_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r19' not in s, 'a rodada 19 já está na página'

troca('<div class="escolha-resumo">Início, rodada 18: <b id="r-iop18">',
      '<div class="escolha-resumo">Início, rodada 19: <b id="r-iop19">nenhuma</b> · Início, rodada 18: <b id="r-iop18">')

SECAO = """  <section id="inicio-r19">
    <h2>Aba Início: novos ajustes</h2>
    <p class="sub">A emenda do preto com o verde refeita, "Monte seu plano de estudos", meta com o número que você digitar, tecla verde ao passar o dedo e a Preparação preenchida. Toque em tudo na janela e responda embaixo.</p>
    <iframe id="op19-quadro" src="inicio-pro19.html" title="Aba Início: novos ajustes" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <h3 style="margin:18px 0 8px;font-size:16px">1. A tela com os ajustes</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="itela19" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="itela19" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="itela19" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">2. Título do cartão da prova</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Onde você quer passar?</span><label class="marcar"><input type="radio" name="iprova19" value="Título 1: Onde você quer passar?" data-p="1"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Qual é a sua prova?</span><label class="marcar"><input type="radio" name="iprova19" value="Título 2: Qual é a sua prova?" data-p="2"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Estude o que cai na sua prova</span><label class="marcar"><input type="radio" name="iprova19" value="Título 3: Estude o que cai na sua prova" data-p="3"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">3. Frase da parte verde</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">A prova manda no seu estudo.</span><label class="marcar"><input type="radio" name="iverde19" value="Verde 1: A prova manda no seu estudo." data-v="1"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Primeiro, o que mais cai na sua prova.</span><label class="marcar"><input type="radio" name="iverde19" value="Verde 2: Primeiro, o que mais cai na sua prova." data-v="2"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Tudo aqui se ajusta à sua prova.</span><label class="marcar"><input type="radio" name="iverde19" value="Verde 3: Tudo aqui se ajusta à sua prova." data-v="3"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op19-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 19 da aba Início"></textarea>
      <button type="button" id="op19-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op19-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r18">', SECAO + '  <section id="inicio-r18">')

ROTEIRO = """  // proposta "novos ajustes" do Início (23/12/2026, rodada 19): guardada em prototipos/inicio-op2-19
  const quadroOp19 = document.getElementById('op19-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp19 = () => { try { quadroOp19.style.height = Math.ceil(quadroOp19.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op19Topo = () => quadroOp19.getBoundingClientRect().top + scrollY;
  // a barra de cima fica presa no alto da página: o ponto de chegada fica logo abaixo dela
  const op19Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp19 = (y) => scrollTo(0, Math.max(0, op19Topo() + y - op19Barra() - 12));
  let op19Volta = null;
  window.aoRotaOp19 = (rota, y) => {
    window.aoAlturaOp19();
    if (rota) { if (op19Volta == null) op19Volta = scrollY; window.aoPontoOp19(y || 0); }
    else if (op19Volta != null) { const v = op19Volta; op19Volta = null; scrollTo(0, v); }
  };
  quadroOp19.addEventListener('load', () => { window.aoAlturaOp19(); try { new ResizeObserver(window.aoAlturaOp19).observe(quadroOp19.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op19Estado = document.getElementById('op19-estado'), op19Obs = document.getElementById('op19-obs');
  const OP19 = { tela: 'itela19', prova: 'iprova19', verde: 'iverde19' };
  const op19Le = () => { const d = { comentario: op19Obs.value.trim().slice(0, 4000) }; Object.entries(OP19).forEach(([k, n]) => { d[k] = (document.querySelector('input[name=' + n + ']:checked') || {}).value || ''; }); return d; };
  const op19Resumo = () => { const d = op19Le(), p = []; if (d.tela) p.push(d.tela.toLowerCase()); if (d.prova) p.push(d.prova.split(':')[0].toLowerCase()); if (d.verde) p.push(d.verde.split(':')[0].toLowerCase()); document.getElementById('r-iop19').textContent = p.length ? p.join('; ') : 'nenhuma'; };
  const op19Falta = (d) => (d.tela === 'Peço mudanças' || d.tela === 'Recuso') && !d.comentario;
  const op19Salva = async () => {
    const d = op19Le(); op19Resumo(); noNavegador.gravar('inicio-op2-19', d); op19Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-19').set({ ...d, rodada: 19, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op19Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op19Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  Object.values(OP19).forEach((n) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => r.addEventListener('change', () => {
    try { if (r.dataset.p) quadroOp19.contentWindow.mostraProva19(r.dataset.p); if (r.dataset.v) quadroOp19.contentWindow.mostraVerde19(r.dataset.v); } catch (e) { /* quadro ainda abrindo */ }
    op19Salva();
  })));
  document.getElementById('op19-salvar').addEventListener('click', op19Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-19').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-19');
    if (!d || (d.rodada && d.rodada !== 19)) return;
    if (document.querySelector('#inicio-r19 input:checked') || op19Obs.value) return;
    Object.entries(OP19).forEach(([k, n]) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => { r.checked = r.value === String(d[k] || ''); }));
    op19Obs.value = String(d.comentario || ''); op19Resumo();
  })();

"""
MARCA = '  // proposta "ajustes finos" do Início (22/12/2026, rodada 18): guardada em prototipos/inicio-op2-18\n'
troca(MARCA, ROTEIRO + MARCA)

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
