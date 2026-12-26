"""Rodada 20: põe a proposta "Simulados em blocos" no topo do index.html do artefato "Alterações simulado aron",
sem tirar nada do que já estava. Uso: python3 sim_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'blocos-r20' not in s, 'a proposta já está na página'

troca('<title>Alterações simulado aron</title>',
      '<title>Alterações simulado aron</title>\n<meta name="claude:search" content="Propostas para a aba Simulados de um site de estudos para vestibular. A mais nova: uma tela só, em blocos, '
      'com busca e filtros, uma linha por instituição com ano e botão Começar, simulado por conteúdo e histórico; com antes e depois e resposta Aprovo, Peço mudanças ou Recuso.">')

CSS = """
  /* proposta em blocos (23/12/2026) */
  #blocos-r20 .ferr { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 0 0 14px; }
  #blocos-r20 .seg button { min-height: 44px; padding: 9px 18px; font-size: 15px; }
  #blocos-r20 .lado.so-um { grid-template-columns: minmax(0, 1fr); }
  #blocos-r20 .lado.so-um > [hidden] { display: none; }
  #blocos-r20 .lado h3 { text-transform: none; letter-spacing: 0; font-size: 15px; }
  #blocos-r20 .tela { margin: 0 auto; }
  #blocos-r20 .lado { align-items: start; }
  #blocos-r20 .ferr .rot { font-size: 15px; color: var(--texto2); margin-left: 6px; }
  #blocos-r20 .textos { margin-top: 22px; }
  #blocos-r20 label.marcar { min-height: 44px; font-size: 15px; }
  #blocos-r20 .op-txt p { font-size: 15px; }
  #blocos-r20 .comentario { margin-top: 14px; }
  #blocos-r20 .comentario button { min-height: 44px; }
  #blocos-r20 .aviso { font-size: 15px; }
</style>"""
troca('\n</style>', CSS)

troca('<div class="barra"><div>Sua escolha: <b id="r-simop">nenhuma</b>', '<div class="barra"><div>Em blocos: <b id="r-b20">sem resposta</b> · Opções antigas: <b id="r-simop">nenhuma</b>')

SECAO = """  <section id="blocos-r20">
    <h2>Aba Simulados em blocos, com busca e filtros</h2>
    <p class="sub">Parte da opção 4 (busca com filtros), agora numa tela só, em blocos: uma linha por instituição e, embaixo, o simulado por conteúdo e os seus simulados. Dá para usar com o dedo.</p>
    <div class="ferr">
      <div class="seg" role="group" aria-label="O que ver" id="b20-vista"><button type="button" data-v="depois" aria-pressed="true">Depois</button><button type="button" data-v="antes" aria-pressed="false">Antes</button><button type="button" data-v="lado" aria-pressed="false">Lado a lado</button></div>
      <div class="seg" role="group" aria-label="Largura da tela" id="b20-larg"><button type="button" data-w="1440" aria-pressed="true">1440</button><button type="button" data-w="1280" aria-pressed="false">1280</button></div>
      <div class="seg" role="group" aria-label="Aluno da prévia" id="b20-aluno"><button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div>
    </div>
    <div class="lado so-um" id="b20-lado">
      <div id="b20-antes" hidden><h3><b>Antes</b> · no ar hoje</h3><div class="tela" id="b20-antes-caixa"><img src="antes/antes-claro.png" alt="Aba Simulados no ar hoje, página inteira"></div></div>
      <div id="b20-depois"><h3><b>Depois</b> · em blocos (dá para usar)</h3><div class="tela" id="b20-depois-caixa"><iframe id="b20-quadro" src="simulados-blocos.html?inteira=1" title="Aba Simulados em blocos" scrolling="no"></iframe></div></div>
    </div>
    <div class="textos">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="b20" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="b20" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="b20" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario">
      <textarea id="b20-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a aba Simulados em blocos"></textarea>
      <button type="button" id="b20-salvar">Salvar minha resposta</button>
      <p class="aviso" id="b20-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="antes-depois">\n    <h2>Antes e depois</h2>', SECAO + '  <section id="antes-depois">\n    <h2>Propostas anteriores: antes e depois</h2>')

ROTEIRO = """
  // proposta "Simulados em blocos" (23/12/2026): a tela de 1440 ou 1280 reduzida para a coluna; a resposta fica em respostas/simulados-blocos-20
  (() => {
    const lado = document.getElementById('b20-lado'), antes = document.getElementById('b20-antes'), depois = document.getElementById('b20-depois');
    const caixaA = document.getElementById('b20-antes-caixa'), caixaD = document.getElementById('b20-depois-caixa'), quadro = document.getElementById('b20-quadro');
    let larg = 1440, vista = 'depois', alto = 900;
    // o quadro tem a altura do conteúdo: a tela inteira aparece, sem rolagem por dentro
    const mede = () => {
      [caixaA, caixaD].forEach((c) => { c.style.maxWidth = larg + 'px'; });
      const w = caixaD.clientWidth; if (!w) return;
      try { alto = Math.max(400, Math.ceil(quadro.contentDocument.body.getBoundingClientRect().height)); } catch (e) { /* fica a última altura */ }
      quadro.style.width = larg + 'px'; quadro.style.height = alto + 'px'; quadro.style.transform = 'scale(' + (w / larg) + ')';
      caixaD.style.height = Math.round(alto * w / larg) + 'px';
    };
    quadro.addEventListener('load', () => { mede(); try { new ResizeObserver(mede).observe(quadro.contentDocument.body); } catch (e) { /* mede de novo no próximo toque */ } });
    const marca = (id, attr, v) => document.querySelectorAll('#' + id + ' button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset[attr] === v)));
    document.querySelectorAll('#b20-vista button').forEach((b) => b.addEventListener('click', () => {
      vista = b.dataset.v; marca('b20-vista', 'v', vista);
      antes.hidden = vista === 'depois'; depois.hidden = vista === 'antes'; lado.classList.toggle('so-um', vista !== 'lado'); mede();
    }));
    document.querySelectorAll('#b20-larg button').forEach((b) => b.addEventListener('click', () => { larg = +b.dataset.w; marca('b20-larg', 'w', b.dataset.w); mede(); }));
    document.querySelectorAll('#b20-aluno button').forEach((b) => b.addEventListener('click', () => {
      marca('b20-aluno', 'a', b.dataset.a);
      try { quadro.contentWindow.__sim20.aluno(b.dataset.a); } catch (e) { quadro.src = 'simulados-blocos.html?inteira=1&aluno=' + b.dataset.a; }
      if (vista === 'antes') document.querySelector('#b20-vista [data-v="depois"]').click();
    }));
    addEventListener('resize', mede); mede(); setTimeout(mede, 400);

    const CH = 'aprendice-aaron-simulados-blocos-20', DOC = 'respostas/simulados-blocos-20';
    const rs = [...document.querySelectorAll('input[name=b20]')], ob = document.getElementById('b20-obs'), est = document.getElementById('b20-estado');
    const le = () => ({ resposta: (rs.find((x) => x.checked) || {}).value || '', comentario: ob.value.trim().slice(0, 4000) });
    const pinta = () => { const d = le(); document.getElementById('r-b20').textContent = d.resposta ? d.resposta.toLowerCase() : 'sem resposta'; rs.forEach((x) => x.closest('.op').classList.toggle('marcada', x.checked)); };
    const falta = (d) => (d.resposta === 'Peço mudanças' || d.resposta === 'Recuso') && !d.comentario;
    let vezB = 0;
    const grava = async () => {
      const minha = ++vezB, d = le(); pinta();
      try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* sem navegador */ }
      est.textContent = 'Salvando…';
      const db = await pegaDb(); let ok = false;
      if (db) { try { await db.doc(DOC).set({ ...d, rodada: 20, quando: Date.now() }); ok = true; } catch (e) { ok = false; } }
      if (minha !== vezB) return;
      est.textContent = (ok ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (falta(d) ? ' Falta escrever o porquê no comentário.' : '');
    };
    rs.forEach((r) => r.addEventListener('change', grava));
    document.getElementById('b20-salvar').addEventListener('click', grava);
    (async () => {
      let d = null; const db = await pegaDb();
      if (db) { try { const snap = await db.doc(DOC).get(); if (snap && snap.exists) d = JSON.parse(JSON.stringify(snap.data())); } catch (e) { /* fica o do navegador */ } }
      if (!d) { try { d = JSON.parse(localStorage.getItem(CH) || 'null'); } catch (e) { d = null; } }
      if (!d || vezB || ob.value) return;
      rs.forEach((x) => { x.checked = x.value === String(d.resposta || ''); }); ob.value = String(d.comentario || ''); pinta();
    })();
  })();
</script>
</body>"""
assert s.count('</script>\n</body>') == 1
s = s.replace('</script>\n</body>', ROTEIRO)

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s))
