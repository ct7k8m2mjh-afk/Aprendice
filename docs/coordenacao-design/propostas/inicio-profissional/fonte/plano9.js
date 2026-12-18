  /* ================= RODADA 9 (18/12/2026, pedido do Aaron: simples, rápido, pouco texto) =================
     O plano se monta em dois toques: a matéria, depois o tema. Sem vagas, sem modos, sem frases de explicação.
     Dois jeitos para o Aaron escolher:
       a) na própria tela inicial: os cartões do plano e um cartão "+"; a escolha acontece dentro do bloco;
       b) em outra tela: o botão "Montar meu plano" leva a uma tela só para escolher, com as 4 vagas do plano em cima e "Pronto";
          o que se escolhe já vale (não há rascunho): "‹ Início" e "Pronto" voltam do mesmo jeito.
     A busca acha qualquer tema ou conteúdo do site. Nada vem marcado. Só o plano de hoje. */
  const CAT8 = __CAT__;
  const OBJ8 = __OBJ__; // nome: [largura, altura]
  const OBJ_MAT8 = { mat: 'abaco', por: 'livros', qui: 'tubos', bio: 'microscopio', fis: 'pendulo', his: 'ampulheta', geo: 'globo', ing: 'balao', fs: 'justica' };
  const OBJ_TEMA8 = { M08: 'compasso', M09: 'compasso', M10: 'compasso', M12: 'compasso', M11: 'piramide', Q01: 'molecula', Q02: 'molecula', Q11: 'molecula', Q05: 'frasco', Q08: 'frasco', Q10: 'frasco',
    B01: 'celula', B02: 'celula', B03: 'celula', B04: 'celula', F11: 'tomada', F12: 'ima', F06: 'telescopio', F09: 'lampada' };
  const IC8 = {
    mais: '<svg class="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.4v9.2M3.4 8h9.2"/></svg>',
    x: '<svg class="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>',
    lupa: '<svg class="i8" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.6"/><path d="M13.2 13.2l3.6 3.6"/></svg>',
    volta: '<svg class="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>',
  };
  const sem8 = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc8 = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // cada coisa que dá para pôr no plano: um tema inteiro (pelos toques) ou um conteúdo (pela busca)
  const IT8 = {};
  CAT8.forEach((m) => m.temas.forEach((t) => {
    const obj = OBJ_TEMA8[t.id] || (m.id === 'fs' && t.id[0] === 'S' ? 'bonecos' : OBJ_MAT8[m.id]);
    const mat = m.id === 'fs' ? (t.id[0] === 'S' ? 'Sociologia' : 'Filosofia') : m.nome;
    const base = { cls: 'm-' + m.id, matId: m.id, mat, materia: m.nome, tema: t.nome, temaId: t.id, obj, nq: 10, min: 15, acao: 'Começar' };
    IT8[m.id + '|' + t.id] = { ...base, k: m.id + '|' + t.id, titulo: t.nome, inteiro: true, busca: sem8(t.nome + ' ' + m.nome) };
    t.cs.forEach(([id, nome]) => { IT8[m.id + '|' + id] = { ...base, k: m.id + '|' + id, titulo: nome, busca: sem8(nome + ' ' + t.nome + ' ' + m.nome) }; });
  }));
  const REV9 = { k: 'rev', casa: true, cls: 'pz-da-casa', mat: 'Revisão', titulo: 'Revisão do dia', obj: 'fichas', nq: 14, min: 23, acao: 'Revisar' };
  const it9 = (k) => (k === 'rev' ? REV9 : IT8[k]);
  const MAX9 = 4, DUR9 = 10000;
  const PL9 = { ids: [], feitas: [] };
  let jeito9 = (location.search.match(/[?&]jeito=([ab])/) || [])[1] || 'a';
  // o objeto 3D, com a sombra dele por baixo e o sinal de certo (aparece quando a tarefa é feita)
  const obj8 = (nome) => { const o = OBJ8[nome]; return `<span class="bp-obj" style="--obj:url(pro/${nome}.webp)"><img class="bp-so" src="pro/s-${nome}.webp" alt="" draggable="false"><span class="bp-ob"><img src="pro/${nome}.webp" alt="" width="${o[0]}" height="${o[1]}" draggable="false"></span><i class="bp-certo" aria-hidden="true">${IC.ok}</i></span>`; };
  // põe ou tira do plano; tema e conteúdo do mesmo tema não ficam juntos (vale o último toque)
  const alterna9 = (l, k) => {
    const i = l.indexOf(k); if (i >= 0) { l.splice(i, 1); return 'saiu'; }
    if (l.length >= MAX9) return 'cheio';
    const it = IT8[k];
    if (it) for (let j = l.length - 1; j >= 0; j--) { const o = IT8[l[j]]; if (o && o.matId === it.matId && o.temaId === it.temaId) l.splice(j, 1); }
    l.push(k); return 'entrou';
  };

  /* ---------- o seletor: uma pergunta por vez (a matéria, depois o tema) e um campo de busca ---------- */
  const SELETOR9 = (host, o) => {
    const e = { mat: '', q: '' }, H = o.h || 'h3';
    host.innerHTML = `<div class="s9-cab">
        <div class="s9-tit"></div>
        <div class="s9-busca">${IC8.lupa}<label class="so-leitor" for="${o.id}-q">Buscar o que estudar</label><input type="search" id="${o.id}-q" placeholder="Buscar assunto" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" class="s9-limpa" aria-label="Limpar a busca" hidden>${IC8.x}</button></div>
      </div>
      <div class="s9-corpo"></div>
      <div class="s9-aviso" role="status"></div>`;
    const tit = $('.s9-tit', host), corpo = $('.s9-corpo', host), campo = $('input', host), limpaQ = $('.s9-limpa', host), aviso = $('.s9-aviso', host);
    let avisoAte = 0;
    const avisa = (txt) => { avisoAte = Date.now() + 2400; aviso.textContent = txt; setTimeout(() => { if (Date.now() >= avisoAte) aviso.textContent = ''; }, 2500); };
    const botao = (k, texto, sub) => {
      const ids = o.ids(), on = ids.includes(k), trava = !on && ids.length >= MAX9, it = it9(k);
      return `<button type="button" class="s9-t ${it.cls}" data-k="${k}" aria-pressed="${on}"${trava ? ' aria-disabled="true"' : ''}><span><b>${esc8(texto)}</b>${sub ? `<small>${esc8(sub)}</small>` : ''}</span><i class="s9-ok" aria-hidden="true">${IC.ok}</i></button>`;
    };
    const desenha = (foco) => {
      const ids = o.ids(), cheio = ids.length >= MAX9, m = CAT8.find((x) => x.id === e.mat);
      const ts = sem8(e.q.trim()).split(/\s+/).filter(Boolean), buscando = ts.join('').length >= 2;
      limpaQ.hidden = !e.q;
      tit.innerHTML = m && !buscando
        ? `<button type="button" class="s9-volta" data-volta>${IC8.volta}Matérias</button><${H} class="pz-mat m-${m.id}" id="${o.id}-t">${m.nome}</${H}>`
        : `${o.fecha ? `<button type="button" class="s9-volta" data-fecha>${IC8.volta}Plano</button>` : ''}<${H} id="${o.id}-t">${buscando ? 'Busca' : 'O que você vai estudar?'}</${H}>`;
      if (buscando) {
        const ach = [];
        Object.values(IT8).forEach((it) => { if (ts.every((t) => it.busca.includes(t))) { const ti = sem8(it.titulo); ach.push([(ti.startsWith(ts[0]) ? 0 : ti.includes(ts[0]) ? 1 : 2) + (it.inteiro ? 0 : .5), it]); } });
        ach.sort((a, b) => a[0] - b[0]);
        corpo.innerHTML = ach.length
          ? `<div class="s9-temas s9-res" role="group" aria-label="Resultados da busca">${ach.slice(0, 12).map(([, it]) => botao(it.k, it.titulo, it.inteiro ? it.materia : it.materia + ', ' + it.tema)).join('')}</div>`
          : '<p class="s9-nada">Nada encontrado.</p>';
      } else if (m) {
        corpo.innerHTML = `<div class="s9-temas m-${m.id}" role="group" aria-labelledby="${o.id}-t">${m.temas.map((t) => botao(m.id + '|' + t.id, t.nome)).join('')}</div>`;
      } else {
        const rev = ids.includes('rev');
        corpo.innerHTML = `<div class="s9-mats" role="group" aria-labelledby="${o.id}-t">
          <button type="button" class="s9-m pz-da-casa" data-k="rev" aria-pressed="${rev}"${!rev && cheio ? ' aria-disabled="true"' : ''}>${obj8('fichas')}<b>Revisão</b></button>
          ${CAT8.map((x) => `<button type="button" class="s9-m m-${x.id}" data-mat="${x.id}"${cheio ? ' aria-disabled="true"' : ''}>${obj8(OBJ_MAT8[x.id])}<b>${x.nome}</b></button>`).join('')}</div>`;
      }
      if (foco) { const a = $(foco, host); if (a) a.focus({ preventScroll: true }); }
      if (o.mudou) o.mudou();
    };
    host.addEventListener('click', (ev) => {
      const b = ev.target.closest('button'); if (!b || !host.contains(b)) return;
      const d = b.dataset;
      if ('fecha' in d) return o.fecha();
      if (b.classList.contains('s9-limpa')) { e.q = ''; campo.value = ''; desenha(); return campo.focus({ preventScroll: true }); }
      if ('volta' in d) { const de = e.mat; e.mat = ''; return desenha(`.s9-m[data-mat="${de}"]`); }
      if (b.getAttribute('aria-disabled') === 'true') return avisa('Plano cheio.');
      if (d.mat) { e.mat = d.mat; return desenha('.s9-volta'); }
      if (d.k) { const r = o.escolhe(d.k); if (r === 'cheio') avisa('Plano cheio.'); }
    });
    campo.addEventListener('input', () => { e.q = campo.value; desenha(); });
    host.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      if (e.q) { e.q = ''; campo.value = ''; desenha(); campo.focus({ preventScroll: true }); ev.stopPropagation(); } else if (e.mat) { const de = e.mat; e.mat = ''; desenha(`.s9-m[data-mat="${de}"]`); ev.stopPropagation(); } else if (o.fecha) o.fecha();
    });
    desenha();
    // refaz: redesenha no mesmo passo; inicio: volta para as matérias, com a busca limpa
    return { refaz: (foco) => desenha(foco), inicio: (foco) => { e.mat = ''; e.q = ''; campo.value = ''; desenha(foco); }, estado: () => ({ ...e }) };
  };

  const PLANO9 = (sec) => {
    let solta = [], vista = 'inicio', sel = null, y0 = 0;
    const limpa = () => { solta.forEach((f) => { try { f(); } catch (e) { /* segue */ } }); solta = []; };
    aoSair(limpa);
    const avisaAltura = () => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };
    const inicioEl = sec.closest('.conteudo');
    // a tela de montar o plano (jeito b): mora ao lado do Início e toma o lugar dele enquanto está aberta
    const tela = document.createElement('div');
    tela.className = 'conteudo inicio-novo in2 pz nv tela9'; tela.id = 'tela-plano'; tela.hidden = true;
    inicioEl.after(tela);
    const cab = (dir) => `<header class="pz-cab op-cab"><div><h2 id="bp-t">Plano de hoje</h2></div>${dir ? `<div class="op-cab-d">${dir}</div>` : ''}</header>`;
    const semFeitas = () => { PL9.feitas = PL9.feitas.filter((k) => PL9.ids.includes(k)); };

    /* ---------- jeito a: a escolha dentro do bloco, na tela inicial ---------- */
    const escolhaA = (foco) => {
      limpa(); vista = 'escolha';
      sec.innerHTML = cab() + '<div class="bp-caixa9"></div>';
      sel = SELETOR9($('.bp-caixa9', sec), { id: 's9a', ids: () => PL9.ids, fecha: PL9.ids.length ? () => cartoes(true) : null,
        escolhe: (k) => {
          const r = alterna9(PL9.ids, k); if (r === 'cheio') return r;
          semFeitas();
          if (r === 'entrou') cartoes(true, k); else if (PL9.ids.length) cartoes(true); else escolhaA('.s9-m');
          return r;
        } });
      window.__bp = { estado: () => ({ atual: -1, ids: PL9.ids.slice(), feitas: PL9.feitas.slice() }) };
      if (foco) { const a = $(foco, sec); if (a) a.focus({ preventScroll: true }); sec.scrollIntoView({ block: 'nearest' }); }
      avisaAltura();
    };

    /* ---------- jeito b: a caixa que leva à outra tela ---------- */
    const vazioB = (focar) => {
      limpa(); vista = 'inicio';
      sec.innerHTML = cab() + `<div class="bp-vazio">
        <div class="bp-vz-txt"><h3 id="bp-vz-t">O que você vai estudar hoje?</h3><button type="button" class="pz-tecla pz-tecla-g bp-vz-bt">Montar meu plano</button></div>
        <ol class="bp-vz-fila" aria-hidden="true">${[1, 2, 3, 4].map(() => `<li>${IC8.mais}</li>`).join('')}</ol>
      </div>`;
      $('.bp-vz-bt', sec).addEventListener('click', (e) => { e.stopPropagation(); telaB(); });
      $('.bp-vazio', sec).addEventListener('click', () => telaB());
      window.__bp = { estado: () => ({ atual: -1, ids: [], feitas: [] }) };
      if (focar) $('.bp-vz-bt', sec).focus({ preventScroll: true });
      avisaAltura();
    };
    const saiDaTela = () => {
      semFeitas(); sel = null; tela.hidden = true; tela.innerHTML = ''; inicioEl.hidden = false;
      cartoes(true);
      // volta para onde o aluno estava na tela inicial
      if (y0 > 0) scrollTo(0, y0); else sec.scrollIntoView({ block: 'start' });
      avisaAltura();
    };
    const telaB = () => {
      limpa(); vista = 'tela'; y0 = scrollY;
      tela.innerHTML = `<div class="in2-fundo" aria-hidden="true"><i></i></div>
        <header class="t9-cab"><button type="button" class="s9-volta t9-volta">${IC8.volta}Início</button><h1 id="t9-t" tabindex="-1">Monte o seu plano</h1><button type="button" class="pz-tecla pz-tecla-g t9-pronto">Pronto</button></header>
        <div class="t9-corpo bp">
          <section class="t9-plano" aria-labelledby="t9-p"><h2 id="t9-p" class="so-leitor">Seu plano</h2><p class="so-leitor t9-conta" aria-live="polite"></p><ol class="t9-lista"></ol></section>
          <section class="t9-esq" aria-labelledby="s9b-t"><div class="bp-caixa9"></div></section>
        </div>`;
      const lista = $('.t9-lista', tela), conta = $('.t9-conta', tela), pronto = $('.t9-pronto', tela);
      const desenhaPlano = () => {
        const l = PL9.ids;
        conta.textContent = l.length + ' de ' + MAX9 + (l.length === 1 ? ' tarefa escolhida' : ' tarefas escolhidas');
        lista.innerHTML = [0, 1, 2, 3].map((i) => {
          const it = l[i] && it9(l[i]);
          return it ? `<li class="t9-i on ${it.cls}">${obj8(it.obj)}<span class="t9-tx"><b>${it.mat}</b><span>${esc8(it.titulo)}</span></span><button type="button" class="t9-x" data-tira="${it.k}" aria-label="Tirar do plano: ${it.mat}, ${esc8(it.titulo)}">${IC8.x}</button></li>`
            : '<li class="t9-i" aria-hidden="true"></li>';
        }).join('');
      };
      inicioEl.hidden = true; tela.hidden = false;
      sel = SELETOR9($('.bp-caixa9', tela), { id: 's9b', h: 'h2', ids: () => PL9.ids,
        escolhe: (k) => {
          const r = alterna9(PL9.ids, k); if (r === 'cheio') return r;
          desenhaPlano();
          if (r === 'entrou') sel.inicio(PL9.ids.length >= MAX9 ? null : '.s9-m:not([aria-disabled])'); else sel.refaz(`.s9-t[data-k="${k}"], .s9-m[data-k="${k}"]`);
          if (PL9.ids.length >= MAX9) pronto.focus({ preventScroll: true });
          return r;
        } });
      lista.addEventListener('click', (ev) => { const b = ev.target.closest('[data-tira]'); if (!b) return; PL9.ids.splice(PL9.ids.indexOf(b.dataset.tira), 1); desenhaPlano(); sel.refaz(); (lista.querySelector('.t9-x') || $('.s9-m', tela)).focus({ preventScroll: true }); });
      $('.t9-volta', tela).addEventListener('click', saiDaTela);
      pronto.addEventListener('click', saiDaTela);
      desenhaPlano();
      window.__bp = { estado: () => ({ atual: -1, ids: PL9.ids.slice(), feitas: PL9.feitas.slice() }) };
      tela.scrollIntoView({ block: 'start' });
      $('h1', tela).focus({ preventScroll: true });
      avisaAltura();
    };

    /* ---------- os cartões do plano ---------- */
    const botoes9 = (t, ok) => '<button type="button" class="pz-feito" aria-pressed="' + ok + '"><i>' + IC.ok + '</i><span>' + (ok ? 'Feita' : 'Marcar como feita') + '</span></button>'
      + '<button type="button" class="pz-tecla ' + (t.casa ? '' : 'pz-tecla-mat ') + 'pz-tecla-g"' + (ok ? ' disabled' : '') + '>' + t.acao + '</button>';
    const cartoes = (focar, kNovo) => {
      if (!PL9.ids.length) return jeito9 === 'a' ? escolhaA(focar ? '.s9-m' : null) : vazioB(focar);
      limpa(); vista = 'inicio';
      const A = jeito9 === 'a', ids = PL9.ids.slice(), NT = ids.length, its = ids.map(it9), feitas = new Set(PL9.feitas);
      const comMais = A && NT < MAX9, COLS = NT + (comMais ? 1 : 0);
      const LIM = NT <= 2 ? [40, 80] : [24, 48];
      const tam = (t) => (t.titulo.length > LIM[1] ? ' t3' : t.titulo.length > LIM[0] ? ' t2' : '');
      sec.innerHTML = cab(`${A ? '' : '<button type="button" class="bp-editar">Editar plano</button>'}<button type="button" class="op-pausa" aria-pressed="false" aria-label="Pausar a passagem automática">${IC.pausa}</button><p class="pz-plano-conta" aria-live="polite"><b data-conta>${feitas.size}</b> de ${NT} ${NT === 1 ? 'feita' : 'feitas'}</p>`)
        + `<ol class="bp-fila">${its.map((t, i) => { const ok = feitas.has(t.k); return `
        <li class="bp-p ${t.cls}${ok ? ' feita' : ''}" data-i="${i}" data-k="${t.k}">
          <button type="button" class="bp-aba" aria-label="Abrir ${t.mat}: ${esc8(t.titulo)}${ok ? ', feita' : ''}">${obj8(t.obj)}<span class="pz-mat">${t.mat}</span></button>
          <div class="bp-corpo">
            ${obj8(t.obj)}
            <div class="bp-txt"><p class="pz-mat">${t.mat}</p><h3 class="bp-tit${tam(t)}">${esc8(t.titulo)}</h3><p class="pz-info"><span class="pz-chip">${IC.q}${t.nq} questões</span><span class="pz-chip">${IC.t}${t.min} min</span></p><div class="bp-bts">${botoes9(t, ok)}</div></div>
            ${A ? `<button type="button" class="bp-tira9" aria-label="Tirar do plano: ${t.mat}, ${esc8(t.titulo)}">${IC8.x}</button>` : ''}
          </div>
          <i class="bp-tempo" aria-hidden="true"></i>
        </li>`; }).join('')}${comMais ? `<li class="bp-mais9"><button type="button">${IC8.mais}<span>Adicionar</span></button></li>` : ''}
      </ol>
      <p class="bp-fim"${feitas.size < NT ? ' hidden' : ''}>Plano de hoje completo.</p>`;
      const ed = $('.bp-editar', sec); if (ed) ed.addEventListener('click', () => telaB());
      const mais = $('.bp-mais9 button', sec); if (mais) mais.addEventListener('click', () => escolhaA('.s9-m'));
      avisaAltura();

      /* a passagem automática: a da vez fica larga e as outras estreitas; troca a cada 10 s;
         para com o mouse em cima dos cartões, com o foco do teclado dentro e no botão de pausar */
      const fila = $('.bp-fila', sec), ps = $$('.bp-p', fila), pausaB = $('.op-pausa', sec);
      const proxima = (de) => { for (let k = 1; k <= NT; k++) { const j = (de + k) % NT; if (!feitas.has(ids[j])) return j; } return -1; };
      const iNovo = kNovo ? ids.indexOf(kNovo) : -1;
      let atual = iNovo >= 0 ? iNovo : (feitas.has(ids[0]) ? Math.max(0, proxima(0)) : 0), prog = 0, pausado = calmo, dentro = false, comFoco = false, vivo = true, ultimo = 0;
      solta.push(() => { vivo = false; });
      const pinta = () => ps.forEach((p, k) => { const on = k === atual; p.setAttribute('aria-current', String(on)); $('.bp-corpo', p).inert = !on; $('.bp-tempo', p).style.setProperty('--prog', '0'); });
      const vai = (i, porMim) => {
        const foco = document.activeElement, naAba = porMim && foco && foco.classList.contains('bp-aba');
        atual = ((i % NT) + NT) % NT; prog = 0; pinta();
        if (naAba) { const alvo = $('.pz-tecla:not(:disabled)', ps[atual]) || $('.pz-feito', ps[atual]); setTimeout(() => alvo.focus({ preventScroll: true }), calmo ? 0 : 320); }
      };
      const mede = () => { const g = parseFloat(getComputedStyle(fila).columnGap) || 14, cresce = parseFloat(getComputedStyle(fila).getPropertyValue('--bp-g')) || 4.6; fila.style.setProperty('--bp-l', Math.floor((fila.clientWidth - g * (COLS - 1)) * cresce / (cresce + COLS - 1)) + 'px'); };
      mede(); addEventListener('resize', mede); solta.push(() => removeEventListener('resize', mede));
      const poePausa = (sim) => { pausado = sim; pausaB.setAttribute('aria-pressed', String(sim)); pausaB.setAttribute('aria-label', sim ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'); };
      poePausa(pausado); pausaB.disabled = feitas.size >= NT || NT < 2; pausaB.addEventListener('click', () => poePausa(!pausado));
      // mouse parado em cima de qualquer cartão: a contagem para e só volta quando o mouse sai
      fila.addEventListener('pointerenter', () => { dentro = true; fila.classList.add('parada'); });
      fila.addEventListener('pointerleave', () => { dentro = false; fila.classList.remove('parada'); });
      const vejaFoco = () => { const f = document.activeElement; comFoco = !!f && fila.contains(f) && f.matches(':focus-visible'); };
      fila.addEventListener('focusin', vejaFoco); fila.addEventListener('focusout', () => setTimeout(vejaFoco, 0));
      const conta = () => {
        $('[data-conta]', sec).textContent = feitas.size; PL9.feitas = ids.filter((k) => feitas.has(k));
        $('.bp-fim', sec).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT || NT < 2;
      };
      ps.forEach((p, i) => {
        const k = ids[i], t = its[i];
        $('.bp-aba', p).addEventListener('click', () => vai(i, true));
        const tr = $('.bp-tira9', p);
        if (tr) tr.addEventListener('click', () => { PL9.ids = PL9.ids.filter((x) => x !== k); semFeitas(); cartoes(true); });
        const bf = $('.pz-feito', p);
        bf.addEventListener('click', () => {
          const on = !feitas.has(k); if (on) feitas.add(k); else feitas.delete(k);
          bf.setAttribute('aria-pressed', String(on)); $('span', bf).textContent = on ? 'Feita' : 'Marcar como feita';
          p.classList.toggle('feita', on); $('.pz-tecla', p).disabled = on;
          $('.bp-aba', p).setAttribute('aria-label', 'Abrir ' + t.mat + ': ' + t.titulo + (on ? ', feita' : ''));
          conta();
          // dá tempo de ver o objeto ficar verde antes de passar para a próxima
          if (on) { const j = proxima(i); if (j >= 0) setTimeout(() => { if (vivo && atual === i) { vai(j, false); $('.pz-feito', ps[j]).focus({ preventScroll: true }); } }, calmo ? 0 : 1500); }
        });
      });
      const quadro = (agora) => {
        if (!vivo) return;
        const dt = Math.min(120, agora - ultimo); ultimo = agora;
        if (!(pausado || dentro || comFoco || document.hidden || feitas.size >= NT || NT < 2)) {
          prog += dt / DUR9;
          if (prog >= 1) { const j = proxima(atual); vai(j < 0 ? atual + 1 : j, false); } else $('.bp-tempo', ps[atual]).style.setProperty('--prog', prog.toFixed(4));
        }
        requestAnimationFrame(quadro);
      };
      pinta(); requestAnimationFrame((t) => { ultimo = t; requestAnimationFrame(quadro); });
      window.__bp = { vai, pausar: poePausa, estado: () => ({ atual, prog, pausado, dentro, ids: ids.slice(), feitas: [...feitas] }) };
      if (focar) { const alvo = $('.pz-tecla:not(:disabled)', ps[atual]) || $('.pz-feito', ps[atual]); if (alvo) alvo.focus({ preventScroll: true }); sec.scrollIntoView({ block: 'nearest' }); }
    };

    cartoes();
    window.__plano9 = {
      estado: () => ({ jeito: jeito9, vista, passo: sel && vista !== 'inicio' ? sel.estado() : null, plano: PL9.ids.slice(), feitas: PL9.feitas.slice(), rascunho: vista === 'tela' ? PL9.ids.slice() : null }),
      // troca o jeito (a: na tela inicial; b: em outra tela) e recomeça do plano vazio, para testar do zero
      jeito: (j) => { if (!/^[ab]$/.test(j)) return; if (vista === 'tela') { tela.hidden = true; tela.innerHTML = ''; inicioEl.hidden = false; } jeito9 = j; PL9.ids = []; PL9.feitas = []; cartoes(); avisaAltura(); },
    };
  };
