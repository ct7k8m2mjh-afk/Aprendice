// Rodada 38: correções da moldura das páginas de artefato (Início e Simulados). Nada aqui muda a tela em repouso.
window.__r38 = (() => {
  const lista = [];
  const SO_AQUI = 'Ficou guardada só neste navegador. Clique em Salvar de novo daqui a pouco.';
  const espera8 = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('sem resposta em 8 s')), 8000))]);
  let semGravar = false; // ligado quando a página só repete a escolha para a tela de dentro (A10), sem gravar de novo

  // A1 a A5, A7, A14: uma só rotina de gravar e de repor a resposta, usada por todas as propostas
  const cria = (c) => {
    let vez = 0, sujo = false, relogio = 0, tocouTexto = false, tocouRadio = false;
    const sec = c.obs.closest('section') || c.obs.parentElement;
    const topo = (t) => { if (c.topo) c.topo.textContent = t; };
    const temAlgo = (d) => !!d && Object.keys(d).some((k) => !['quando', 'pendente', 'rodada'].includes(k) && typeof d[k] === 'string' && d[k]);
    // A3: a gravação no banco tem limite de 8 s; sem resposta, vale como falha
    const envia = async (d, q) => {
      const db = await c.pegaDb(); if (!db) return false;
      try { await espera8(Promise.resolve(db.doc(c.doc).set(c.carga(d, q)))); return true; }
      catch (e) { window.__erroSalvar = 'gravar: ' + (e && e.message || e); return false; }
    };
    const salva = async (origem) => {
      if (semGravar) return;
      clearTimeout(relogio);
      const d = c.le();
      // A2: "Peço mudanças" e "Recuso" só são gravados (e só entram no resumo) com o porquê escrito
      if (c.falta && c.falta(d)) {
        if (c.marca) c.marca();
        c.estado.textContent = 'Escreva o porquê para salvar.';
        if (origem !== 'texto') { try { c.obs.focus(); } catch (e) { /* sem foco */ } }
        return;
      }
      // A5: o comentário gravado é sempre o que está na caixa neste momento
      sujo = false; const minha = ++vez, q = Date.now(); c.resumo();
      c.gravarLocal({ ...d, quando: q, pendente: true });
      c.estado.textContent = 'Salvando…'; topo('salvando…');
      const ok = await envia(d, q);
      if (minha !== vez) return;
      if (ok) c.gravarLocal({ ...d, quando: q, pendente: false });
      topo(ok ? 'salvo' : 'salvo neste navegador'); // A7: o aviso do topo acompanha o último salvamento
      c.estado.textContent = sujo ? 'Comentário ainda não salvo.' : (ok ? 'Resposta salva no artefato.' : SO_AQUI);
    };
    // A1: o comentário é gravado ao digitar (espera de 600 ms) e ao sair da caixa
    c.obs.addEventListener('input', () => { tocouTexto = true; sujo = true; c.estado.textContent = 'Comentário ainda não salvo.'; clearTimeout(relogio); relogio = setTimeout(() => salva('texto'), 600); });
    c.obs.addEventListener('blur', () => { if (sujo) salva('texto'); });
    sec.addEventListener('change', (e) => { if (!semGravar && e.target && e.target.type === 'radio') tocouRadio = true; });

    // A4: repõe na hora o que está neste navegador; depois confere com o banco
    const repoe = async (rodada, aplica, sempre) => {
      const serve = (d) => !!d && typeof d === 'object' && !(d.rodada && d.rodada !== rodada);
      const poe = (d) => {
        // o que o usuário já mexeu nesta visita não é desfeito pela reposição
        const txt = c.obs.value, marc = tocouRadio ? [...sec.querySelectorAll('input[type=radio]')].map((r) => [r, r.checked]) : null;
        aplica(d);
        if (tocouTexto) c.obs.value = txt;
        if (marc) marc.forEach(([r, v]) => { r.checked = v; });
        c.resumo(); if (c.marca) c.marca();
        if (c.avisaDoc) document.dispatchEvent(new Event('change')); // A14: a borda de "marcado" volta junto
      };
      const soAqui = () => { c.estado.textContent = SO_AQUI; topo('salvo neste navegador'); };
      let local = c.lerLocal();
      if (local && sempre) sempre(local);
      if (!serve(local)) local = null;
      if (local) poe(local);
      const db = await c.pegaDb();
      if (vez) return;
      if (!db) { if (temAlgo(local)) soAqui(); return; }
      let remoto = null, leu = false;
      try { const snap = await espera8(Promise.resolve(db.doc(c.doc).get())); leu = true; if (snap && snap.exists) remoto = JSON.parse(JSON.stringify(snap.data())); } catch (e) { /* fica o que há neste navegador */ }
      if (vez) return;
      if (remoto && sempre) sempre(remoto);
      if (!serve(remoto)) remoto = null;
      if (!leu) { if (temAlgo(local)) soAqui(); return; }
      const localMaisNovo = local && local.pendente && (local.quando || 0) > ((remoto && remoto.quando) || 0);
      if (remoto && !localMaisNovo) { poe(remoto); c.gravarLocal({ ...remoto, pendente: false }); if (c.topo && c.topo.textContent === 'ainda não salvo') topo('salvo'); return; }
      if (!temAlgo(local)) return;
      soAqui();
      if (!local.pendente) return;
      // ficou só no navegador da outra vez: tenta gravar de novo agora que o banco respondeu
      const d = { ...local }; delete d.quando; delete d.pendente;
      if (c.falta && c.falta(d)) return;
      const minha = vez, ok = await envia(d, local.quando);
      if (minha !== vez || !ok) return;
      c.gravarLocal({ ...d, quando: local.quando, pendente: false });
      c.estado.textContent = 'Resposta salva no artefato.'; topo('salvo');
    };
    const ctl = { salva, repoe, obs: c.obs, sec };
    lista.push(ctl);
    return ctl;
  };

  // A6: o texto de "Gerar minha resposta" sai do mesmo dado do resumo do topo, mais os comentários escritos
  const gera = (resumo, antigo, mexeuAntigo) => {
    const linhas = []; let rot = '';
    resumo.childNodes.forEach((n) => {
      if (n.nodeType === 3) rot += n.textContent;
      else if (n.tagName === 'B') { linhas.push(rot.replace(/^[\s·]+|[\s:]+$/g, '') + ': ' + n.textContent.trim()); rot = ''; }
    });
    const com = lista.filter((x) => x.obs.value.trim()).map((x) => { const h = x.sec.querySelector('h2'); return 'Comentário em “' + (h ? h.textContent.trim() : 'proposta') + '”: ' + x.obs.value.trim(); });
    return linhas.join('\n') + (com.length ? '\n\n' + com.join('\n') : '') + (mexeuAntigo && antigo ? '\n\n' + antigo : '');
  };

  // A9: a margem de âncora das seções é a altura real da barra fixa (mais os 12 px que a página já usa ao levar a um ponto)
  const barra = () => {
    const b = document.querySelector('.barra'); if (!b) return;
    const mede = () => document.documentElement.style.setProperty('--r38-barra', (getComputedStyle(b).position === 'sticky' ? Math.ceil(b.getBoundingClientRect().height) : 0) + 'px');
    try { new ResizeObserver(mede).observe(b); } catch (e) { /* fica o resize */ }
    addEventListener('resize', mede); mede();
  };

  // A10: os quadros de comparação só existem perto da tela. Longe, voltam a ficar vazios, com a altura travada.
  const quadros = () => {
    // todos os quadros pesados da página; "opcoes", "noticias", "painel" e "mascote" ficam como estão (guardam escolhas só dentro deles)
    const DONO = /^(op\d+|novo|pro|ad|inicio2|estat|login|inicio)-quadro$/;
    const alvos = [...document.querySelectorAll('iframe')].filter((f) => DONO.test(f.id));
    if (!alvos.length || !('IntersectionObserver' in window)) { alvos.forEach((f) => { if (f.dataset.r38Src && !f.getAttribute('src')) f.src = f.dataset.r38Src; }); return; }
    const mexidos = new WeakSet(); // rádios que o usuário trocou nesta visita: a escolha deles é repetida para a tela que recarrega
    document.addEventListener('change', (e) => { if (e.isTrusted && e.target && e.target.type === 'radio') mexidos.add(e.target); }, true);
    const altos = new WeakMap(), longeAgora = new WeakMap();
    alvos.forEach((f) => {
      // quadro posto depois, com src direto: passa a ser cuidado daqui em diante
      // quadro que já vem com endereço (os dois que alimentam o resumo do topo, ou um posto depois): carrega ao abrir e só passa a ser esvaziado 12 s depois de pronto
      if (!f.dataset.r38Src) {
        f.dataset.r38Src = f.getAttribute('src') || ''; f.dataset.r38 = 'cheio'; f.dataset.r38Espera = '1';
        const conta = () => { if (f.dataset.r38Conta) return; f.dataset.r38Conta = '1'; setTimeout(() => { f.dataset.r38Espera = ''; if (longeAgora.get(f)) tira(f); }, 12000); };
        f.addEventListener('load', conta); try { if (f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentWindow.location.href !== 'about:blank') conta(); } catch (e) { /* ainda abrindo */ }
      } else if (f.offsetHeight) f.style.minHeight = f.offsetHeight + 'px'; // enquanto nunca carregou, guarda a altura que tem (nada na página a encolhe)
      f.addEventListener('load', () => {
        if (f.dataset.r38 !== 'cheio') return;
        if (f.dataset.r38Volta !== '1') { if (!f.dataset.r38Espera) f.style.minHeight = ''; return; }
        f.dataset.r38Volta = '';
        // a tela recarregada recebe de novo a escolha que o usuário tinha feito (sem gravar outra vez)
        const sec = f.closest('section');
        const repete = () => { if (!sec || f.dataset.r38 !== 'cheio') return; semGravar = true; try { sec.querySelectorAll('input[type=radio]:checked').forEach((r) => { if (mexidos.has(r)) r.dispatchEvent(new Event('change', { bubbles: true })); }); } finally { semGravar = false; } };
        repete(); setTimeout(repete, 2500);
        // a trava de altura sai quando a tela de dentro devolve a altura de antes (ou em 8 s)
        f.style.maxHeight = '';
        const alvo = parseFloat(f.style.minHeight) || 0, t0 = Date.now();
        const solta = () => { if (f.dataset.r38 !== 'cheio') return; if ((parseFloat(f.style.height) || 0) >= alvo - 4 || Date.now() - t0 > 8000) f.style.minHeight = ''; else setTimeout(solta, 200); };
        solta();
      });
    });
    const poe = (f) => {
      if (f.dataset.r38 === 'cheio' || !f.dataset.r38Src) return;
      f.dataset.r38Volta = f.dataset.r38 === 'vazio' ? '1' : '';
      f.dataset.r38 = 'cheio'; f.src = f.dataset.r38Src;
    };
    const tira = (f) => {
      if (f.dataset.r38 !== 'cheio' || f.dataset.r38Espera) return;
      const h = f.getBoundingClientRect().height;
      // a altura de agora fica travada: a página não se mexe quando o quadro esvazia
      if (h > 0) { f.style.minHeight = f.style.maxHeight = h + 'px'; } else { f.style.minHeight = f.style.maxHeight = ''; }
      // os desenhos 3D são soltos na hora (o navegador só aceita um número limitado deles por página)
      const solta3d = (d) => { try { d.querySelectorAll('canvas').forEach((cv) => { let gl = null; for (const t of ['webgl2', 'webgl']) { try { gl = cv.getContext(t); } catch (e) { gl = null; } if (gl) break; } const x = gl && gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }); d.querySelectorAll('iframe').forEach((g) => { try { if (g.contentDocument) solta3d(g.contentDocument); } catch (e) { /* outra origem */ } }); } catch (e) { /* sem acesso */ } };
      try { if (f.contentDocument) solta3d(f.contentDocument); } catch (e) { /* sem acesso */ }
      // cópia de tela (tirar e colocar itens): guarda o que foi tirado, para o resumo e o "Gerar minha resposta" continuarem sabendo
      try { const e = f.contentWindow.estadoEditor && f.contentWindow.estadoEditor(); if (e) f.__r38Estado = e; } catch (e) { /* não é cópia de tela */ }
      f.dataset.r38 = 'vazio'; f.src = 'about:blank';
    };
    // o polvo da proposta "Mascote" anima sem parar (era o que mais pesava depois de aberto). Longe da tela a animação é só segurada:
    // o quadro continua carregado, com o que foi escolhido nele, e volta a andar quando chega perto
    const SEGURA = /^mascote-quadro$/;
    const segura = (f, parar) => { try {
      const w = f.contentWindow; if (!w || w.location.href === 'about:blank') return;
      let g = w.__r38Raf;
      if (!g) {
        if (!parar) return;
        g = w.__r38Raf = { real: w.requestAnimationFrame.bind(w), cancela: w.cancelAnimationFrame.bind(w), fila: new Map(), mapa: new Map(), n: 0, parado: false };
        w.requestAnimationFrame = (cb) => { if (!g.parado) return g.real(cb); g.fila.set(--g.n, cb); return g.n; };
        w.cancelAnimationFrame = (id) => { if (id >= 0) return g.cancela(id); if (g.fila.delete(id)) return; const r = g.mapa.get(id); if (r != null) { g.mapa.delete(id); g.cancela(r); } };
      }
      if (g.parado === parar) return;
      g.parado = parar;
      const st = w.document.getElementById('r38-pausa');
      if (parar) { if (!st) { const e = w.document.createElement('style'); e.id = 'r38-pausa'; e.textContent = '*, *::before, *::after { animation-play-state: paused !important; }'; w.document.head.appendChild(e); } }
      else { if (st) st.remove(); g.fila.forEach((cb, id) => g.mapa.set(id, g.real(cb))); g.fila.clear(); }
    } catch (e) { /* quadro sem acesso: fica como está */ } };
    const perto = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; if (SEGURA.test(e.target.id)) segura(e.target, false); else poe(e.target); }), { rootMargin: '150% 0px' });
    const longe = new IntersectionObserver((es) => es.forEach((e) => { if (SEGURA.test(e.target.id)) { if (!e.isIntersecting) segura(e.target, true); return; } longeAgora.set(e.target, !e.isIntersecting); if (!e.isIntersecting) tira(e.target); }), { rootMargin: '300% 0px' });
    alvos.concat([...document.querySelectorAll('iframe')].filter((f) => SEGURA.test(f.id))).forEach((f) => { perto.observe(f); longe.observe(f); });
    // navegador sem ancoragem de rolagem: quando um quadro acima da janela muda de altura, a página é mantida no lugar
    const ancora = !(window.CSS && CSS.supports && CSS.supports('overflow-anchor', 'auto')) || window.__r38SemAncora;
    if (ancora) {
      try {
        const ro = new ResizeObserver((es) => es.forEach((e) => {
          const f = e.target, novo = f.getBoundingClientRect(), antes = altos.get(f);
          altos.set(f, novo.height);
          if (antes == null || !novo.height || !antes) return;
          if (novo.top + antes <= 0) scrollBy(0, novo.height - antes);
        }));
        alvos.forEach((f) => ro.observe(f));
      } catch (e) { /* sem o observador, fica como o navegador faz */ }
    }
    window.__r38.estadoQuadros = () => alvos.map((f) => f.id + ':' + (f.dataset.r38 || 'novo'));
  };

  const liga = () => { barra(); quadros(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
  return { cria, gera, lista };
})();
