"""Rodada 22: põe a proposta "Mapa mais claro e colorido" no topo do index.html do artefato "Alterações simulado aron",
sem tirar nada do que já estava. Uso: python3 cor_indice.py <index.html no ar> <index.html novo>"""
import sys

origem, destino = sys.argv[1], sys.argv[2]
s = open(origem, encoding='utf-8').read()


def troca(de, para):
    global s
    assert s.count(de) == 1, f'achei {s.count(de)}: {de[:80]!r}'
    s = s.replace(de, para)


assert 'cor-r22' not in s, 'a proposta já está na página'

# as regras da seção do mapa valem também para a seção nova
ini, fim = s.index('  /* proposta no mapa (23/12/2026) */'), s.index('</style>')
regras = s[ini:fim]
assert regras.count('#mapa-r21') >= 10
s = s[:fim] + regras.replace('/* proposta no mapa (23/12/2026) */', '/* mapa claro e colorido (23/12/2026) */').replace('#mapa-r21', '#cor-r22') + s[fim:]

troca('<div class="barra"><div>No mapa: <b id="r-m21">sem resposta</b>', '<div class="barra"><div>Mapa colorido: <b id="r-c22">sem resposta</b> · No mapa: <b id="r-m21">sem resposta</b>')
# a prévia do mapa escuro deixa de ser a primeira: só carrega quando chegar perto da tela
troca('<iframe id="m21-quadro" src="simulados-mapa.html?inteira=1" title="Aba Simulados no mapa" scrolling="no"></iframe>',
      '<iframe id="m21-quadro" src="simulados-mapa.html?inteira=1" title="Aba Simulados no mapa" scrolling="no" loading="lazy"></iframe>')

SECAO = """  <section id="cor-r22">
    <h2>Mapa mais claro e colorido</h2>
    <p class="sub">A tela saiu do preto: palco claro, cada região do país num tom de uma cor do site e botões novos. O antes é o mapa escuro da rodada anterior.</p>
    <div class="ferr">
      <div class="seg" role="group" aria-label="O que ver" id="c22-vista"><button type="button" data-v="depois" aria-pressed="true">Depois</button><button type="button" data-v="antes" aria-pressed="false">Antes</button><button type="button" data-v="lado" aria-pressed="false">Lado a lado</button></div>
      <div class="seg" role="group" aria-label="Largura da tela" id="c22-larg"><button type="button" data-w="1440" aria-pressed="true">1440</button><button type="button" data-w="1280" aria-pressed="false">1280</button></div>
      <div class="seg" role="group" aria-label="Aluno da prévia" id="c22-aluno"><button type="button" data-a="ativo" aria-pressed="true">Já fez simulados</button><button type="button" data-a="novo" aria-pressed="false">Aluno novo</button></div>
    </div>
    <div class="lado so-um" id="c22-lado">
      <div id="c22-antes" hidden><h3><b>Antes</b> · mapa escuro (dá para usar)</h3><div class="tela" id="c22-antes-caixa"><iframe id="c22-quadro-a" src="simulados-mapa.html?inteira=1" title="Aba Simulados no mapa, versão escura" scrolling="no" loading="lazy"></iframe></div></div>
      <div id="c22-depois"><h3><b>Depois</b> · claro e colorido (dá para usar)</h3><div class="tela" id="c22-depois-caixa"><iframe id="c22-quadro" src="simulados-mapa-cor.html?inteira=1" title="Aba Simulados no mapa, versão clara e colorida" scrolling="no"></iframe></div></div>
    </div>
    <div class="textos">
      <div class="op"><div class="op-txt"><span class="frase">Aprovo</span><label class="marcar"><input type="radio" name="c22" value="Aprovo"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Peço mudanças</span><p>Escreva embaixo o que mudar.</p><label class="marcar"><input type="radio" name="c22" value="Peço mudanças"> Escolher</label></div></div>
      <div class="op"><div class="op-txt"><span class="frase">Recuso</span><p>Escreva embaixo o porquê.</p><label class="marcar"><input type="radio" name="c22" value="Recuso"> Escolher</label></div></div>
    </div>
    <div class="comentario">
      <textarea id="c22-obs" placeholder="Comentário sobre esta proposta (obrigatório em Peço mudanças e Recuso)" aria-label="Comentário sobre o mapa claro e colorido"></textarea>
      <button type="button" id="c22-salvar">Salvar minha resposta</button>
      <p class="aviso" id="c22-estado" role="status"></p>
    </div>
  </section>

"""
troca('  <section id="mapa-r21">\n', SECAO + '  <section id="mapa-r21">\n')

ROTEIRO = """
  // proposta "Mapa mais claro e colorido" (23/12/2026): as duas telas são prévias de verdade, reduzidas para a coluna; a resposta fica em respostas/simulados-mapa-cor-22
  (() => {
    const lado = document.getElementById('c22-lado'), antes = document.getElementById('c22-antes'), depois = document.getElementById('c22-depois');
    const pares = [[document.getElementById('c22-antes-caixa'), document.getElementById('c22-quadro-a')], [document.getElementById('c22-depois-caixa'), document.getElementById('c22-quadro')]];
    const altos = new Map(); let larg = 1440, vista = 'depois', aluno = 'ativo';
    // cada quadro tem a altura do conteúdo: a tela inteira aparece, sem rolagem por dentro
    const mede = () => pares.forEach(([caixa, quadro]) => {
      caixa.style.maxWidth = larg + 'px';
      const w = caixa.clientWidth; if (!w) return;
      let alto = altos.get(quadro) || 1100;
      try { alto = Math.max(400, Math.ceil(quadro.contentDocument.body.getBoundingClientRect().height)) || alto; } catch (e) { /* fica a última altura */ }
      altos.set(quadro, alto);
      quadro.style.width = larg + 'px'; quadro.style.height = alto + 'px'; quadro.style.transform = 'scale(' + (w / larg) + ')';
      caixa.style.height = Math.round(alto * w / larg) + 'px';
    });
    pares.forEach(([, quadro]) => quadro.addEventListener('load', () => { mede();
      // o antes só carrega quando aparece: entra já no mesmo aluno escolhido
      if (aluno !== 'ativo') { try { quadro.contentWindow.__mapa21.aluno(aluno); } catch (e) { /* fica o aluno padrão */ } } try { new ResizeObserver(mede).observe(quadro.contentDocument.body); } catch (e) { /* mede de novo no próximo toque */ } }));
    const marca = (id, attr, v) => document.querySelectorAll('#' + id + ' button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset[attr] === v)));
    document.querySelectorAll('#c22-vista button').forEach((b) => b.addEventListener('click', () => {
      vista = b.dataset.v; marca('c22-vista', 'v', vista);
      antes.hidden = vista === 'depois'; depois.hidden = vista === 'antes'; lado.classList.toggle('so-um', vista !== 'lado'); mede(); setTimeout(mede, 300);
    }));
    document.querySelectorAll('#c22-larg button').forEach((b) => b.addEventListener('click', () => { larg = +b.dataset.w; marca('c22-larg', 'w', b.dataset.w); mede(); }));
    document.querySelectorAll('#c22-aluno button').forEach((b) => b.addEventListener('click', () => {
      aluno = b.dataset.a; marca('c22-aluno', 'a', aluno);
      pares.forEach(([, quadro]) => { try { quadro.contentWindow.__mapa21.aluno(aluno); } catch (e) { /* o quadro ainda não carregou: recebe o aluno ao carregar */ } });
    }));
    addEventListener('resize', mede); mede(); setTimeout(mede, 400);

    const CH = 'aprendice-aaron-simulados-mapa-cor-22', DOC = 'respostas/simulados-mapa-cor-22';
    const rs = [...document.querySelectorAll('input[name=c22]')], ob = document.getElementById('c22-obs'), est = document.getElementById('c22-estado');
    const le = () => ({ resposta: (rs.find((x) => x.checked) || {}).value || '', comentario: ob.value.trim().slice(0, 4000) });
    const pinta = () => { const d = le(); document.getElementById('r-c22').textContent = d.resposta ? d.resposta.toLowerCase() : 'sem resposta'; rs.forEach((x) => x.closest('.op').classList.toggle('marcada', x.checked)); };
    const falta = (d) => (d.resposta === 'Peço mudanças' || d.resposta === 'Recuso') && !d.comentario;
    let vezC = 0;
    const grava = async () => {
      const minha = ++vezC, d = le(); pinta();
      try { localStorage.setItem(CH, JSON.stringify(d)); } catch (e) { /* sem navegador */ }
      est.textContent = 'Salvando…';
      const db = await pegaDb(); let ok = false;
      if (db) { try { await db.doc(DOC).set({ ...d, rodada: 22, quando: Date.now() }); ok = true; } catch (e) { ok = false; } }
      if (minha !== vezC) return;
      est.textContent = (ok ? 'Resposta salva no artefato.' : 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.') + (falta(d) ? ' Falta escrever o porquê no comentário.' : '');
    };
    rs.forEach((r) => r.addEventListener('change', grava));
    document.getElementById('c22-salvar').addEventListener('click', grava);
    (async () => {
      let d = null; const db = await pegaDb();
      if (db) { try { const snap = await db.doc(DOC).get(); if (snap && snap.exists) d = JSON.parse(JSON.stringify(snap.data())); } catch (e) { /* fica o do navegador */ } }
      if (!d) { try { d = JSON.parse(localStorage.getItem(CH) || 'null'); } catch (e) { d = null; } }
      if (!d || vezC || ob.value) return;
      rs.forEach((x) => { x.checked = x.value === String(d.resposta || ''); }); ob.value = String(d.comentario || ''); pinta();
    })();
  })();
</script>
</body>"""
assert s.count('</script>\n</body>') == 1
s = s.replace('</script>\n</body>', ROTEIRO)
troca('A mais nova: a aba como um mapa do Brasil,', 'A mais nova: o mapa do Brasil numa versão clara e colorida. Antes dela: a aba como um mapa do Brasil,')

open(destino, 'w', encoding='utf-8').write(s)
print('salvo', destino, len(s.encode()))
