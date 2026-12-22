"""Rodada 17: põe a proposta nova no topo do index.html do artefato "Alterações Aaron", sem tirar nenhuma das anteriores.
Uso: python3 r17_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'inicio-r17' not in s, 'a rodada 17 já está na página'

troca('<div class="escolha-resumo">Início, rodada 16: <b id="r-iop16">',
      '<div class="escolha-resumo">Início, rodada 17: <b id="r-iop17">nenhuma</b> · Início, rodada 16: <b id="r-iop16">')

SECAO = """  <section id="inicio-r17">
    <h2>Aba Início: primeiro acesso</h2>
    <p class="sub">Quem acabou de entrar vê as boas-vindas, e cada bloco aparece quando o aluno faz a parte dele: a prova traz a Preparação, a meta é criada na caixa e o Continue surge depois de começar. Toque em tudo na janela e responda embaixo.</p>
    <iframe id="op17-quadro" src="inicio-pro17.html" title="Aba Início: primeiro acesso" scrolling="no" style="display:block;width:100%;height:1700px;border:0"></iframe>
    <h3 style="margin:18px 0 8px;font-size:16px">1. A tela nova</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="itela17" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="itela17" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="itela17" value="Recuso"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">2. Título do Plano de hoje</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Cápsula clara</span><p>Na cor do papel, com o tracinho verde.</p><label class="marcar"><input type="radio" name="iplano17" value="Cápsula clara" data-c="clara"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Cápsula escura</span><p>Na cor da aba da prova.</p><label class="marcar"><input type="radio" name="iplano17" value="Cápsula escura" data-c="escura"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Nenhuma</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="iplano17" value="Nenhuma, quero mudanças"> Escolher</label></div></div>
    </div>
    <h3 style="margin:18px 0 8px;font-size:16px">3. Texto de boas-vindas</h3>
    <div class="textos" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="op"><div class="op-txt"><span class="frase">Boas-vindas ao Aprendice</span><p>Aqui você estuda pelas questões que já caíram nas provas, da mais fácil à mais difícil.</p><label class="marcar"><input type="radio" name="itexto17" value="Texto 1: Boas-vindas ao Aprendice" data-t="1"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Comece seus estudos</span><p>Escolha uma matéria e resolva a primeira questão de prova.</p><label class="marcar"><input type="radio" name="itexto17" value="Texto 2: Comece seus estudos" data-t="2"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Sua aprovação começa por uma questão</span><p>Escolha a matéria e resolva a primeira. A correção mostra o que faltou no seu raciocínio.</p><label class="marcar"><input type="radio" name="itexto17" value="Texto 3: Sua aprovação começa por uma questão" data-t="3"> Escolher</label></div></div>
    </div>
    <div class="comentario" style="margin-top:14px">
      <textarea id="op17-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a rodada 17 da aba Início"></textarea>
      <button type="button" id="op17-salvar">Salvar minha resposta</button>
      <p class="aviso" id="op17-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="inicio-r16">', SECAO + '  <section id="inicio-r16">')

ROTEIRO = """  // proposta "primeiro acesso" do Início (22/12/2026, rodada 17): guardada em prototipos/inicio-op2-17
  const quadroOp17 = document.getElementById('op17-quadro');
  // o quadro tem sempre a altura da página de dentro: a tela aparece inteira e quem rola é só esta página
  window.aoAlturaOp17 = () => { try { quadroOp17.style.height = Math.ceil(quadroOp17.contentDocument.body.getBoundingClientRect().height + 4) + 'px'; } catch (e) { /* altura fixa */ } };
  const op17Topo = () => quadroOp17.getBoundingClientRect().top + scrollY;
  // a barra de cima fica presa no alto da página: o ponto de chegada fica logo abaixo dela
  const op17Barra = () => { const b = document.querySelector('.barra'); return b && getComputedStyle(b).position === 'sticky' ? b.offsetHeight : 0; };
  window.aoPontoOp17 = (y) => scrollTo(0, Math.max(0, op17Topo() + y - op17Barra() - 12));
  let op17Volta = null;
  window.aoRotaOp17 = (rota, y) => {
    window.aoAlturaOp17();
    if (rota) { if (op17Volta == null) op17Volta = scrollY; window.aoPontoOp17(y || 0); }
    else if (op17Volta != null) { const v = op17Volta; op17Volta = null; scrollTo(0, v); }
  };
  quadroOp17.addEventListener('load', () => { window.aoAlturaOp17(); try { new ResizeObserver(window.aoAlturaOp17).observe(quadroOp17.contentDocument.body); } catch (e) { /* o quadro avisa sozinho */ } });
  const op17Estado = document.getElementById('op17-estado'), op17Obs = document.getElementById('op17-obs');
  const OP17 = { tela: 'itela17', plano: 'iplano17', texto: 'itexto17' };
  const op17Le = () => { const d = { comentario: op17Obs.value.trim().slice(0, 4000) }; Object.entries(OP17).forEach(([k, n]) => { d[k] = (document.querySelector('input[name=' + n + ']:checked') || {}).value || ''; }); return d; };
  const op17Resumo = () => { const d = op17Le(), p = []; if (d.tela) p.push(d.tela.toLowerCase()); if (d.plano) p.push('plano: ' + d.plano.split(',')[0].toLowerCase()); if (d.texto) p.push(d.texto.split(':')[0].toLowerCase()); document.getElementById('r-iop17').textContent = p.length ? p.join('; ') : 'nenhuma'; };
  const op17Falta = (d) => (d.tela === 'Peço mudanças' || d.tela === 'Recuso') && !d.comentario;
  const op17Salva = async () => {
    const d = op17Le(); op17Resumo(); noNavegador.gravar('inicio-op2-17', d); op17Estado.textContent = 'Salvando…';
    const db = await pegaDb(); let noArtefato = false;
    if (db) { try { await db.doc('prototipos/inicio-op2-17').set({ ...d, rodada: 17, quando: Date.now() }); noArtefato = true; } catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); } }
    op17Estado.textContent = (noArtefato ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (op17Falta(d) ? ' Falta escrever o porquê no comentário.' : '');
  };
  Object.values(OP17).forEach((n) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => r.addEventListener('change', () => {
    try { if (r.dataset.c) quadroOp17.contentWindow.mostraPlano17(r.dataset.c); if (r.dataset.t) quadroOp17.contentWindow.mostraTexto17(r.dataset.t); } catch (e) { /* quadro ainda abrindo */ }
    op17Salva();
  })));
  document.getElementById('op17-salvar').addEventListener('click', op17Salva);
  (async () => {
    let d = null; const db = await pegaDb();
    if (db) { try { const snap = await db.doc('prototipos/inicio-op2-17').get(); if (snap && snap.exists) d = snap.data(); } catch (e) { /* fica o que há neste navegador */ } }
    d = d || noNavegador.ler('inicio-op2-17');
    if (!d || (d.rodada && d.rodada !== 17)) return;
    if (document.querySelector('#inicio-r17 input:checked') || op17Obs.value) return;
    Object.entries(OP17).forEach(([k, n]) => document.querySelectorAll('input[name=' + n + ']').forEach((r) => { r.checked = r.value === String(d[k] || ''); }));
    op17Obs.value = String(d.comentario || ''); op17Resumo();
  })();

"""
MARCA = '  // proposta "títulos variados e plano sem caixa" do Início (22/12/2026, rodada 16): guardada em prototipos/inicio-op2-16\n'
troca(MARCA, ROTEIRO + MARCA)

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
