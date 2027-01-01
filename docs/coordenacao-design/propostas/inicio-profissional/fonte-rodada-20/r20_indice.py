"""Rodada 20: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r20_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r20' not in s, 'a rodada 20 já está na página'

troca('<div class="escolha-resumo">Início, rodada 19: <b id="r-iop19">',
      '<div class="escolha-resumo">Início, rodada 20: <b id="r-iop20">nenhuma</b> · Início, rodada 19: <b id="r-iop19">')

SECAO = """  <section id="inicio-r20">
    <h2>Aba Início: camaleão que acena e inscrição</h2>
    <p class="sub">O camaleão começa camuflado na caixa, ganha cor e dá um aceno (toque nele para repetir). Com a prova escolhida, a parte verde mostra o site oficial de inscrição.</p>
    <iframe id="op20-quadro" src="inicio-pro20.html" title="Aba Início: camaleão que acena e inscrição" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <h3 style="margin:18px 0 8px;font-size:16px">1. O camaleão camuflado que aparece e acena</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="icm20" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="icm20" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="icm20" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">2. O site de inscrição na parte verde</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="iins20" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="iins20" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="iins20" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op20-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 20 da aba Início"></textarea>
      <button type="button" id="op20-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op20-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r19">', SECAO + '  <section id="inicio-r19">')

ROTEIRO = """  // proposta "camaleão que acena e inscrição" do Início (23/12/2026, rodada 20): guardada em prototipos/inicio-op2-20
  const quadroOp20 = document.getElementById('op20-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp20 = () => { try { quadroOp20.style.height = Math.ceil(quadroOp20.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op20Topo = () => quadroOp20.getBoundingClientRect().top + scrollY;
  // a barra de cima fica presa no alto da página: o ponto de chegada fica logo abaixo dela
  const op20Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp20 = (y) => scrollTo(0, Math.max(0, op20Topo() + y - op20Barra() - 12));
  let op20Volta = null;
  window.aoRotaOp20 = (rota, y) => {
    window.aoAlturaOp20();
    if (rota) { if (op20Volta == null) op20Volta = scrollY; window.aoPontoOp20(y || 0); }
    else if (op20Volta != null) { const v = op20Volta; op20Volta = null; scrollTo(0, v); }
  };
  quadroOp20.addEventListener('load', () => { window.aoAlturaOp20(); try { new ResizeObserver(window.aoAlturaOp20).observe(quadroOp20.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op20Estado = document.getElementById('op20-estado'), op20Obs = document.getElementById('op20-obs');
  const OP20 = { camaleao: 'icm20', inscricao: 'iins20' };
  const op20Le = () => { const d = { comentario: op20Obs.value.trim().slice(0, 4000) }; Object.entries(OP20).forEach(([k, n]) => { d[k] = (document.querySelector('input[name=' + n + ']:checked') || {}).value || ''; }); return d; };
  const op20Resumo = () => { const d = op20Le(), p = []; if (d.camaleao) p.push('camaleão: ' + d.camaleao.toLowerCase()); if (d.inscricao) p.push('inscrição: ' + d.inscricao.toLowerCase()); document.getElementById('r-iop20').textContent = p.length ? p.join('; ') : 'nenhuma'; };
  const op20Falta = (d) => [d.camaleao, d.inscricao].some((r) => r === 'Peço mudanças' || r === 'Recuso') && !d.comentario;
  const op20Salva = async () => {
    const d = op20Le(); op20Resumo(); noNavegador.gravar('inicio-op2-20', d); op20Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-20').set({ ...d, rodada: 20, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op20Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op20Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  Object.values(OP20).forEach((n) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => r.addEventListener('change', op20Salva)));
  document.getElementById('op20-salvar').addEventListener('click', op20Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-20').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-20');
    if (!d || (d.rodada && d.rodada !== 20)) return;
    if (document.querySelector('#inicio-r20 input:checked') || op20Obs.value) return;
    Object.entries(OP20).forEach(([k, n]) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => { r.checked = r.value === String(d[k] || ''); }));
    op20Obs.value = String(d.comentario || ''); op20Resumo();
  })();

"""
MARCA = '  // proposta "novos ajustes" do Início (23/12/2026, rodada 19): guardada em prototipos/inicio-op2-19\n'
troca(MARCA, ROTEIRO + MARCA)

# as rodadas 14 a 19 continuam na página, mas só carregam quando a pessoa rola até elas (a página abria 12 telas pesadas de uma vez)
for n in range(14, 20):
    troca('<iframe id="op%d-quadro" src=' % n, '<iframe id="op%d-quadro" loading="lazy" src=' % n)

# o título da seção não fica atrás da barra presa quando se chega pelo endereço #inicio-r20
troca('<section id="inicio-r20">', '<section id="inicio-r20" style="scroll-margin-top: 150px">')

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
