  /* ================= RODADA 8 (17/12/2026, pedidos do Aaron, só a opção 2, só o tema claro) =================
     1. Nada vem marcado: o aluno escolhe o que quer estudar. A sugestão do Aprendice vira um atalho opcional.
     2. Menos texto: só título, botões e o que foi escolhido.
     3. Tudo que o site tem para estudar (9 matérias, 106 temas, 617 conteúdos, os nomes reais do site), com busca,
        em três formas para o Aaron escolher: A lista, B cartões por matéria, C três colunas.
     4. Sombra de cada objeto feita a partir da forma dele (arquivos s-<nome>.webp, de sombra.py). */
  const CAT8 = __CAT__;
  const OBJ8 = __OBJ__; // nome: [largura, altura]
  const OBJ_MAT8 = { mat: 'abaco', por: 'livros', qui: 'tubos', bio: 'microscopio', fis: 'pendulo', his: 'ampulheta', geo: 'globo', ing: 'balao', fs: 'justica' };
  const OBJ_TEMA8 = { M08: 'compasso', M09: 'compasso', M10: 'compasso', M12: 'compasso', M11: 'piramide', Q01: 'molecula', Q02: 'molecula', Q11: 'molecula', Q05: 'frasco', Q08: 'frasco', Q10: 'frasco',
    B01: 'celula', B02: 'celula', B03: 'celula', B04: 'celula', F11: 'tomada', F12: 'ima', F06: 'telescopio', F09: 'lampada' };
  const IC8 = {
    mais: '<svg class="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.4v9.2M3.4 8h9.2"/></svg>',
    x: '<svg class="i8" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/></svg>',
    lupa: '<svg class="i8" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.6"/><path d="M13.2 13.2l3.6 3.6"/></svg>',
    seta: '<svg class="i8 mt-seta" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>',
  };
  const sem8 = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc8 = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // cada coisa que dá para pôr no plano: um conteúdo ou um tema inteiro
  const IT8 = {};
  CAT8.forEach((m) => m.temas.forEach((t) => {
    const obj = OBJ_TEMA8[t.id] || (m.id === 'fs' && t.id[0] === 'S' ? 'bonecos' : OBJ_MAT8[m.id]);
    const mat = m.id === 'fs' ? (t.id[0] === 'S' ? 'Sociologia' : 'Filosofia') : m.nome;
    const base = { cls: 'm-' + m.id, matId: m.id, mat, materia: m.nome, tema: t.nome, temaId: t.id, obj, nq: 10, min: 15, acao: 'Começar' };
    IT8[m.id + '|' + t.id] = { ...base, k: m.id + '|' + t.id, titulo: t.nome, inteiro: true, busca: sem8(t.nome + ' ' + m.nome) };
    t.cs.forEach(([id, nome, n]) => { IT8[m.id + '|' + id] = { ...base, k: m.id + '|' + id, titulo: nome, n, busca: sem8(nome + ' ' + t.nome + ' ' + m.nome) }; });
  }));
  const it8 = (k, dia) => (k === 'rev'
    ? { k: 'rev', casa: true, cls: 'pz-da-casa', mat: 'Revisão', titulo: 'Revisão do dia', obj: 'fichas', nq: dia === 'hoje' ? 14 : 10, min: dia === 'hoje' ? 23 : 15, acao: 'Revisar' }
    : IT8[k]);
  // a semana do aluno: de hoje (quinta) até domingo, como a Meta da semana (segunda a domingo)
  const DIAS8 = [['hoje', 'Hoje', '17 dez', 'hoje'], ['sex', 'Sexta', '18 dez', 'sexta'], ['sab', 'Sábado', '19 dez', 'sábado'], ['dom', 'Domingo', '20 dez', 'domingo']];
  const SUG8 = { hoje: ['rev', 'fis|F11.4', 'qui|Q04.3', 'mat|M05.2'], sex: ['rev', 'bio|B01.1', 'por|P01.2', 'fis|F12.2'], sab: ['rev', 'his|H05.5', 'qui|Q02.4', 'mat|M11.1'], dom: ['rev', 'geo|G01.2'] };
  const MAX8 = 4, DUR8 = 10000;
  const copia8 = (o) => JSON.parse(JSON.stringify(o));
  const PL8 = { modo: null, dias: {}, folga: {}, feitas: {}, visto: 'hoje' };
  const idsDe8 = (dia) => (PL8.modo && !PL8.folga[dia] ? PL8.dias[dia] || [] : []);
  const hm8 = (m) => (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''));
  const tarefas8 = (n) => n + (n === 1 ? ' tarefa' : ' tarefas');
  // o objeto 3D, com a sombra dele por baixo e o sinal de certo (aparece quando a tarefa é feita)
  const obj8 = (nome) => { const o = OBJ8[nome]; return `<span class="bp-obj" style="--obj:url(pro/${nome}.webp)"><img class="bp-so" src="pro/s-${nome}.webp" alt="" draggable="false"><span class="bp-ob"><img src="pro/${nome}.webp" alt="" width="${o[0]}" height="${o[1]}" draggable="false"></span><i class="bp-certo" aria-hidden="true">${IC.ok}</i></span>`; };
  let forma8 = (location.search.match(/[?&]forma=([abc])/) || [])[1] || 'a';

  const PLANO8 = (sec) => {
    let solta = [], vista = 'vazio', rasc = null;
    const limpa = () => { solta.forEach((f) => { try { f(); } catch (e) { /* segue */ } }); solta = []; };
    aoSair(limpa);
    const avisaAltura = () => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };

    /* ---------- 1. a caixa vazia ---------- */
    const vazio = () => {
      limpa(); vista = 'vazio'; rasc = null;
      sec.innerHTML = `<header class="pz-cab op-cab"><div><h2 id="bp-t">Plano de hoje</h2></div></header>
      <div class="bp-vazio">
        <div class="bp-vz-txt">
          <h3 id="bp-vz-t">Monte o seu plano</h3>
          <button type="button" class="pz-tecla pz-tecla-g bp-vz-bt">Escolher o que estudar</button>
        </div>
        <ol class="bp-vz-fila" aria-hidden="true">${[1, 2, 3, 4].map(() => `<li>${IC8.mais}</li>`).join('')}</ol>
      </div>`;
      $('.bp-vz-bt', sec).addEventListener('click', (e) => { e.stopPropagation(); monta(); });
      $('.bp-vazio', sec).addEventListener('click', () => monta());
      avisaAltura();
    };

    /* ---------- 2. o montador: hoje ou a semana, três formas de ver tudo que há para estudar ---------- */
    const monta = (manter) => {
      limpa(); vista = 'monta';
      if (!manter || !rasc) {
        rasc = PL8.modo ? { modo: PL8.modo, dias: copia8(PL8.dias), folga: copia8(PL8.folga) } : { modo: 'hoje', dias: {}, folga: {} };
        DIAS8.forEach(([d]) => { if (!rasc.dias[d]) rasc.dias[d] = []; });
        Object.assign(rasc, { dia: 'hoje', q: '', aMat: '', aAb: [], bMat: '', cMat: '', cTema: '' });
      }
      const r = rasc;
      sec.innerHTML = `<header class="pz-cab op-cab"><div><h2 id="bp-t">${r.modo === 'semana' ? 'Plano da semana' : 'Plano de hoje'}</h2></div></header>
      <div class="bp-monta" data-forma="${forma8}" role="region" aria-labelledby="bp-mt-t">
        <div class="bp-mt-cab">
          <h3 id="bp-mt-t" tabindex="-1">Monte o seu plano</h3>
          <div class="pz-seg bp-mt-modo" role="group" aria-label="Plano para"><i class="pz-seg-fundo" aria-hidden="true"></i><button type="button" data-m="hoje" aria-pressed="false">Hoje</button><button type="button" data-m="semana" aria-pressed="false">Semana</button></div>
        </div>
        <div class="bp-mt-dias" role="group" aria-label="Dia da semana"></div>
        <div class="mt-vagas-l"><ol class="mt-vagas" aria-label="Tarefas escolhidas"></ol><button type="button" class="pz-tecla pz-tecla-g bp-mt-ok">Montar plano</button></div>
        <p class="mt-aviso" role="status"></p>
        <div class="mt-busca-l">
          <div class="mt-busca">${IC8.lupa}<input type="search" id="mt-q" placeholder="Buscar conteúdo" aria-label="Buscar conteúdo para estudar" autocomplete="off" spellcheck="false"><button type="button" class="mt-limpa-q" aria-label="Limpar a busca" hidden>${IC8.x}</button></div>
          <button type="button" class="mt-rev pz-da-casa" data-k="rev" aria-pressed="false"><i class="mt-l-m" aria-hidden="true">${IC8.mais}</i><b>Revisão</b><span></span></button>
        </div>
        <div class="mt-filtros" role="group" aria-label="Matéria"></div>
        <div class="mt-cat"></div>
        <div class="bp-mt-pe">
          <p class="bp-mt-conta"></p>
          <div class="bp-mt-bts"><button type="button" class="bp-mt-link" data-acao="sug">Sugestão do Aprendice</button><button type="button" class="bp-mt-link" data-acao="limpa">Limpar</button><button type="button" class="bp-mt-link" data-acao="cancela">Cancelar</button></div>
        </div>
      </div>`;
      const caixa = $('.bp-monta', sec), cat = $('.mt-cat', caixa), filtros = $('.mt-filtros', caixa), vagas = $('.mt-vagas', caixa), diasEl = $('.bp-mt-dias', caixa);
      const okB = $('.bp-mt-ok', caixa), campo = $('#mt-q', caixa), limpaQ = $('.mt-limpa-q', caixa), aviso = $('.mt-aviso', caixa);
      const seg = $('.bp-mt-modo', caixa), fundo = $('.pz-seg-fundo', seg);
      const moveSeg = () => { const b = $('button[aria-pressed="true"]', seg); if (b && b.offsetWidth) { fundo.style.width = b.offsetWidth + 'px'; fundo.style.transform = 'translateX(' + b.offsetLeft + 'px)'; } };
      addEventListener('resize', moveSeg); solta.push(() => removeEventListener('resize', moveSeg));
      const lista = () => r.dias[r.dia], livre = () => !r.folga[r.dia];
      const diasValem = () => (r.modo === 'semana' ? DIAS8.map((x) => x[0]) : ['hoje']);

      const linha = (k, nome, ctx) => { const it = IT8[k]; return `<button type="button" class="mt-l ${it.cls}" data-k="${k}" aria-pressed="false"><i class="mt-l-m" aria-hidden="true">${IC8.mais}</i><span class="mt-l-tx"><span class="mt-l-n">${esc8(nome || (it.inteiro ? 'Tema inteiro' : it.titulo))}</span>${ctx ? `<small>${esc8(ctx)}</small>` : ''}</span>${it.n ? `<em>${it.n} questões</em>` : ''}</button>`; };
      const chip = (k) => { const it = IT8[k]; return `<button type="button" class="mt-chip ${it.cls}" data-k="${k}" aria-pressed="false"><i class="mt-l-m" aria-hidden="true">${IC8.mais}</i><span>${esc8(it.inteiro ? 'Tema inteiro' : it.titulo)}</span></button>`; };

      /* A. lista: matérias em fichas de filtro, temas que abrem */
      const formaA = () => `<div class="mt-rol mt-a">${CAT8.filter((m) => !r.aMat || m.id === r.aMat).map((m) => `<section class="m-${m.id}"><h4 class="pz-mat">${m.nome}</h4>${m.temas.map((t) => {
        const id = m.id + '|' + t.id, ab = r.aAb.includes(id);
        return `<div class="mt-a-t${ab ? ' ab' : ''}"><button type="button" class="mt-a-th" data-abre="${id}" aria-expanded="${ab}"><span>${esc8(t.nome)}</span>${IC8.seta}</button>${ab ? `<div class="mt-a-cs">${linha(id)}${t.cs.map((c) => linha(m.id + '|' + c[0])).join('')}</div>` : ''}</div>`;
      }).join('')}</section>`).join('')}</div>`;
      /* B. cartões: uma matéria por cartão; ao tocar, os conteúdos aparecem como etiquetas */
      const formaB = () => { const m = CAT8.find((x) => x.id === r.bMat); return `<div class="mt-b${m ? ' aberta' : ''}"><div class="mt-b-ms" role="group" aria-label="Matéria">${CAT8.map((x) => `<button type="button" class="mt-b-m m-${x.id}" data-bmat="${x.id}" aria-pressed="${x.id === r.bMat}">${obj8(OBJ_MAT8[x.id])}<b>${x.nome}</b></button>`).join('')}</div>${m ? `<div class="mt-rol mt-b-cs m-${m.id}">${m.temas.map((t) => `<div class="mt-b-t"><h4>${esc8(t.nome)}</h4><div>${chip(m.id + '|' + t.id)}${t.cs.map((c) => chip(m.id + '|' + c[0])).join('')}</div></div>`).join('')}</div>` : ''}</div>`; };
      /* C. três colunas: matéria, tema, conteúdo */
      const formaC = () => { const m = CAT8.find((x) => x.id === r.cMat), t = m && m.temas.find((x) => x.id === r.cTema); return `<div class="mt-c">
        <div class="mt-rol mt-c-1" role="group" aria-label="Matéria">${CAT8.map((x) => `<button type="button" class="mt-c-b m-${x.id}" data-cmat="${x.id}" aria-pressed="${x.id === r.cMat}"><i class="mt-pt" aria-hidden="true"></i><span>${x.nome}</span>${IC8.seta}</button>`).join('')}</div>
        <div class="mt-rol mt-c-2${m ? ' m-' + m.id : ''}" role="group" aria-label="Tema">${m ? m.temas.map((x) => `<button type="button" class="mt-c-b" data-ctema="${x.id}" aria-pressed="${x.id === r.cTema}"><span>${esc8(x.nome)}</span>${IC8.seta}</button>`).join('') : '<p class="mt-vz">Escolha a matéria</p>'}</div>
        <div class="mt-rol mt-c-3${m ? ' m-' + m.id : ''}" role="group" aria-label="Conteúdo">${t ? linha(m.id + '|' + t.id) + t.cs.map((c) => linha(m.id + '|' + c[0])).join('') : (m ? '<p class="mt-vz">Escolha o tema</p>' : '')}</div>
      </div>`; };
      /* a busca vale nas três formas: procura no nome do conteúdo, do tema e da matéria, sem ligar para acento */
      const achados = () => {
        const ts = sem8(r.q).split(/\s+/).filter(Boolean), ach = [];
        Object.values(IT8).forEach((it) => { if (ts.every((t) => it.busca.includes(t))) { const ti = sem8(it.titulo); ach.push([(ti.startsWith(ts[0]) ? 0 : ti.includes(ts[0]) ? 1 : 2) + (it.inteiro ? 0 : .5), it]); } });
        ach.sort((a, b) => a[0] - b[0]);
        return ach.length ? `<div class="mt-rol mt-res">${ach.slice(0, 40).map(([, it]) => linha(it.k, it.titulo, it.inteiro ? it.materia + ', tema inteiro' : it.materia + ', ' + it.tema)).join('')}${ach.length > 40 ? '<p class="mt-vz mt-mais">Há mais resultados. Escreva mais uma palavra.</p>' : ''}</div>` : '<p class="mt-vz mt-vz-g">Nada encontrado.</p>';
      };

      const desenhaCat = (foco) => {
        const rol = $$('.mt-rol', cat).map((n) => n.scrollTop), era = cat.dataset.v;
        const buscando = r.q.trim().length >= 2, v = buscando ? 'busca' : forma8;
        filtros.hidden = buscando || forma8 !== 'a';
        if (!filtros.hidden) filtros.innerHTML = CAT8.map((m) => `<button type="button" class="m-${m.id}" data-amat="${m.id}" aria-pressed="${m.id === r.aMat}"><i class="mt-pt" aria-hidden="true"></i>${m.nome}</button>`).join('');
        cat.dataset.v = v;
        cat.innerHTML = buscando ? achados() : forma8 === 'b' ? formaB() : forma8 === 'c' ? formaC() : formaA();
        if (era === v) $$('.mt-rol', cat).forEach((n, i) => { if (rol[i]) n.scrollTop = rol[i]; });
        marca();
        if (foco) { const alvo = $(foco, caixa); if (alvo) alvo.focus({ preventScroll: true }); }
        avisaAltura();
      };
      const desenhaDias = () => {
        diasEl.hidden = r.modo !== 'semana';
        diasEl.innerHTML = DIAS8.map(([d, nome, data]) => {
          const n = r.folga[d] ? 0 : r.dias[d].length, on = d === r.dia;
          return `<div class="bp-mt-dia${on ? ' on' : ''}${r.folga[d] ? ' folga' : ''}"><button type="button" data-d="${d}" aria-pressed="${on}" aria-label="${nome}, ${data}, ${r.folga[d] ? 'folga' : tarefas8(n)}"><b>${nome}</b><span>${data}</span><i class="mt-pts" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</i></button>${d === 'hoje' ? '' : `<label class="bp-mt-folga"><input type="checkbox" data-f="${d}"${r.folga[d] ? ' checked' : ''}> Folga</label>`}</div>`;
        }).join('');
      };
      const desenhaVagas = () => {
        const l = livre() ? lista() : [];
        vagas.classList.toggle('folga', !livre());
        if (!livre()) { vagas.innerHTML = '<li class="mt-v mt-v-dia-folga"><span class="mt-v-folga">Folga</span></li>'; return; }
        vagas.innerHTML = [0, 1, 2, 3].map((i) => {
          const it = l[i] && it8(l[i], r.dia);
          return it ? `<li class="mt-v on ${it.cls}"><span class="mt-v-n" aria-hidden="true">${i + 1}</span>${obj8(it.obj)}<span class="mt-v-tx"><b>${it.mat}</b><span>${esc8(it.casa ? it.nq + ' questões' : it.titulo)}</span></span><button type="button" class="mt-v-x" data-tira="${l[i]}" aria-label="Tirar do plano: ${it.mat}, ${esc8(it.titulo)}">${IC8.x}</button></li>`
            : `<li class="mt-v"><span class="mt-v-n" aria-hidden="true">${i + 1}</span></li>`;
        }).join('');
      };
      // acende o que já está no plano do dia, com o número da ordem, e trava o resto quando o dia está cheio
      const marca = () => {
        const l = lista(), cheio = l.length >= MAX8, ok = livre();
        $$('[data-k]', caixa).forEach((b) => {
          const n = ok ? l.indexOf(b.dataset.k) : -1, on = n >= 0;
          b.setAttribute('aria-pressed', String(on));
          if (!ok || (!on && cheio)) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
          const m = $('.mt-l-m', b); if (m) m.innerHTML = on ? String(n + 1) : IC8.mais;
        });
        $('.mt-rev span', caixa).textContent = (r.dia === 'hoje' ? 14 : 10) + ' questões';
      };
      const resumo = () => {
        const todos = diasValem().flatMap((d) => (r.folga[d] ? [] : r.dias[d].map((k) => it8(k, d))));
        const s = todos.reduce((a, t) => ({ q: a.q + t.nq, min: a.min + t.min }), { q: 0, min: 0 });
        $('.bp-mt-conta', caixa).innerHTML = todos.length ? `${r.modo === 'semana' ? '<b>' + tarefas8(todos.length) + '</b> na semana, ' : ''}${s.q} questões, cerca de ${hm8(s.min)}` : '';
        okB.disabled = !todos.length;
        $('[data-acao="limpa"]', caixa).hidden = !(livre() && lista().length);
      };
      let avisoAte = 0;
      const avisa = (txt) => { avisoAte = Date.now() + 2600; aviso.textContent = txt; setTimeout(() => { if (Date.now() >= avisoAte) aviso.textContent = ''; }, 2700); };
      const mudou = () => { desenhaVagas(); marca(); resumo(); if (r.modo === 'semana') desenhaDias(); avisaAltura(); };
      const alterna = (k) => {
        if (!livre()) return;
        const l = lista(), i = l.indexOf(k);
        if (i >= 0) l.splice(i, 1);
        else {
          if (l.length >= MAX8) { avisa('Plano cheio. Tire uma tarefa para trocar.'); return; }
          const it = IT8[k];
          // tema inteiro e conteúdo do mesmo tema não ficam juntos: vale o último escolhido
          if (it) for (let j = l.length - 1; j >= 0; j--) { const o = IT8[l[j]]; if (o && o.matId === it.matId && o.temaId === it.temaId && (it.inteiro || o.inteiro)) l.splice(j, 1); }
          l.push(k);
        }
        mudou();
      };
      const tudo = (foco) => {
        $$('button', seg).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === r.modo)));
        if (r.modo === 'hoje') r.dia = 'hoje';
        $('h2', sec).textContent = r.modo === 'semana' ? 'Plano da semana' : 'Plano de hoje';
        desenhaDias(); desenhaVagas(); desenhaCat(foco); resumo(); moveSeg();
      };

      caixa.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || !caixa.contains(b)) return;
        const d = b.dataset;
        if (d.k) return alterna(d.k);
        if (d.tira) { const l = lista(), i = l.indexOf(d.tira); if (i >= 0) l.splice(i, 1); mudou(); const x = $('.mt-v-x', vagas); (x || campo).focus({ preventScroll: true }); return; }
        if (d.m) { r.modo = d.m; return tudo(`.bp-mt-modo button[data-m="${d.m}"]`); }
        if (d.d) { r.dia = d.d; return tudo(`.bp-mt-dia button[data-d="${d.d}"]`); }
        if (d.amat !== undefined) { r.aMat = r.aMat === d.amat ? '' : d.amat; return desenhaCat(`.mt-filtros button[data-amat="${d.amat}"]`); }
        if (d.abre) { const i = r.aAb.indexOf(d.abre); if (i >= 0) r.aAb.splice(i, 1); else r.aAb.push(d.abre); return desenhaCat(`.mt-a-th[data-abre="${d.abre}"]`); }
        if (d.bmat) { r.bMat = r.bMat === d.bmat ? '' : d.bmat; return desenhaCat(`.mt-b-m[data-bmat="${d.bmat}"]`); }
        if (d.cmat) { r.cMat = d.cmat; r.cTema = ''; return desenhaCat(`.mt-c-b[data-cmat="${d.cmat}"]`); }
        if (d.ctema) { r.cTema = d.ctema; return desenhaCat(`.mt-c-b[data-ctema="${d.ctema}"]`); }
        if (b === limpaQ) { campo.value = ''; r.q = ''; limpaQ.hidden = true; desenhaCat(); campo.focus({ preventScroll: true }); return; }
        if (d.acao === 'sug') { if (livre()) { const l = r.dias[r.dia]; SUG8[r.dia].forEach((k) => { const it = IT8[k]; const bate = l.some((x) => { const o = IT8[x]; return x === k || (it && o && o.matId === it.matId && o.temaId === it.temaId); }); if (l.length < MAX8 && !bate) l.push(k); }); mudou(); } return; }
        if (d.acao === 'limpa') { r.dias[r.dia] = []; mudou(); return; }
        if (d.acao === 'cancela') { rasc = null; if (PL8.modo) cartoes(); else vazio(); sec.scrollIntoView({ block: 'nearest' }); return; }
        if (b === okB) {
          const nova = { dias: {}, folga: r.modo === 'semana' ? copia8(r.folga) : {} };
          diasValem().forEach((x) => { nova.dias[x] = r.dias[x].slice(); });
          const feitas = {};
          Object.keys(nova.dias).forEach((x) => { feitas[x] = (PL8.feitas[x] || []).filter((k) => nova.dias[x].includes(k)); });
          const primeiro = diasValem().find((x) => !nova.folga[x] && nova.dias[x].length) || 'hoje';
          Object.assign(PL8, { modo: r.modo, dias: nova.dias, folga: nova.folga, feitas, visto: nova.dias.hoje.length ? 'hoje' : primeiro });
          rasc = null; cartoes(true);
        }
      });
      diasEl.addEventListener('change', (e) => { const c = e.target; if (c.dataset && c.dataset.f) { r.folga[c.dataset.f] = c.checked; r.dia = c.dataset.f; tudo(`input[data-f="${c.dataset.f}"]`); } });
      campo.value = r.q; limpaQ.hidden = !r.q;
      campo.addEventListener('input', () => { r.q = campo.value; limpaQ.hidden = !r.q; desenhaCat(); });
      campo.addEventListener('keydown', (e) => { if (e.key === 'Escape' && campo.value) { e.preventDefault(); campo.value = ''; r.q = ''; limpaQ.hidden = true; desenhaCat(); } });
      tudo(); requestAnimationFrame(moveSeg); if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveSeg);
      if (!manter) $('#bp-mt-t', caixa).focus({ preventScroll: true });
    };

    /* ---------- 3. os cartões do dia ---------- */
    const cartoes = (focar) => {
      limpa(); vista = 'cartoes';
      const dia = PL8.visto, ids = idsDe8(dia), info = DIAS8.find((x) => x[0] === dia);
      const feitas = new Set(PL8.feitas[dia] || []), NT = ids.length, its = ids.map((k) => it8(k, dia));
      const semana = PL8.modo === 'semana';
      const titulo = dia === 'hoje' ? 'Plano de hoje' : 'Plano de ' + info[3];
      const tiras = semana ? `<div class="bp-dias" role="group" aria-label="Dia do plano">${DIAS8.map(([d, nome]) => {
        const n = idsDe8(d).length, f = (PL8.feitas[d] || []).length;
        return `<button type="button" data-d="${d}" aria-pressed="${d === dia}"><b>${nome}</b><span>${PL8.folga[d] ? 'Folga' : (f ? f + ' de ' + n + ' feitas' : tarefas8(n))}</span></button>`;
      }).join('')}</div>` : '';
      const tam = (t) => (t.titulo.length > 48 ? ' t3' : t.titulo.length > 24 ? ' t2' : '');
      const corpoFila = NT ? `<ol class="bp-fila">${its.map((t, i) => { const ok = feitas.has(t.k); return `
        <li class="bp-p ${t.cls}${ok ? ' feita' : ''}" data-i="${i}" data-k="${t.k}">
          <button type="button" class="bp-aba" aria-label="Abrir ${t.mat}: ${esc8(t.titulo)}${ok ? ', feita' : ''}">${obj8(t.obj)}<span class="pz-mat">${t.mat}</span></button>
          <div class="bp-corpo">
            ${obj8(t.obj)}
            <div class="bp-txt"><p class="pz-mat">${t.mat}</p><h3 class="bp-tit${tam(t)}">${esc8(t.titulo)}</h3><p class="pz-info"><span class="pz-chip">${IC.q}${t.nq} questões</span><span class="pz-chip">${IC.t}${t.min} min</span></p><div class="bp-bts">${botoes8(t, ok)}</div></div>
          </div>
          <i class="bp-tempo" aria-hidden="true"></i>
        </li>`; }).join('')}
      </ol>
      <p class="bp-fim"${feitas.size < NT ? ' hidden' : ''}>${dia === 'hoje' ? 'Plano de hoje completo.' : 'Plano de ' + info[3] + ' completo.'}</p>`
        : `<div class="bp-folga"><p><b>${PL8.folga[dia] ? info[1] + ' é folga.' : 'Nenhuma tarefa neste dia.'}</b></p></div>`;
      sec.innerHTML = `<header class="pz-cab op-cab"><div><h2 id="bp-t">${titulo}</h2></div>
        <div class="op-cab-d"><button type="button" class="bp-editar">Editar plano</button>${NT ? `<button type="button" class="op-pausa" aria-pressed="false" aria-label="Pausar a passagem automática">${IC.pausa}</button><p class="pz-plano-conta" aria-live="polite"><b data-conta>${feitas.size}</b> de ${NT} ${NT === 1 ? 'feita' : 'feitas'}</p>` : ''}</div></header>
        ${tiras}${corpoFila}`;
      $('.bp-editar', sec).addEventListener('click', () => monta());
      $$('.bp-dias button', sec).forEach((b) => b.addEventListener('click', () => { PL8.visto = b.dataset.d; cartoes(); const x = $(`.bp-dias button[data-d="${b.dataset.d}"]`, sec); if (x) x.focus({ preventScroll: true }); }));
      avisaAltura();
      if (!NT) { window.__bp = { estado: () => ({ atual: -1, dia, ids: [], feitas: [] }) }; return; }

      /* a passagem automática: a da vez fica larga e as outras estreitas; troca a cada 10 s;
         para com o mouse em cima dos cartões, com o foco do teclado dentro e no botão de pausar */
      const fila = $('.bp-fila', sec), ps = $$('.bp-p', fila), pausaB = $('.op-pausa', sec);
      const proxima = (de) => { for (let k = 1; k <= NT; k++) { const j = (de + k) % NT; if (!feitas.has(ids[j])) return j; } return -1; };
      let atual = feitas.has(ids[0]) ? Math.max(0, proxima(0)) : 0, prog = 0, pausado = calmo, dentro = false, comFoco = false, vivo = true, ultimo = 0;
      solta.push(() => { vivo = false; });
      const pinta = () => ps.forEach((p, k) => { const on = k === atual; p.setAttribute('aria-current', String(on)); $('.bp-corpo', p).inert = !on; $('.bp-tempo', p).style.setProperty('--prog', '0'); });
      const vai = (i, porMim) => {
        const foco = document.activeElement, naAba = porMim && foco && foco.classList.contains('bp-aba');
        atual = ((i % NT) + NT) % NT; prog = 0; pinta();
        if (naAba) { const alvo = $('.pz-tecla:not(:disabled)', ps[atual]) || $('.pz-feito', ps[atual]); setTimeout(() => alvo.focus({ preventScroll: true }), calmo ? 0 : 320); }
      };
      const mede = () => { const g = parseFloat(getComputedStyle(fila).columnGap) || 14, cresce = parseFloat(getComputedStyle(fila).getPropertyValue('--bp-g')) || 4.6; fila.style.setProperty('--bp-l', Math.floor((fila.clientWidth - g * (NT - 1)) * cresce / (cresce + NT - 1)) + 'px'); };
      mede(); addEventListener('resize', mede); solta.push(() => removeEventListener('resize', mede));
      const poePausa = (sim) => { pausado = sim; pausaB.setAttribute('aria-pressed', String(sim)); pausaB.setAttribute('aria-label', sim ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'); };
      poePausa(pausado); pausaB.disabled = feitas.size >= NT || NT < 2; pausaB.addEventListener('click', () => poePausa(!pausado));
      // mouse parado em cima de qualquer cartão: a contagem para e só volta quando o mouse sai
      fila.addEventListener('pointerenter', () => { dentro = true; fila.classList.add('parada'); });
      fila.addEventListener('pointerleave', () => { dentro = false; fila.classList.remove('parada'); });
      const vejaFoco = () => { const f = document.activeElement; comFoco = !!f && fila.contains(f) && f.matches(':focus-visible'); };
      fila.addEventListener('focusin', vejaFoco); fila.addEventListener('focusout', () => setTimeout(vejaFoco, 0));
      const conta = () => {
        $('[data-conta]', sec).textContent = feitas.size; PL8.feitas[dia] = ids.filter((k) => feitas.has(k));
        $('.bp-fim', sec).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT || NT < 2;
        const tira = $(`.bp-dias button[data-d="${dia}"] span`, sec); if (tira) tira.textContent = feitas.size ? feitas.size + ' de ' + NT + ' feitas' : tarefas8(NT);
      };
      ps.forEach((p, i) => {
        const k = ids[i], t = its[i];
        $('.bp-aba', p).addEventListener('click', () => vai(i, true));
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
          prog += dt / DUR8;
          if (prog >= 1) { const j = proxima(atual); vai(j < 0 ? atual + 1 : j, false); } else $('.bp-tempo', ps[atual]).style.setProperty('--prog', prog.toFixed(4));
        }
        requestAnimationFrame(quadro);
      };
      pinta(); requestAnimationFrame((t) => { ultimo = t; requestAnimationFrame(quadro); });
      window.__bp = { vai, pausar: poePausa, estado: () => ({ atual, prog, pausado, dentro, dia, ids: ids.slice(), feitas: [...feitas] }) };
      if (focar) { const alvo = $('.pz-tecla:not(:disabled)', ps[atual]); if (alvo) alvo.focus({ preventScroll: true }); sec.scrollIntoView({ block: 'nearest' }); }
    };
    const botoes8 = (t, ok) => '<button type="button" class="pz-feito" aria-pressed="' + ok + '"><i>' + IC.ok + '</i><span>' + (ok ? 'Feita' : 'Marcar como feita') + '</span></button>'
      + '<button type="button" class="pz-tecla ' + (t.casa ? '' : 'pz-tecla-mat ') + 'pz-tecla-g"' + (ok ? ' disabled' : '') + '>' + t.acao + '</button>';

    if (PL8.modo) cartoes(); else vazio();
    window.__plano8 = {
      estado: () => ({ vista, forma: forma8, plano: copia8(PL8), rascunho: rasc ? copia8(rasc) : null }),
      // troca a forma de escolher (a lista, b cartões, c colunas) e abre o montador nela
      forma: (f) => { if (!/^[abc]$/.test(f)) return; forma8 = f; monta(vista === 'monta'); },
      monta, vazio: () => { Object.assign(PL8, { modo: null, dias: {}, folga: {}, feitas: {}, visto: 'hoje' }); vazio(); },
    };
  };
