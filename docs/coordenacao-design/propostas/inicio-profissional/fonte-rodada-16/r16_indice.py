"""Rodada 16: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r16_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r16' not in s, 'a rodada 16 já está na página'

troca('<div class="escolha-resumo">Início, rodada 15: <b id="r-iop15">',
      '<div class="escolha-resumo">Início, rodada 16: <b id="r-iop16">nenhuma</b> · Início, rodada 15: <b id="r-iop15">')

SECAO = """  <section id="inicio-r16">
    <h2>Aba Início: títulos variados e plano sem caixa</h2>
    <p class="sub">Os cartões do plano passam soltos, sem caixa em volta e um pouco menores, e os títulos variam (objeto só no Plano e na Meta). A tela aparece inteira: é só arrastar a página.</p>
    <iframe id="op16-quadro" src="inicio-pro16.html" title="Aba Início: cartões do plano soltos e títulos variados" scrolling="no" style="display:block;width:100%;height:1900px;border:0"></iframe>
    <h3 style="margin:18px 0 8px;font-size:16px">1. A tela nova</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="itela16" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="itela16" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="itela16" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">2. Meus resultados (teste)</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Pista na caixa</span><p>A caixa menor, ao lado da preparação.</p><label class="marcar"><input type="radio" name="ipista16" value="Pista na caixa" data-p="caixa"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Pista solta no fundo</span><p>Só a pista recortada, sem caixa.</p><label class="marcar"><input type="radio" name="ipista16" value="Pista solta no fundo" data-p="solta"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Nenhuma</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="ipista16" value="Nenhuma, quero mudanças"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op16-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 16 da aba Início"></textarea>
      <button type="button" id="op16-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op16-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r15">', SECAO + '  <section id="inicio-r15">')

ROTEIRO = """  // proposta "títulos variados e plano sem caixa" do Início (22/12/2026, rodada 16): guardada em prototipos/inicio-op2-16
  const quadroOp16 = document.getElementById('op16-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp16 = () => { try { quadroOp16.style.height = Math.ceil(quadroOp16.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op16Topo = () => quadroOp16.getBoundingClientRect().top + scrollY;
  // a barra de cima fica presa no alto da página: o ponto de chegada fica logo abaixo dela
  const op16Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp16 = (y) => scrollTo(0, Math.max(0, op16Topo() + y - op16Barra() - 12));
  let op16Volta = null;
  window.aoRotaOp16 = (rota, y) => {
    window.aoAlturaOp16();
    if (rota) { if (op16Volta == null) op16Volta = scrollY; window.aoPontoOp16(y || 0); }
    else if (op16Volta != null) { const v = op16Volta; op16Volta = null; scrollTo(0, v); }
  };
  quadroOp16.addEventListener('load', () => { window.aoAlturaOp16(); try { new ResizeObserver(window.aoAlturaOp16).observe(quadroOp16.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op16Estado = document.getElementById('op16-estado'), op16Obs = document.getElementById('op16-obs');
  const OP16 = { tela: 'itela16', pista: 'ipista16' };
  const op16Le = () => { const d = { comentario: op16Obs.value.trim().slice(0, 4000) }; Object.entries(OP16).forEach(([k, n]) => { d[k] = (document.querySelector('input[name=' + n + ']:checked') || {}).value || ''; }); return d; };
  const op16Resumo = () => { const d = op16Le(), p = []; if (d.tela) p.push(d.tela.toLowerCase()); if (d.pista) p.push('resultados: ' + d.pista.split(',')[0].toLowerCase()); document.getElementById('r-iop16').textContent = p.length ? p.join('; ') : 'nenhuma'; };
  const op16Falta = (d) => (d.tela === 'Peço mudanças' || d.tela === 'Recuso') && !d.comentario;
  const op16Salva = async () => {
    const d = op16Le(); op16Resumo(); noNavegador.gravar('inicio-op2-16', d); op16Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-16').set({ ...d, rodada: 16, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op16Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op16Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  Object.values(OP16).forEach((n) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => r.addEventListener('change', () => {
    if (r.dataset.p) { try { quadroOp16.contentWindow.mostraPista16(r.dataset.p); } catch (e) { /* quadro ainda abrindo */ } }
    op16Salva();
  })));
  document.getElementById('op16-salvar').addEventListener('click', op16Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-16').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-16');
    if (!d || (d.rodada && d.rodada !== 16)) return;
    if (document.querySelector('#inicio-r16 input:checked') || op16Obs.value) return;
    Object.entries(OP16).forEach(([k, n]) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => { r.checked = r.value === String(d[k] || ''); }));
    op16Obs.value = String(d.comentario || ''); op16Resumo();
  })();

"""
MARCA = "  // proposta \"com a cara do resto do site\" do Início (22/12/2026, rodada 15): guardada em prototipos/inicio-op2-15\n"
troca(MARCA, ROTEIRO + MARCA)

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
