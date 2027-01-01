"""Rodada 15: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r15_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r15' not in s, 'a rodada 15 já está na página'

troca('<div class="escolha-resumo">Início, rodada 14: <b id="r-iop14">',
      '<div class="escolha-resumo">Início, rodada 15: <b id="r-iop15">nenhuma</b> · Início, rodada 14: <b id="r-iop14">')

SECAO = """  <section id="inicio-r15">
    <h2>Aba Início: com a cara do resto do site</h2>
    <p class="sub">O plano volta a alternar os cartões, numa caixa menor; Flashcards entra ao lado da Meta, e as caixas, os títulos e os botões seguem as medidas da aba da matéria. Escolha uma matéria e um tema na janela para testar; responda embaixo.</p>
    <iframe id="op15-quadro" src="inicio-pro15.html" title="Aba Início: plano alternando, flashcards e caixas como no resto do site" style="display:block;width:100%;height:1000px;border:0"></iframe>
    <h3 style="margin:18px 0 8px;font-size:16px">1. A tela nova</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="itela15" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="itela15" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="itela15" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">2. Meus resultados (teste)</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Pista na caixa</span><p>A caixa menor, ao lado da preparação.</p><label class="marcar"><input type="radio" name="ipista15" value="Pista na caixa" data-p="caixa"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Pista solta no fundo</span><p>Só a pista recortada, sem caixa.</p><label class="marcar"><input type="radio" name="ipista15" value="Pista solta no fundo" data-p="solta"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Nenhuma</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="ipista15" value="Nenhuma, quero mudanças"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op15-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 15 da aba Início"></textarea>
      <button type="button" id="op15-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op15-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r14">', SECAO + '  <section id="inicio-r14">')

ROTEIRO = """  // proposta "com a cara do resto do site" do Início (22/12/2026, rodada 15): guardada em prototipos/inicio-op2-15
  const quadroOp15 = document.getElementById('op15-quadro');
  window.aoAlturaOp15 = () => { try { quadroOp15.style.height = Math.ceil(quadroOp15.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op15Estado = document.getElementById('op15-estado'), op15Obs = document.getElementById('op15-obs');
  const OP15 = { tela: 'itela15', pista: 'ipista15' };
  const op15Le = () => { const d = { comentario: op15Obs.value.trim().slice(0, 4000) }; Object.entries(OP15).forEach(([k, n]) => { d[k] = (document.querySelector('input[name=' + n + ']:checked') || {}).value || ''; }); return d; };
  const op15Resumo = () => { const d = op15Le(), p = []; if (d.tela) p.push(d.tela.toLowerCase()); if (d.pista) p.push('resultados: ' + d.pista.split(',')[0].toLowerCase()); document.getElementById('r-iop15').textContent = p.length ? p.join('; ') : 'nenhuma'; };
  const op15Falta = (d) => (d.tela === 'Peço mudanças' || d.tela === 'Recuso') && !d.comentario;
  const op15Salva = async () => {
    const d = op15Le(); op15Resumo(); noNavegador.gravar('inicio-op2-15', d); op15Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-15').set({ ...d, rodada: 15, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op15Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op15Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  Object.values(OP15).forEach((n) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => r.addEventListener('change', () => {
    if (r.dataset.p) { try { quadroOp15.contentWindow.mostraPista15(r.dataset.p); } catch (e) { /* quadro ainda abrindo */ } }
    op15Salva();
  })));
  document.getElementById('op15-salvar').addEventListener('click', op15Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-15').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-15');
    if (!d || (d.rodada && d.rodada !== 15)) return;
    if (document.querySelector('#inicio-r15 input:checked') || op15Obs.value) return;
    Object.entries(OP15).forEach(([k, n]) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => { r.checked = r.value === String(d[k] || ''); }));
    op15Obs.value = String(d.comentario || ''); op15Resumo();
  })();

"""
MARCA = "  // proposta \"fundo, caixas juntas, títulos novos, plano na caixa e corrida 3D suave\" do Início (22/12/2026, rodada 14): guardada em prototipos/inicio-op2-14\n"
troca(MARCA, ROTEIRO + MARCA)

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
