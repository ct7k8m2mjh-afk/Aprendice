/* ===================== rodada 38 (29/12/2026): correções de função da aba Início, sem mudar o visual =====================
   Cada correção leva o número da lista (C1, C2…). O que mexe dentro dos programas antigos está em r38.py (trocas exatas). */
(() => {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const raiz = document.documentElement;
  if (!raiz.classList.contains('r38')) return;
  const agora = () => performance.now();
  // visível de verdade: na página, com caixa, fora de bloco travado ([inert]) e sem visibility: hidden
  const visivel = (x) => !!x && x.isConnected && x.getClientRects().length > 0 && !x.closest('[inert]') && getComputedStyle(x).visibility !== 'hidden';
  const sumiu = (x) => !x.isConnected || !x.getClientRects().length;
  const D = () => window.__d28 || {};

  /* ---------- os cliques passam primeiro por aqui (janela, fase de captura) ---------- */
  let ult = null;                      // C3: o último clique de dedo ou mouse aceito { t, x, y, el }
  let mem = null;                      // C5a: de onde o aluno saiu do Início { t, el, sel }
  let deFora = -1e9;                    // C13: hora do último clique no menu lateral, na barra do alto, na busca ou no perfil
  const BOTAO = 'a, button, [role="button"], [role="link"], [role="tab"], [role="option"], [data-vai], .pf.res';
  // C3: o mesmo botão desenhado de novo no mesmo lugar (mesma classe e mesmo nome, fora os números, como "Passar para a
  // questão 9" → "10") aceita toques seguidos. O "x" de tirar do plano nunca conta como o mesmo: cada um tira outra tarefa.
  const nomeDe = (x) => (x.getAttribute('aria-label') || x.textContent || '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim();
  const mesmoBotao = (a, b) => a.tagName === b.tagName && a.className === b.className && !b.classList.contains('bp-tira9') && nomeDe(a) === nomeDe(b);
  addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    const alvo = t.closest(BOTAO), h = agora();
    if (e.isTrusted) {
      // C4b: logo depois de o plano trocar de tarefa sozinho, o toque que já vinha a caminho não vale (ele cairia na tarefa errada)
      const fila = t.closest('.bp-fila');
      if (fila && t.closest('.pz-tecla, .pz-feito, .bp-aba, .bp-tira9') && Date.now() - (+fila.dataset.auto38 || 0) < 700) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      // C3: toque duplo. O 1º toque trocou o que está debaixo do dedo (o botão tocado sumiu); o 2º, no mesmo lugar e em menos
      // de 350 ms, não aperta o botão que acabou de aparecer ali. O 1º toque nunca é barrado.
      // Só vale para dedo e mouse: o clique que o teclado gera (Enter no campo da data aciona o Salvar) passa sempre.
      if (e.detail > 0) {
        if (ult && ult.el && alvo && alvo !== ult.el && h - ult.t < 350 && sumiu(ult.el) && !mesmoBotao(ult.el, alvo)
          && Math.hypot(e.clientX - ult.x, e.clientY - ult.y) <= 40) { e.preventDefault(); e.stopImmediatePropagation(); return; }
        ult = { t: h, x: e.clientX, y: e.clientY, el: alvo };
      } else ult = null;
    }
    if (t.closest('.lado, .topo, .b14, .pp14')) deFora = h;
    // C5a: guarda o botão que levou para fora do Início (o clique repassado pelo programa, como o do Continuar, não troca a origem)
    const x = t.closest('a, button, [data-vai], .pf.res');
    if (x && !x.closest('.conteudo.d14')) {
      const repassado = !e.isTrusted && mem && h - mem.t < 60;
      if (!repassado) mem = { t: h, el: x.closest('.b14') ? $('.busca-btn') : x.closest('.pp14') ? $('.perfil-chip') : x, sel: x.closest('.nv-cont') ? '.c33-vai' : '' };
    }
  }, true);

  /* ---------- C5a: ao voltar ao Início, o foco volta para o botão de onde o aluno saiu; nunca fica solto na página ---------- */
  const principal = () => ['.bp-p[aria-current="true"] .pz-tecla:not(:disabled)', '.bp-p[aria-current="true"] .pz-feito', '.c33-vai', '.bv17-bt', '.item-nav.ativo'].map((s) => $(s)).find(visivel) || null;
  const origem = () => { if (!mem) return null; if (mem.sel) { const y = $(mem.sel); if (visivel(y)) return y; } return visivel(mem.el) ? mem.el : null; };
  const foco28 = window.foco28;
  window.foco28 = () => {
    let x = foco28 ? foco28() : null;
    if (!visivel(x)) x = origem() || principal();
    // o cartão do Continuar é redesenhado logo depois da volta: se o foco se perdeu nisso, ele é posto de novo
    setTimeout(() => { const a = document.activeElement; if (window.__rota14 && window.__rota14()) return; if (!a || a === document.body || !visivel(a)) { const y = origem() || principal(); if (y) y.focus({ preventScroll: true }); } }, 60);
    return x;
  };

  /* ---------- C5b, C5e, C9: Esc, Tab e Espaço nos painéis e formulários ---------- */
  const chip = $('.perfil-chip'), mais = $('.in2-aba.mais');
  const fecha = (qual) => { const f = window.__fecha38; if (f && f[qual]) f[qual](); };
  // C5e: "Meu perfil" abre um painel: para o leitor de tela é um botão, e a barra de espaço abre (sem rolar a página)
  if (chip) { chip.setAttribute('role', 'button'); chip.setAttribute('aria-haspopup', 'dialog'); if (!chip.hasAttribute('aria-expanded')) chip.setAttribute('aria-expanded', 'false'); }
  addEventListener('keydown', (e) => {
    const t = e.target && e.target.closest ? e.target : null; if (!t) return;
    if (chip && t === chip && (e.key === ' ' || e.key === 'Spacebar') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); if (!e.repeat) chip.click(); return; }
    const pp = $('.pp14'), pr = $('.pr14'), busca = $('.b14'), buscaAberta = !!busca && !busca.hidden;
    if (e.key === 'Escape' && !buscaAberta) {
      // C5b: Esc no painel do perfil e na lista do "+": o foco volta para o botão que abriu
      if (pp || pr) { const volta = pp ? chip : mais; setTimeout(() => { const a = document.activeElement; if (!$('.pp14') && !$('.pr14') && volta && (!a || a === document.body || !a.isConnected)) volta.focus({ preventScroll: true }); }, 0); return; }
      // C9: Esc fecha o campo da data e as opções de "Mudar" a meta (o mesmo que o Cancelar deles, que devolve o foco)
      const fd = t.closest('#pz-data-form'); if (fd && !fd.hidden) { const c = $('#pz-data-cancela'); if (c) { e.preventDefault(); c.click(); } return; }
      const mt = t.closest('.m15'); if (mt) { const c = $('.mt17-cancela', mt); if (c) { e.preventDefault(); c.click(); } }
      return;
    }
    // C5b: Tab para fora do painel ou da lista fecha e segue a partir do botão que abriu
    if (e.key === 'Tab' && (pp || pr)) {
      const a = document.activeElement, cx = pp && pp.contains(a) ? pp : pr && pr.contains(a) ? pr : null; if (!cx) return;
      const fs = $$('button, a[href], input', cx).filter((b) => !b.disabled), i = fs.indexOf(a);
      if (e.shiftKey ? i <= 0 : i === fs.length - 1) { const volta = cx === pp ? chip : mais; fecha(cx === pp ? 'perfil' : 'provas'); if (volta) volta.focus({ preventScroll: true }); if (e.shiftKey) e.preventDefault(); }
    }
  }, true);
  // C5b: o painel e a lista também fecham quando o foco vai para outro lugar da página
  document.addEventListener('focusin', (e) => {
    const pp = $('.pp14'), pr = $('.pr14');
    if (pp && !pp.contains(e.target) && e.target !== chip) fecha('perfil');
    if (pr && !pr.contains(e.target) && e.target !== mais) fecha('provas');
  });

  /* ---------- C5d: as abas das provas pelo teclado (setas, Home e End) e o painel com o nome da aba escolhida ---------- */
  const abasL = $('.in2-abas-l'), painel = $('#in2-ingresso');
  if (abasL && painel) {
    const abas = () => $$('.in2-aba[role="tab"]', abasL);
    let n = 0;
    const rotula = () => {
      const l = abas(); l.forEach((b) => { if (!b.id) b.id = 'in2-aba-r38-' + (++n); });
      const on = l.find((b) => b.getAttribute('aria-selected') === 'true');
      if (on && painel.getAttribute('aria-labelledby') !== on.id) painel.setAttribute('aria-labelledby', on.id);
    };
    rotula(); new MutationObserver(rotula).observe(abasL, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
    abasL.addEventListener('keydown', (e) => {
      const b = e.target.closest && e.target.closest('.in2-aba[role="tab"]');
      if (!b || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const l = abas(), i = l.indexOf(b); if (i < 0) return;
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length;
      e.preventDefault(); if (j === i) return;
      l[j].click(); l[j].focus({ preventScroll: true }); rotula();
    });
  }

  /* ---------- C6: a data informada vale só para a prova em que foi informada ---------- */
  const canhoto = $('.pz-canhoto'), h1 = $('#in2-ingresso h1');
  if (canhoto && h1) {
    const dv = $('#pz-data-v'), ds = $('#pz-data-s'), dbt = $('#pz-data-bt'), form = $('#pz-data-form'), campo = $('#pz-data-campo'), selo = $('#pz-data-selo');
    if (dv && ds && dbt && form && campo && selo) {
      const PADRAO = { tem: false, v: dv.textContent, num: false, s: '', bt: dbt.textContent, campo: '' };
      const datas = {}; let prova = h1.textContent;
      const le = () => ({ tem: canhoto.classList.contains('com-data'), v: dv.textContent, num: dv.classList.contains('num'), s: ds.textContent, bt: dbt.textContent, campo: campo.value });
      const poe = (d) => {
        // se o campo da data estava aberto, ele fecha: a data que estava sendo digitada era da outra prova
        form.hidden = true; dbt.hidden = false; dv.hidden = false; canhoto.classList.remove('editando');
        canhoto.classList.toggle('com-data', d.tem); dv.textContent = d.v; dv.classList.toggle('num', d.num);
        ds.textContent = d.s; ds.hidden = !d.tem; selo.hidden = !d.tem; dbt.textContent = d.bt; campo.value = d.campo;
        const er = $('.erro28', canhoto); if (er && !er.hidden) { er.hidden = true; er.textContent = ''; campo.removeAttribute('aria-invalid'); }
        try { if (parent !== window && parent.ajustaQuadros) parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ }
      };
      new MutationObserver(() => {
        const nova = h1.textContent; if (nova === prova) return;
        datas[prova] = le(); prova = nova; poe(datas[nova] || PADRAO);
      }).observe(h1, { childList: true, characterData: true, subtree: true });
      window.__datas38 = () => ({ prova, datas: { ...datas, [prova]: le() } });
    }
  }

  /* ---------- C7: a busca do topo acha o que o botão promete (outras provas e as abas do site) ---------- */
  const sem = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // devolve linhas [peso, rota, nome, texto pequeno]; as rotas são as que os botões da tela já usam
  window.extras38 = (ts, provaAtual) => {
    const ach = [], bate = (txt) => ts.every((t) => sem(txt).includes(t));
    const provas = (window.__r28 && window.__r28.provas) || {};
    Object.keys(provas).forEach((p) => {
      if (p === provaAtual) return;   // os anos da prova da tela já entram na lista
      const anos = window.anos28 ? window.anos28(p) : [];
      if (!anos.length) { if (bate(p + ' prova')) ach.push([1.2, 'de/' + p + '/provas/' + p, p, 'prova']); return; }
      anos.forEach((a) => { if (bate(p + ' ' + a + ' prova simulado')) ach.push([1.2, 'de/' + p + '/sim/' + a, p + ' ' + a, 'prova']); });
    });
    const ABAS = [['flashcards', 'Flashcards', 'aba', 'flashcards flashcard'], ['revisao', 'Revisão', 'aba', 'revisao'], ['q/rev', 'Revisão do dia', '14 questões', 'revisao do dia'],
      ['simulados', 'Simulados', 'aba', 'simulados simulado'], ['config', 'Configurações', 'tela', 'configuracoes configuracao']];
    if ($('.pv-todos')) ABAS.push(['estatisticas', 'Minhas estatísticas', 'tela', 'minhas estatisticas estatistica']);
    ABAS.forEach(([rota, nome, sub, chaves]) => { if (bate(chaves)) ach.push([.5, rota, nome, sub]); });
    return ach;
  };
  // "de/<prova>/<rota>": a mesma tela de destino, para uma prova que não é a da tela (sem criar aba nem trocar a prova do aluno)
  {
    const tela = window.tela28;
    if (tela) window.tela28 = (r) => {
      r = String(r || ''); const m = r.match(/^de\/([^/]+)\/(.+)$/); let t;
      if (!m) t = tela(r);
      else {
        const d = D(), p = m[1], antes = Object.getOwnPropertyDescriptor(d, 'prova');
        if (!antes || !antes.configurable) return null;
        try { Object.defineProperty(d, 'prova', { configurable: true, get: () => p }); t = tela(m[2]); } finally { Object.defineProperty(d, 'prova', antes); }
      }
      // C13: quem saiu das estatísticas pelo menu lateral, pela barra do alto, pela busca ou pelo perfil volta para o Início
      if (t && typeof t.html === 'string' && agora() - deFora < 1000) t.html = t.html.replace('data-vai="estatisticas">Voltar às estatísticas<', 'data-vai="">Voltar ao Início<');
      return t;
    };
  }

  /* ---------- C16c: no toque, o :hover fica preso no último botão tocado. Só em aparelho sem mouse, cada regra :hover que
     está fora de @media (hover: hover) passa para dentro de um. Com mouse este trecho não faz nada. ---------- */
  const mqToque = matchMedia('(hover: none)');
  // separa a lista de seletores nas vírgulas de fora dos parênteses
  const partes = (s) => { const l = []; let n = 0, i0 = 0, asp = ''; for (let i = 0; i < s.length; i++) { const c = s[i]; if (asp) { if (c === '\\') i++; else if (c === asp) asp = ''; } else if (c === '"' || c === "'") asp = c; else if (c === '(' || c === '[') n++; else if (c === ')' || c === ']') n--; else if (c === ',' && n === 0) { l.push(s.slice(i0, i)); i0 = i + 1; } } l.push(s.slice(i0)); return l.map((x) => x.trim()).filter(Boolean); };
  // 'sim': tem :hover valendo; 'nao': não tem (ou só dentro de :not()); 'misto': o :hover está dentro de :is()/:where()/:has() com outras opções (fica como está)
  const temHover = (sel) => {
    const pilha = []; let r = 'nao';
    for (let i = 0; i < sel.length; i++) {
      const c = sel[i];
      if (c === '(') { const m = sel.slice(0, i).match(/:([a-z-]+)$/i); pilha.push({ f: m ? m[1].toLowerCase() : '', virg: false, hover: false }); }
      else if (c === ')') { const p = pilha.pop(); if (p && p.hover && p.f !== 'not') { if (p.virg) return 'misto'; if (pilha.length) pilha[pilha.length - 1].hover = true; else r = 'sim'; } }
      else if (c === ',' && pilha.length) pilha[pilha.length - 1].virg = true;
      else if (c === ':' && /^:hover(?![\w-])/i.test(sel.slice(i, i + 7))) { if (pilha.length) pilha[pilha.length - 1].hover = true; else r = 'sim'; }
    }
    return r;
  };
  let feito = false;
  const soltaHover = () => {
    if (feito || !mqToque.matches) return; feito = true;
    let n = 0;
    const anda = (dono) => {
      let regras; try { regras = dono.cssRules; } catch (e) { return; }
      if (!regras) return;
      for (let i = regras.length - 1; i >= 0; i--) {
        const r = regras[i];
        if (r.type === 4 || r.type === 12 || (r.cssRules && r.type !== 1)) {   // @media, @supports e outros grupos
          if (r.type === 4 && /hover\s*:\s*hover/i.test(r.conditionText || (r.media && r.media.mediaText) || '')) continue;
          anda(r); continue;
        }
        if (r.type !== 1 || !/:hover/i.test(r.selectorText)) continue;
        const ps = partes(r.selectorText), com = ps.filter((p) => temHover(p) === 'sim'), semH = ps.filter((p) => temHover(p) !== 'sim');
        if (!com.length) continue;
        const txt = r.cssText, corpo = txt.slice(txt.indexOf('{'));
        try {
          dono.insertRule('@media (hover: hover) { ' + com.join(', ') + ' ' + corpo + ' }', i + 1);
          if (semH.length) r.selectorText = semH.join(', '); else dono.deleteRule(i);
          n++;
        } catch (e) { /* regra que o navegador não aceita de volta: fica como estava */ }
      }
    };
    [...document.styleSheets].forEach(anda);
    raiz.dataset.hover38 = String(n);
  };
  soltaHover();
  if (mqToque.addEventListener) mqToque.addEventListener('change', soltaHover);

  /* ---------- C18: o menu lateral só segura a rolagem quando tem o que rolar ---------- */
  const rolo = $('.lado-rolo');
  if (rolo) {
    const v = () => rolo.classList.toggle('sem-rolo38', rolo.scrollHeight <= rolo.clientHeight + 1);
    v(); addEventListener('resize', v);
    if (window.ResizeObserver) new ResizeObserver(v).observe(rolo);
    new MutationObserver(v).observe(rolo, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  }
  window.__r38 = { memoria: () => mem, partes, temHover };
})();
