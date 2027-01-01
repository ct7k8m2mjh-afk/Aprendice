"""Rodada 25: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r25_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r25' not in s, 'a rodada 25 já está na página'
assert 'tira-btn' in s, 'a página no ar tem o roteiro "Tirar da página"; esta cópia não tem'

troca('<div class="escolha-resumo">Início, rodada 24: <b id="r-iop24">',
      '<div class="escolha-resumo">Início, rodada 25: <b id="r-iop25">nenhuma</b> · Início, rodada 24: <b id="r-iop24">')

SECAO = """  <section id="inicio-r25" style="scroll-margin-top: 150px">
    <h2>Aba Início: link de inscrição com folga</h2>
    <p class="sub">O site de inscrição ficava quase em cima da borda de baixo do cartão verde (12 px). Agora tem 21 px embaixo e mais espaço em cima, sem o cartão mudar de altura.</p>
    <iframe id="op25-quadro" src="inicio-pro25.html" title="Aba Início: link de inscrição com folga" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:18px">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="ilk25" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="ilk25" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="ilk25" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op25-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 25 da aba Início"></textarea>
      <button type="button" id="op25-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op25-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r24" style="scroll-margin-top: 150px">', SECAO + '  <section id="inicio-r24" style="scroll-margin-top: 150px">')

ROTEIRO = """  // proposta "link de inscrição com folga" do Início (24/12/2026, rodada 25): guardada em prototipos/inicio-op2-25
  const quadroOp25 = document.getElementById('op25-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp25 = () => { try { quadroOp25.style.height = Math.ceil(quadroOp25.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op25Topo = () => quadroOp25.getBoundingClientRect().top + scrollY;
  // a barra de cima fica presa no alto da página: o ponto de chegada fica logo abaixo dela
  const op25Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp25 = (y) => scrollTo(0, Math.max(0, op25Topo() + y - op25Barra() - 12));
  let op25Volta = null;
  window.aoRotaOp25 = (rota, y) => {
    window.aoAlturaOp25();
    if (rota) { if (op25Volta == null) op25Volta = scrollY; window.aoPontoOp25(y || 0); }
    else if (op25Volta != null) { const v = op25Volta; op25Volta = null; scrollTo(0, v); }
  };
  quadroOp25.addEventListener('load', () => { window.aoAlturaOp25(); try { new ResizeObserver(window.aoAlturaOp25).observe(quadroOp25.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op25Estado = document.getElementById('op25-estado'), op25Obs = document.getElementById('op25-obs');
  const op25Le = () => ({ comentario: op25Obs.value.trim().slice(0, 4000), link: (document.querySelector('input[name=ilk25]:checked') || {}).value || '' });
  const op25Resumo = () => { const d = op25Le(); document.getElementById('r-iop25').textContent = d.link ? 'link de inscrição: ' + d.link.toLowerCase() : 'nenhuma'; };
  const op25Falta = (d) => (d.link === 'Peço mudanças' || d.link === 'Recuso') && !d.comentario;
  const op25Salva = async () => {
    const d = op25Le(); op25Resumo(); noNavegador.gravar('inicio-op2-25', d); op25Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-25').set({ ...d, rodada: 25, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op25Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op25Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  document.querySelectorAll('input[name=ilk25]').forEach((r) => r.addEventListener('change', op25Salva));
  document.getElementById('op25-salvar').addEventListener('click', op25Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-25').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-25');
    if (!d || (d.rodada && d.rodada !== 25)) return;
    if (document.querySelector('#inicio-r25 input:checked') || op25Obs.value) return;
    document.querySelectorAll('input[name=ilk25]').forEach((r) => { r.checked = r.value === String(d.link || ''); });
    op25Obs.value = String(d.comentario || ''); op25Resumo();
  })();

"""
MARCA = '  // proposta "camaleão mais fluido e mais rápido" do Início (24/12/2026, rodada 24): guardada em prototipos/inicio-op2-24\n'
troca(MARCA, ROTEIRO + MARCA)

# a rodada 24 continua na página, mas só carrega quando a pessoa rola até ela (como as anteriores)
troca('<iframe id="op24-quadro" src=', '<iframe id="op24-quadro" loading="lazy" src=')

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode('utf-8')))
