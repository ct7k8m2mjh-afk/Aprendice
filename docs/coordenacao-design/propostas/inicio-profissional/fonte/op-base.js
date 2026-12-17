
  /* ================= RODADA 6 (17/12/2026, pedido do Aaron): do Plano de hoje para baixo, três jeitos novos de mostrar os mesmos dados.
     Os números são os mesmos das rodadas anteriores. Referências só de estrutura e comportamento no 21st.dev, nada copiado (ver op-base.css). ================= */
  const palcoOp = $('#op');
  const IC = {
    q: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="1.8" width="10" height="12.4" rx="1.8"/><path d="M5.6 5.4h4.8M5.6 8h4.8M5.6 10.6h2.6"/></svg>',
    t: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8.6" r="5.4"/><path d="M8 5.8v3l1.9 1.2M6.4 1.6h3.2"/></svg>',
    ok: '<svg viewBox="0 0 16 16" aria-hidden="true"><use href="#pz-i-ok"/></svg>',
    pausa: '<svg class="p" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3.2" height="10" rx="1"/><rect x="9.3" y="3" width="3.2" height="10" rx="1"/></svg><svg class="t" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5z"/></svg>',
  };
  const TAREFAS = [
    { cls: 'pz-da-casa', casa: true, img: 'pro/fichas.webp', w: 341, h: 360, mat: 'Revisão', tema: '14 questões para revisar', porque: 'O que você errou volta até você acertar.', tempo: 'cerca de 23 min', resumo: '14 questões, cerca de 23 min', acao: 'Revisar' },
    { cls: 'm-fis', img: 'pro/tomada.webp', w: 420, h: 383, mat: 'Física', tema: 'Eletrodinâmica', porque: 'Seu menor acerto, e cai em 9 de cada 10 provas da Unesp.', nivel: [2, 'intermediário'], q: '10 questões', tempo: '15 min', resumo: '10 questões, 15 min', acao: 'Começar' },
    { cls: 'm-qui', img: 'pro/tubos.webp', w: 420, h: 420, mat: 'Química', tema: 'Estequiometria', porque: 'Cai em 8 de cada 10 provas da Unesp e você ainda não treinou.', nivel: [1, 'básico'], q: '10 questões', tempo: '15 min', resumo: '10 questões, 15 min', acao: 'Começar' },
    { cls: 'm-mat', img: 'pro/abaco.webp', w: 420, h: 420, mat: 'Matemática', tema: 'Função do 2º grau', porque: 'Cai em 7 de cada 10 provas da Unesp e o seu acerto está em 60%.', nivel: [2, 'intermediário'], q: '10 questões', tempo: '15 min', resumo: '10 questões, 15 min', acao: 'Começar' },
  ];
  const NT = TAREFAS.length;
  const DIAS = [['seg', 22], ['ter', 18], ['qua', 25], ['hoje', 27], ['sex', null], ['sáb', null], ['dom', null]];
  const META = 150, FEITO = 92, RITMO = 20;
  // em ordem de data, da mais antiga para a mais nova
  const SIMS = [
    { nome: 'Unesp 2023, 1ª fase', tipo: 'Prova inteira', data: '20 nov', dur: '4\u00a0h\u00a031\u00a0min', n: 61 },
    { nome: 'Biologia: Genética e Evolução', tipo: 'Por conteúdo', data: '28 nov', dur: '38\u00a0min', n: 75, melhor: true },
    { nome: 'Unesp 2024, 1ª fase', tipo: 'Prova inteira', data: '3 dez', dur: '4\u00a0h\u00a012\u00a0min', n: 68 },
  ];
  const MATS = [['mat', 'Matemática'], ['por', 'Português'], ['qui', 'Química'], ['bio', 'Biologia'], ['fis', 'Física'], ['his', 'História']];
  const DES = {
    7: { quando: 'Em 7 dias', nota: ['uns ', '6', ' por dia'], q: [[14, 8], [9, 7], [8, 4], [10, 8], [4, 1], [0, 0]] },
    30: { quando: 'Em 30 dias', nota: ['', '+45', ' nesta semana'], q: [[60, 36], [38, 31], [30, 16], [45, 33], [14, 4], [12, 12]] },
    tudo: { quando: 'Desde o começo', nota: ['', '+45', ' nesta semana'], q: [[120, 70], [84, 67], [66, 36], [92, 65], [28, 9], [22, 20]] },
  };
  const SEGUIDOS = 27, DIAS_SEMANA = 4;
  const PREP = [['mat', 'Matemática', 9, 12], ['por', 'Português', 8, 10], ['qui', 'Química', 5, 9], ['bio', 'Biologia', 7, 10], ['fis', 'Física', 3, 8], ['his', 'História', 4, 7], ['geo', 'Geografia', 4, 7], ['ing', 'Inglês', 3, 4], ['fs', 'Filosofia e Sociologia', 2, 5]];
  const PREP_OK = PREP.reduce((s, p) => s + p[2], 0), PREP_T = PREP.reduce((s, p) => s + p[3], 0);
  const porFalta = [...PREP].sort((a, b) => (b[3] - b[2]) - (a[3] - a[2]) || a[2] / a[3] - b[2] / b[3]);
  const somaDes = (p) => { let q = 0, c = 0; DES[p].q.forEach(([a, b]) => { q += a; c += b; }); return { q, c, pc: Math.round(c / q * 100) }; };
  const pcDe = ([q, c]) => (q ? Math.round(c / q * 100) : null);

  /* estado que vale nas três opções: as tarefas já marcadas como feitas */
  const feitas = new Set();
  let limpezas = [];
  const aoSair = (f) => limpezas.push(f);
  // roda uma vez quando a parte aparece na tela
  const aoVer = (alvo, faz, limiar = .3) => {
    if (calmo || !('IntersectionObserver' in window)) { faz(); return; }
    const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); setTimeout(faz, 120); } }, { threshold: limiar });
    o.observe(alvo); aoSair(() => o.disconnect());
  };
  // número que sobe até o valor
  const sobe = (no, ate, ms = 900) => {
    if (calmo) { no.textContent = ate; return; }
    const de = Number(no.textContent) || 0, t0 = performance.now();
    const passo = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); no.textContent = Math.round(de + (ate - de) * e); if (k < 1 && no.isConnected) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  };
  const sobeTodos = (raiz) => $$('[data-sobe]', raiz).forEach((n) => { n.textContent = '0'; sobe(n, Number(n.dataset.sobe)); });
  // quem vai subir quando aparecer na tela já fica em zero desde o começo (sem mostrar o valor, zerar e subir de novo)
  const esperaSobe = (raiz) => { if (!calmo) $$('[data-sobe]', raiz).forEach((n) => { n.textContent = '0'; }); };
  const chipsDe = (t) => '<p class="pz-info">' + (t.nivel ? '<span class="pz-chip pz-nivel" data-n="' + t.nivel[0] + '"><i></i><i></i><i></i>' + t.nivel[1] + '</span>' : '') + (t.q ? '<span class="pz-chip">' + IC.q + t.q + '</span>' : '') + '<span class="pz-chip">' + IC.t + t.tempo + '</span></p>';
  const botoesDe = (t, i) => '<button type="button" class="pz-feito" data-feito="' + i + '" aria-pressed="' + feitas.has(i) + '"><i>' + IC.ok + '</i><span>' + (feitas.has(i) ? 'Feita' : 'Marcar como feita') + '</span></button>'
    + '<button type="button" class="pz-tecla ' + (t.casa ? '' : 'pz-tecla-mat ') + 'pz-tecla-g"' + (feitas.has(i) ? ' disabled' : '') + '>' + t.acao + '</button>';
  const cabPlano = (id, extra = '') => '<header class="pz-cab op-cab"><div><h2 id="' + id + '">Plano de hoje</h2><p class="pz-sub">Primeiro a sua revisão, depois o que mais cai na Unesp.</p></div>'
    + '<div class="op-cab-d">' + extra + '<p class="pz-plano-conta" aria-live="polite"><b data-conta>' + feitas.size + '</b> de ' + NT + ' feitas</p></div></header>';
  const poeConta = () => $$('[data-conta]', palcoOp).forEach((n) => { n.textContent = feitas.size; });
  const proximaAberta = (de) => { for (let k = 1; k <= NT; k++) { const j = (de + k) % NT; if (!feitas.has(j)) return j; } return -1; };
  // o seletor de período (7 dias, 30 dias, Tudo), igual ao das rodadas anteriores
  const seletorPeriodo = (ao) => {
    const s = el('div', 'pz-seg', '<i class="pz-seg-fundo" aria-hidden="true"></i><button type="button" data-p="7" aria-pressed="false">7 dias</button><button type="button" data-p="30" aria-pressed="true">30 dias</button><button type="button" data-p="tudo" aria-pressed="false">Tudo</button>');
    s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Período');
    const fundo = $('.pz-seg-fundo', s);
    const move = () => { const b = $('button[aria-pressed="true"]', s); if (!b.offsetWidth) return; fundo.style.width = b.offsetWidth + 'px'; fundo.style.transform = 'translateX(' + b.offsetLeft + 'px)'; };
    $$('button', s).forEach((b) => b.addEventListener('click', () => { $$('button', s).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); move(); ao(b.dataset.p); }));
    requestAnimationFrame(move); if (document.fonts && document.fonts.ready) document.fonts.ready.then(move);
    addEventListener('resize', move); aoSair(() => removeEventListener('resize', move));
    return s;
  };
  const SUB_PREP = 'Quantos dos temas que mais caem na Unesp você já treinou: pelo menos 5 questões e 60% de acerto em cada um.';
  const OP = {};
