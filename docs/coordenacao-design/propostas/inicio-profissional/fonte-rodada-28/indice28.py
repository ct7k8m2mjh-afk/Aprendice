#!/usr/bin/env python3
"""Rodada 28: põe a proposta nova no alto da página do artefato, sem tirar nada. Uso: python3 indice28.py <index.html>"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r28' not in s

def troca(velho, novo):
    global s
    assert s.count(velho) == 1, (s.count(velho), velho[:80])
    s = s.replace(velho, novo)

troca('<div class="escolha-resumo">Início, rodada 25: <b id="r-iop25">nenhuma</b>',
      '<div class="escolha-resumo">Início, rodada 28: <b id="r-iop28">nenhuma</b> · Início, rodada 25: <b id="r-iop25">nenhuma</b>')

SECAO = '''  <section id="inicio-r28" style="scroll-margin-top: 150px">
    <h2>Aba Início: todos os botões com destino e a Meta da semana</h2>
    <p class="sub">Clique em qualquer botão: cada um leva ao destino que terá no site, e as outras telas aparecem como “Aqui será…”. O cartão escuro da Meta da semana tem três visuais novos para escolher.</p>
    <iframe id="op28-quadro" src="inicio-pro28.html" title="Aba Início: todos os botões com destino e a Meta da semana" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <h3 style="margin:22px 0 0">Botões com destino</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="ibt28" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="ibt28" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="ibt28" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:22px 0 0">Meta da semana: qual visual?</h3>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Como está</span><p>O cartão todo escuro.</p><label class="marcar"><input type="radio" name="imt28" value="Como está"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Degradê</span><p>O escuro vira verde no canto.</p><label class="marcar"><input type="radio" name="imt28" value="Degradê"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Alvo</span><p>Um alvo em lima e creme ao fundo.</p><label class="marcar"><input type="radio" name="imt28" value="Alvo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Duas cores</span><p>Escuro em cima, verde embaixo, com uma onda.</p><label class="marcar"><input type="radio" name="imt28" value="Duas cores"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op28-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 28 da aba Início"></textarea>
      <button type="button" id="op28-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op28-estado" role="status"></p>
    </div>
  </section>

'''
troca('  <section id="inicio-r25" style="scroll-margin-top: 150px">', SECAO + '  <section id="inicio-r25" style="scroll-margin-top: 150px">')

JS = '''  // proposta "todos os botões com destino e a Meta da semana" do Início (27/12/2026, rodada 28): guardada em prototipos/inicio-op2-28
  const quadroOp28 = document.getElementById('op28-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp28 = () => { try { quadroOp28.style.height = Math.ceil(quadroOp28.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op28Topo = () => quadroOp28.getBoundingClientRect().top + scrollY;
  const op28Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp28 = (y) => scrollTo(0, Math.max(0, op28Topo() + y - op28Barra() - 12));
  // a rolagem é anotada enquanto a tela está no Início: ao abrir outra tela o quadro encolhe, e a página perderia o lugar
  let op28Volta = null, op28Y = scrollY;
  addEventListener('scroll', () => { if (op28Volta == null) op28Y = scrollY; }, { passive: true });
  const op28Devolve = (v) => { let n = 0; const t = () => { window.aoAlturaOp28(); scrollTo(0, v); if (Math.abs(scrollY - v) > 2 && n++ < 25) setTimeout(t, 60); else op28Volta = null; }; t(); };
  window.aoRotaOp28 = (rota, y) => {
    window.aoAlturaOp28();
    if (rota) { if (op28Volta == null) op28Volta = op28Y; window.aoPontoOp28(y || 0); }
    else if (op28Volta != null) op28Devolve(op28Volta);
  };
  quadroOp28.addEventListener('load', () => { window.aoAlturaOp28(); try { new ResizeObserver(window.aoAlturaOp28).observe(quadroOp28.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op28Estado = document.getElementById('op28-estado'), op28Obs = document.getElementById('op28-obs');
  const op28Marcado = (n) => (document.querySelector('input[name=' + n + ']:checked') || {}).value || '';
  const op28Le = () => ({ comentario: op28Obs.value.trim().slice(0, 4000), botoes: op28Marcado('ibt28'), meta: op28Marcado('imt28') });
  const op28Resumo = () => { const d = op28Le(), t = [d.botoes ? 'botões: ' + d.botoes.toLowerCase() : '', d.meta ? 'meta: ' + d.meta.toLowerCase() : ''].filter(Boolean).join(', '); document.getElementById('r-iop28').textContent = t || 'nenhuma'; };
  const op28Falta = (d) => (d.botoes === 'Peço mudanças' || d.botoes === 'Recuso') && !d.comentario;
  const op28Salva = async () => {
    const d = op28Le(); op28Resumo(); noNavegador.gravar('inicio-op2-28', d); op28Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-28').set({ ...d, rodada: 28, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op28Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op28Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  // ao escolher um visual da meta, a tela de cima mostra esse visual
  const OP28_META = { 'Como está': '', 'Degradê': 'a', 'Alvo': 'b', 'Duas cores': 'c' };
  document.querySelectorAll('input[name=ibt28]').forEach((r) => r.addEventListener('change', op28Salva));
  document.querySelectorAll('input[name=imt28]').forEach((r) => r.addEventListener('change', () => { try { quadroOp28.contentWindow.mostraMeta28(OP28_META[r.value] || '', true); } catch (e) { /* a tela de cima ainda não abriu */ } op28Salva(); }));
  document.getElementById('op28-salvar').addEventListener('click', op28Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-28').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-28');
    if (!d || (d.rodada && d.rodada !== 28)) return;
    if (document.querySelector('#inicio-r28 input:checked') || op28Obs.value) return;
    document.querySelectorAll('input[name=ibt28]').forEach((r) => { r.checked = r.value === String(d.botoes || ''); });
    document.querySelectorAll('input[name=imt28]').forEach((r) => { r.checked = r.value === String(d.meta || ''); });
    op28Obs.value = String(d.comentario || ''); op28Resumo();
  })();

'''
troca('  // proposta "link de inscrição com folga" do Início (24/12/2026, rodada 25): guardada em prototipos/inicio-op2-25\n',
      JS + '  // proposta "link de inscrição com folga" do Início (24/12/2026, rodada 25): guardada em prototipos/inicio-op2-25\n')
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s))
