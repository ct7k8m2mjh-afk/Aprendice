"""Rodada 21: põe a proposta "Simulados no mapa" no topo do index.html do artefato "Alterações simulado aron",
sem tirar nada do que já estava. Uso: python3 mapa_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'mapa-r21' not in s, 'a proposta já está na página'

# as regras da seção em blocos valem também para a seção do mapa
ini, fim = s.index('  /* proposta em blocos (23/12/2026) */'), s.index('</style>')
regras = s[ini:fim]
assert regras.count('#blocos-r20') >= 10
s = s[:fim] + regras.replace('/* proposta em blocos (23/12/2026) */', '/* proposta no mapa (23/12/2026) */').replace('#blocos-r20', '#mapa-r21') + s[fim:]

troca('<div class="barra"><div>Em blocos: <b id="r-b20">sem resposta</b>', '<div class="barra"><div>No mapa: <b id="r-m21">sem resposta</b> · Em blocos: <b id="r-b20">sem resposta</b>')
# a prévia em blocos deixa de ser a primeira: só carrega quando chegar perto da tela
troca('<iframe id="b20-quadro" src="simulados-blocos.html?inteira=1" title="Aba Simulados em blocos" scrolling="no"></iframe>',
      '<iframe id="b20-quadro" src="simulados-blocos.html?inteira=1" title="Aba Simulados em blocos" scrolling="no" loading="lazy"></iframe>')

SECAO = """  <section id="mapa-r21">
    <h2>Aba Simulados no mapa do Brasil</h2>
    <p class="sub">A lista de faculdades vira um mapa: toque no estado, o mapa chega mais perto e mostra as provas; toque na prova e comece. Dá para usar com o dedo ou com o mouse.</p>
    <div class="ferr">
      <div class="seg" role="group" aria-label="O que ver" id="m21-vista"><button type="button" data-v="depois" aria-pressed="true">Depois</button><button type="button" data-v="antes" aria-pressed="false">Antes</button><button type="button" data-v="lado" aria-pressed="false">Lado a lado</button></div>
      <div class="seg" role="group" aria-label="Largura da tela" id="m21-larg"><button type="button" data-w="1440" aria-pressed="true">1440</button><button type="button" data-w="1280" aria-pressed="false">1280</button></div>
      <div class="seg" role="group" aria-label="Aluno da prévia" id="m21-aluno"><button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div>
    </div>
    <div class="lado so-um" id="m21-lado">
      <div id="m21-antes" hidden><h3><b>Antes</b> · no ar hoje</h3><div class="tela" id="m21-antes-caixa"><img src="antes/antes-claro.png" alt="Aba Simulados no ar hoje, página inteira" loading="lazy"></div></div>
      <div id="m21-depois"><h3><b>Depois</b> · no mapa (dá para usar)</h3><div class="tela" id="m21-depois-caixa"><iframe id="m21-quadro" src="simulados-mapa.html?inteira=1" title="Aba Simulados no mapa" scrolling="no"></iframe></div></div>
    </div>
    <div class="textos">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="m21" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="m21" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="m21" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario">
      <textarea id="m21-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre a aba Simulados no mapa"></textarea>
      <button type="button" id="m21-salvar">Salvar minha resposta</button>
      <p class="aviso" id="m21-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="blocos-r20">\n', SECAO + '  <section id="blocos-r20">\n')

ROTEIRO = """
  // proposta "Simulados no mapa" (23/12/2026): a tela de 1440 ou 1280 reduzida para a coluna; a resposta fica em respostas/simulados-mapa-21
  (() => {
    const lado = document.getElementById('m21-lado'), antes = document.getElementById('m21-antes'), depois = document.getElementById('m21-depois');
    const caixaA = document.getElementById('m21-antes-caixa'), caixaD = document.getElementById('m21-depois-caixa'), quadro = document.getElementById('m21-quadro');
    let larg = 1440, vista = 'depois', alto = 1100;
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
    document.querySelectorAll('#m21-vista button').forEach((b) => b.addEventListener('click', () => {
      vista = b.dataset.v; marca('m21-vista', 'v', vista);
      antes.hidden = vista === 'depois'; depois.hidden = vista === 'antes'; lado.classList.toggle('so-um', vista !== 'lado'); mede();
    }));
    document.querySelectorAll('#m21-larg button').forEach((b) => b.addEventListener('click', () => { larg = +b.dataset.w; marca('m21-larg', 'w', b.dataset.w); mede(); }));
    document.querySelectorAll('#m21-aluno button').forEach((b) => b.addEventListener('click', () => {
      marca('m21-aluno', 'a', b.dataset.a);
      try { quadro.contentWindow.__mapa21.aluno(b.dataset.a); } catch (e) { quadro.src = 'simulados-mapa.html?inteira=1&aluno=' + b.dataset.a; }
      if (vista === 'antes') document.querySelector('#m21-vista [data-v="depois"]').click();
    }));
    addEventListener('resize', mede); mede(); setTimeout(mede, 400);

    const CH = 'aprendice-aaron-simulados-mapa-21', DOC = 'respostas/simulados-mapa-21';
    const rs = [...document.querySelectorAll('input[name=m21]')], ob = document.getElementById('m21-obs'), est = document.getElementById('m21-estado');
    const le = () => ({ resposta: (rs.find((x) => x.checked) || {}).value || '', comentario: ob.value.trim().slice(0, 4000) });
    const pinta = () => { const d = le(); document.getElementById('r-m21').textContent = d.resposta ? d.resposta.toLowerCase() : 'sem resposta'; rs.forEach((x) => x.closest('.op').classList.toggle('marcada', x.checked)); };
    const falta = (d) => (d.resposta === 'Peço mudanças' || d.resposta === 'Recuso') && !d.comentario;
    let vezM = 0;
    const grava = async () => {
      const minha = ++vezM, d = le(); pinta();
      try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* sem navegador */ }
      est.textContent = 'Salvando…';
      const db = await pegaDb(); let ok = false;
      if (db) { try { await db.doc(DOC).set({ ...d, rodada: 21, quando: Date.now() }); ok = true; } catch (e) { ok = false; } }
      if (minha !== vezM) return;
      est.textContent = (ok ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (falta(d) ? ' Falta escrever o porquê no comentário.' : '');
    };
    rs.forEach((r) => r.addEventListener('change', grava));
    document.getElementById('m21-salvar').addEventListener('click', grava);
    (async () => {
      let d = null; const db = await pegaDb();
      if (db) { try { const snap = await db.doc(DOC).get(); if (snap && snap.exists) d = JSON.parse(JSON.stringify(snap.data())); } catch (e) { /* fica o do navegador */ } }
      if (!d) { try { d = JSON.parse(localStorage.getItem(CH) || 'null'); } catch (e) { d = null; } }
      if (!d || vezM || ob.value) return;
      rs.forEach((x) => { x.checked = x.value === String(d.resposta || ''); }); ob.value = String(d.comentario || ''); pinta();
    })();
  })();
</script>
</body>"""
assert s.count('</script>\n</body>') == 1
s = s.replace('</script>\n</body>', ROTEIRO)
troca('A mais nova: uma tela só, em blocos,', 'A mais nova: a aba como um mapa do Brasil, em que o aluno toca no estado e chega à prova. Antes dela: uma tela só, em blocos,')

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode()))
