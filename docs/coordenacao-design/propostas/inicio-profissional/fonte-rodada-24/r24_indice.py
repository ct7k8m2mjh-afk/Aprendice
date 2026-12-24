"""Rodada 24: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r24_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r24' not in s, 'a rodada 24 já está na página'

troca('<div class="escolha-resumo">Início, rodada 20: <b id="r-iop20">',
      '<div class="escolha-resumo">Início, rodada 24: <b id="r-iop24">nenhuma</b> · Início, rodada 20: <b id="r-iop20">')

SECAO = """  <section id="inicio-r24" style="scroll-margin-top: 150px">
    <h2>Aba Início: camaleão mais fluido e mais rápido</h2>
    <p class="sub">O desenho do camaleão é o mesmo. O movimento passou de 24 para 60 quadros por segundo, e ele sai da camuflagem e começa a acenar em cerca de 1 segundo, em vez de quase 3.</p>
    <iframe id="op24-quadro" src="inicio-pro24.html" title="Aba Início: camaleão mais fluido e mais rápido" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:18px">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="icm24" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="icm24" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="icm24" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op24-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 24 da aba Início"></textarea>
      <button type="button" id="op24-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op24-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r20" style="scroll-margin-top: 150px">', SECAO + '  <section id="inicio-r20" style="scroll-margin-top: 150px">')

ROTEIRO = """  // proposta "camaleão mais fluido e mais rápido" do Início (24/12/2026, rodada 24): guardada em prototipos/inicio-op2-24
  const quadroOp24 = document.getElementById('op24-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp24 = () => { try { quadroOp24.style.height = Math.ceil(quadroOp24.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op24Topo = () => quadroOp24.getBoundingClientRect().top + scrollY;
  // a barra de cima fica presa no alto da página: o ponto de chegada fica logo abaixo dela
  const op24Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp24 = (y) => scrollTo(0, Math.max(0, op24Topo() + y - op24Barra() - 12));
  let op24Volta = null;
  window.aoRotaOp24 = (rota, y) => {
    window.aoAlturaOp24();
    if (rota) { if (op24Volta == null) op24Volta = scrollY; window.aoPontoOp24(y || 0); }
    else if (op24Volta != null) { const v = op24Volta; op24Volta = null; scrollTo(0, v); }
  };
  quadroOp24.addEventListener('load', () => { window.aoAlturaOp24(); try { new ResizeObserver(window.aoAlturaOp24).observe(quadroOp24.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op24Estado = document.getElementById('op24-estado'), op24Obs = document.getElementById('op24-obs');
  const op24Le = () => ({ comentario: op24Obs.value.trim().slice(0, 4000), camaleao: (document.querySelector('input[name=icm24]:checked') || {}).value || '' });
  const op24Resumo = () => { const d = op24Le(); document.getElementById('r-iop24').textContent = d.camaleao ? 'camaleão: ' + d.camaleao.toLowerCase() : 'nenhuma'; };
  const op24Falta = (d) => (d.camaleao === 'Peço mudanças' || d.camaleao === 'Recuso') && !d.comentario;
  const op24Salva = async () => {
    const d = op24Le(); op24Resumo(); noNavegador.gravar('inicio-op2-24', d); op24Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-24').set({ ...d, rodada: 24, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op24Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op24Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  document.querySelectorAll('input[name=icm24]').forEach((r) => r.addEventListener('change', op24Salva));
  document.getElementById('op24-salvar').addEventListener('click', op24Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-24').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-24');
    if (!d || (d.rodada && d.rodada !== 24)) return;
    if (document.querySelector('#inicio-r24 input:checked') || op24Obs.value) return;
    document.querySelectorAll('input[name=icm24]').forEach((r) => { r.checked = r.value === String(d.camaleao || ''); });
    op24Obs.value = String(d.comentario || ''); op24Resumo();
  })();

"""
MARCA = '  // proposta "camaleão que acena e inscrição" do Início (23/12/2026, rodada 20): guardada em prototipos/inicio-op2-20\n'
troca(MARCA, ROTEIRO + MARCA)

# a rodada 20 continua na página, mas só carrega quando a pessoa rola até ela (como as anteriores)
troca('<iframe id="op20-quadro" src=', '<iframe id="op20-quadro" loading="lazy" src=')

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode('utf-8')))
