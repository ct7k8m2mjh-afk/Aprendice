#!/usr/bin/env python3
"""Rodada 29: põe a proposta nova no alto da página do artefato, sem tirar nada. Uso: python3 indice29.py <index.html>"""
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
assert 'inicio-r29' not in s


def troca(velho, novo):
    global s
    assert s.count(velho) == 1, (s.count(velho), velho[:80])
    s = s.replace(velho, novo)


troca('<div class="escolha-resumo">Início, rodada 28: <b id="r-iop28">nenhuma</b>',
      '<div class="escolha-resumo">Início, rodada 29: <b id="r-iop29">nenhuma</b> · Início, rodada 28: <b id="r-iop28">nenhuma</b>')

SECAO = '''  <section id="inicio-r29" style="scroll-margin-top: 150px">
    <h2>Aba Início: Minhas estatísticas na pista e o link de inscrição</h2>
    <p class="sub">Em “Minhas estatísticas”, o “Ver todas” abre a pista inteira com cada número dentro dela: arraste, escolha uma parada e o camaleão corre até lá. A Meta da semana ficou com o alvo, o botão “Escolher a prova” saiu das boas-vindas e o link de inscrição tem três visuais para escolher.</p>
    <iframe id="op29-quadro" src="inicio-pro29.html" title="Aba Início: Minhas estatísticas na pista e o link de inscrição" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <h3 style="margin:22px 0 0">Minhas estatísticas na pista</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="ies29" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="ies29" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="ies29" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:22px 0 0">Link de inscrição: qual visual?</h3>
    <div class="textos" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px">
      <div class="op"><div class="op-txt"><span class="frase">Como está</span><p>O texto com o endereço sublinhado embaixo.</p><label class="marcar"><input type="radio" name="iin29" value="Como está"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Botão</span><p>Um botão claro, com o endereço pequeno.</p><label class="marcar"><input type="radio" name="iin29" value="Botão"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Faixa escura</span><p>A ponta do ingresso escura, com a seta num círculo.</p><label class="marcar"><input type="radio" name="iin29" value="Faixa escura"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Etiqueta</span><p>Só o contorno, numa linha, sem o endereço.</p><label class="marcar"><input type="radio" name="iin29" value="Etiqueta"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op29-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 29 da aba Início"></textarea>
      <button type="button" id="op29-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op29-estado" role="status"></p>
    </div>
  </section>

'''
troca('  <section id="inicio-r28" style="scroll-margin-top: 150px">', SECAO + '  <section id="inicio-r28" style="scroll-margin-top: 150px">')

JS = '''  // proposta "Minhas estatísticas na pista e o link de inscrição" do Início (27/12/2026, rodada 29): guardada em prototipos/inicio-op2-29
  const quadroOp29 = document.getElementById('op29-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp29 = () => { try { quadroOp29.style.height = Math.ceil(quadroOp29.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op29Topo = () => quadroOp29.getBoundingClientRect().top + scrollY;
  const op29Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp29 = (y) => scrollTo(0, Math.max(0, op29Topo() + y - op29Barra() - 12));
  // a rolagem é anotada enquanto a tela está no Início: ao abrir outra tela o quadro encolhe, e a página perderia o lugar
  let op29Volta = null, op29Y = scrollY;
  addEventListener('scroll', () => { if (op29Volta == null) op29Y = scrollY; }, { passive: true });
  const op29Devolve = (v) => { let n = 0; const t = () => { window.aoAlturaOp29(); scrollTo(0, v); if (Math.abs(scrollY - v) > 2 && n++ < 25) setTimeout(t, 60); else op29Volta = null; }; t(); };
  window.aoRotaOp29 = (rota, y) => {
    window.aoAlturaOp29();
    if (rota) { if (op29Volta == null) op29Volta = op29Y; window.aoPontoOp29(y || 0); }
    else if (op29Volta != null) op29Devolve(op29Volta);
  };
  quadroOp29.addEventListener('load', () => { window.aoAlturaOp29(); try { new ResizeObserver(window.aoAlturaOp29).observe(quadroOp29.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op29Estado = document.getElementById('op29-estado'), op29Obs = document.getElementById('op29-obs');
  const op29Marcado = (n) => (document.querySelector('input[name=' + n + ']:checked') || {}).value || '';
  const op29Le = () => ({ comentario: op29Obs.value.trim().slice(0, 4000), estatisticas: op29Marcado('ies29'), inscricao: op29Marcado('iin29') });
  const op29Resumo = () => { const d = op29Le(), t = [d.estatisticas ? 'estatísticas: ' + d.estatisticas.toLowerCase() : '', d.inscricao ? 'inscrição: ' + d.inscricao.toLowerCase() : ''].filter(Boolean).join(', '); document.getElementById('r-iop29').textContent = t || 'nenhuma'; };
  const op29Falta = (d) => (d.estatisticas === 'Peço mudanças' || d.estatisticas === 'Recuso') && !d.comentario;
  const op29Salva = async () => {
    const d = op29Le(); op29Resumo(); noNavegador.gravar('inicio-op2-29', d); op29Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-29').set({ ...d, rodada: 29, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op29Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op29Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  // ao escolher um visual do link de inscrição, a tela de cima mostra esse visual
  const OP29_INS = { 'Como está': '0', 'Botão': 'a', 'Faixa escura': 'b', 'Etiqueta': 'c' };
  document.querySelectorAll('input[name=ies29]').forEach((r) => r.addEventListener('change', op29Salva));
  document.querySelectorAll('input[name=iin29]').forEach((r) => r.addEventListener('change', () => { try { quadroOp29.contentWindow.mostraIns29(OP29_INS[r.value] || '0', true); } catch (e) { /* a tela de cima ainda não abriu */ } op29Salva(); }));
  document.getElementById('op29-salvar').addEventListener('click', op29Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-29').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-29');
    if (!d || (d.rodada && d.rodada !== 29)) return;
    if (document.querySelector('#inicio-r29 input:checked') || op29Obs.value) return;
    document.querySelectorAll('input[name=ies29]').forEach((r) => { r.checked = r.value === String(d.estatisticas || ''); });
    document.querySelectorAll('input[name=iin29]').forEach((r) => { r.checked = r.value === String(d.inscricao || ''); });
    op29Obs.value = String(d.comentario || ''); op29Resumo();
  })();

'''
troca('  // proposta "todos os botões com destino e a Meta da semana" do Início (27/12/2026, rodada 28): guardada em prototipos/inicio-op2-28\n',
      JS + '  // proposta "todos os botões com destino e a Meta da semana" do Início (27/12/2026, rodada 28): guardada em prototipos/inicio-op2-28\n')
open(p, 'w', encoding='utf-8').write(s)
print('index', len(s))
