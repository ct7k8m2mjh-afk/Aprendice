// Início mais profissional: proposta do Aaron (15/12/2026). Dados de exemplo iguais aos do "antes". Não é o site.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement;
  const pz = $('.pz');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* tema: botões Dia e Noite da casca, e a página de aprovação troca por fora */
  const seg = $('.tema-seg');
  const mudarTema = (t) => {
    const escuro = t === 'escuro' || t === 'dark' || t === 'noite';
    raiz.setAttribute('data-theme', escuro ? 'dark' : 'light');
    if (seg) $$('button', seg).forEach((b, i) => b.setAttribute('aria-pressed', String(i === (escuro ? 1 : 0))));
  };
  if (seg) $$('button', seg).forEach((b, i) => b.addEventListener('click', () => mudarTema(i ? 'escuro' : 'claro')));
  if (location.hash === '#noite') mudarTema('escuro');
  document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) e.preventDefault(); });

  /* cartão da prova: os anos lisos do site, com a pílula lima que desliza; o cartão cresce com a prova do ano */
  const trilho = $('#pz-anos'), area = $('#pz-anos-area'), pilula = $('.in2-anos2-pilula', trilho);
  const poePilula = (b) => {
    if (!b) { pilula.style.opacity = '0'; return; }
    Object.assign(pilula.style, { left: b.offsetLeft + 'px', top: b.offsetTop + 'px', width: b.offsetWidth + 'px', height: b.offsetHeight + 'px', opacity: '1' });
  };
  let fechaAnos = 0;
  [2026, 2025, 2024, 2023, 2022, 2021, 2020].forEach((ano) => {
    const b = el('button', 'in2-anos2-ano', String(ano));
    b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'pz-anos-area');
    b.addEventListener('click', () => {
      const abrir = !b.classList.contains('on');
      $$('.in2-anos2-ano', trilho).forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-expanded', 'false'); });
      clearTimeout(fechaAnos); area.classList.remove('assentada');
      if (!abrir) {
        poePilula(null); area.style.height = area.offsetHeight + 'px'; area.inert = true;
        requestAnimationFrame(() => { area.style.height = '0px'; });
        fechaAnos = setTimeout(() => { area.innerHTML = ''; }, calmo ? 0 : 520);
        return;
      }
      b.classList.add('on'); b.setAttribute('aria-expanded', 'true'); poePilula(b);
      area.innerHTML = '<div class="in2-anos2-dentro"><ul class="in2-anos2-provas"><li style="--k:0"><a class="in2-anos2-prova" href="#/"><span><b>Unesp ' + ano + '</b><small>1ª fase, 90 questões</small></span><i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg></i></a></li></ul></div>';
      area.inert = false; area.style.height = area.firstChild.offsetHeight + 'px';
      fechaAnos = setTimeout(() => area.classList.add('assentada'), calmo ? 0 : 520);
    });
    trilho.appendChild(b);
  });
  addEventListener('resize', () => poePilula($('.in2-anos2-ano.on', trilho)));

  /* objetos do cartão acompanham o mouse, cada um na sua profundidade */
  const ingresso = $('.in2-ingresso'), objetos = $$('.pz-mo');
  if (ingresso && !calmo) {
    let quadro = 0;
    ingresso.addEventListener('pointermove', (e) => {
      if (quadro) return;
      quadro = requestAnimationFrame(() => {
        quadro = 0;
        const r = ingresso.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        objetos.forEach((o) => { const z = +o.dataset.z; o.style.transition = 'transform .12s linear'; o.style.transform = `translate(${(-x * z * 22).toFixed(1)}px, ${(-y * z * 9).toFixed(1)}px)`; });
      });
    });
    ingresso.addEventListener('pointerleave', () => objetos.forEach((o) => { o.style.transition = ''; o.style.transform = ''; }));
  }

  /* data da prova: informar, ver quantos dias faltam, trocar */
  const canhoto = $('.pz-canhoto'), caln = $('#pz-cal-n'), dv = $('#pz-data-v'), ds = $('#pz-data-s'), dbt = $('#pz-data-bt'), form = $('#pz-data-form'), campo = $('#pz-data-campo');
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  campo.min = iso(hoje);
  { const teto = new Date(hoje); teto.setFullYear(teto.getFullYear() + 5); campo.max = iso(teto); }
  const selo = $('#pz-data-selo');
  const editar = (sim) => { const tem = canhoto.classList.contains('com-data'); form.hidden = !sim; dbt.hidden = sim; dv.hidden = sim; ds.hidden = sim || !tem; selo.hidden = sim || !tem; canhoto.classList.toggle('editando', sim); (sim ? campo : dbt).focus(); };
  dbt.addEventListener('click', () => editar(true));
  $('#pz-data-cancela').addEventListener('click', () => editar(false));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!campo.value) return;
    const [a, m, d] = campo.value.split('-').map(Number), dia = new Date(a, m - 1, d);
    const faltam = Math.round((dia - hoje) / 864e5);
    if (faltam < 0 || campo.validity.rangeOverflow) return;
    canhoto.classList.add('com-data');
    // como no site: semanas até a prova; dias quando faltam 3 semanas ou menos
    const emSemanas = faltam > 21, n = emSemanas ? Math.round(faltam / 7) : faltam;
    dv.textContent = faltam === 0 ? 'é hoje' : String(n); dv.classList.toggle('num', faltam > 0);
    caln.textContent = faltam === 0 ? 'hoje' : String(n); caln.classList.remove('pz-cal-vazio'); caln.classList.toggle('txt', faltam === 0);
    ds.textContent = (faltam === 0 ? '' : (emSemanas ? 'semanas' : n === 1 ? 'dia' : 'dias') + ' para a prova, ') + 'em ' + dia.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 de /, '1º de ');
    dbt.textContent = 'Trocar a data';
    editar(false);
  });

  /* continue de onde parou: 18 bolinhas, 6 feitas, a 7ª é a da vez */
  const cb = $('#pz-cont-bolhas');
  for (let i = 1; i <= 18; i++) cb.appendChild(el('li', i < 7 ? 'f' : i === 7 ? 'a' : ''));

  /* plano de hoje: marcar como feito */
  const pinos = $$('.pz-plano-pinos i'), conta = $('#pz-plano-n');
  $$('.pz-feito').forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    const t = b.closest('.pz-tarefa'); b.setAttribute('aria-pressed', String(on)); t.classList.toggle('feita', on); $('.pz-tecla', t).disabled = on;
    $('span', b).textContent = on ? 'Feita' : 'Marcar como feita';
    const n = $$('.pz-feito[aria-pressed="true"]').length;
    pinos.forEach((p, i) => p.classList.toggle('f', i < n)); conta.textContent = n + ' de ' + pinos.length;
  }));

  /* plano de hoje: uma caixa inteira por tarefa; passa arrastando, pelas setas, pelos pontos ou rolando de lado */
  const carro = $('#pz-trilho'), tarefas = $$('.pz-tarefa', carro), pontos = $('#pz-pontos'), ant = $('#pz-carro-ant'), prox = $('#pz-carro-prox');
  let atual = -1;
  const ultimo = tarefas.length - 1;
  const passo = () => (tarefas.length > 1 ? tarefas[1].offsetLeft - tarefas[0].offsetLeft : 1);
  const limita = (i) => Math.max(0, Math.min(ultimo, i));
  // enquanto a rolagem suave não termina, dois toques seguidos contam a partir de onde ela vai parar
  let destino = null, soltaDestino = 0;
  const base = () => (destino == null ? atual : destino);
  const irPara = (i) => {
    destino = limita(i); clearTimeout(soltaDestino); soltaDestino = setTimeout(() => { destino = null; }, 700);
    carro.scrollTo({ left: destino * passo(), behavior: calmo ? 'auto' : 'smooth' });
  };
  const voz = $('#pz-carro-voz');
  tarefas.forEach((t, i) => {
    const nome = ($('.pz-mat', t) || { textContent: 'Revisão' }).textContent;
    t.setAttribute('aria-label', (i + 1) + ' de ' + tarefas.length + ': ' + nome);
    const p = el('button'); p.type = 'button'; p.setAttribute('aria-label', 'Ir para a tarefa ' + (i + 1) + ' de ' + tarefas.length + ': ' + nome);
    p.addEventListener('click', () => irPara(i)); pontos.appendChild(p);
  });
  const marcaAtual = () => {
    const i = limita(Math.round(carro.scrollLeft / passo()));
    if (i === atual) return; atual = i;
    // quem estava com o foco numa tarefa que saiu de cena continua na tarefa que entrou
    const foco = document.activeElement, saiu = tarefas.some((t, k) => k !== i && t.contains(foco));
    tarefas.forEach((t, k) => { t.inert = k !== i; });
    if (saiu) { const alvo = $('.pz-tecla:not(:disabled)', tarefas[i]) || $('.pz-feito', tarefas[i]); if (alvo) alvo.focus({ preventScroll: true }); }
    $$('button', pontos).forEach((p, k) => p.setAttribute('aria-current', String(k === i)));
    ant.disabled = i === 0; prox.disabled = i === ultimo;
    if (voz && voz.dataset.pronto) voz.textContent = 'Tarefa ' + tarefas[i].getAttribute('aria-label');
    if (voz) voz.dataset.pronto = '1';
  };
  let rolando = 0;
  carro.addEventListener('scroll', () => { if (!rolando) rolando = requestAnimationFrame(() => { rolando = 0; marcaAtual(); }); });
  ant.addEventListener('click', () => irPara(base() - 1)); prox.addEventListener('click', () => irPara(base() + 1));
  const porTecla = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); irPara(base() + (e.key === 'ArrowRight' ? 1 : -1));
  };
  $('.pz-carro').addEventListener('keydown', porTecla); pontos.addEventListener('keydown', porTecla);
  let arrasto = null;
  carro.addEventListener('dragstart', (e) => e.preventDefault());
  carro.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button, a')) return;
    arrasto = { x: e.clientX, s: carro.scrollLeft, i: atual, moveu: false };
  });
  addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const dx = e.clientX - arrasto.x;
    if (!arrasto.moveu && Math.abs(dx) > 6) { arrasto.moveu = true; carro.classList.add('arrastando'); }
    if (arrasto.moveu) carro.scrollLeft = arrasto.s - dx;
  });
  const solta = (e) => {
    if (!arrasto) return;
    const a = arrasto; arrasto = null;
    if (!a.moveu) return;
    // gesto cancelado pelo navegador não conta: volta para a tarefa de onde saiu
    const dx = e.type === 'pointercancel' ? 0 : e.clientX - a.x, alvo = limita(a.i + (dx < -70 ? 1 : dx > 70 ? -1 : 0));
    carro.scrollTo({ left: alvo * passo(), behavior: calmo ? 'auto' : 'smooth' });
    setTimeout(() => carro.classList.remove('arrastando'), calmo ? 0 : 420);
  };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  addEventListener('resize', () => { carro.scrollLeft = Math.max(0, atual) * passo(); });
  marcaAtual();

  /* meta da semana, opção 1: barras finas por dia e a linha do ritmo que falta */
  const DIAS = [['seg', 22], ['ter', 18], ['qua', 25], ['hoje', 27], ['sex', null], ['sáb', null], ['dom', null]];
  const barras = $('#pz-barras'), ALT = 104, TETO = 30;
  DIAS.forEach(([dia, n]) => {
    const d = el('div', 'pz-bd' + (dia === 'hoje' ? ' hoje' : '') + (n == null ? ' falta' : ''));
    d.innerHTML = (n == null ? '' : '<b>' + n + '</b><i style="--h:' + Math.round(n / TETO * ALT) + 'px"></i>') + '<span>' + dia + '</span>';
    barras.appendChild(d);
  });
  const ritmo = el('div', 'pz-ritmo', '<em>20 por dia</em>'); ritmo.style.setProperty('--r', Math.round(20 / TETO * ALT) + 'px');
  barras.appendChild(ritmo);
  /* meta da semana, opção 2: uma faixa só, somando os dias até a meta de 150 */
  const faixa = $('#pz-faixa'), leg = $('#pz-faixa-leg');
  DIAS.filter((d) => d[1] != null).concat([['faltam', 58]]).forEach(([dia, n]) => {
    const cls = dia === 'hoje' ? 'hoje' : dia === 'faltam' ? 'resto' : '';
    const i = el('i', cls); i.style.setProperty('--n', n); faixa.appendChild(i);
    const s = el('span', cls, '<b>' + n + '</b>' + dia); s.style.setProperty('--n', n); leg.appendChild(s);
  });

  /* seu desempenho: por período */
  const MATS = [['mat', 'Matemática'], ['por', 'Português'], ['qui', 'Química'], ['bio', 'Biologia'], ['fis', 'Física'], ['his', 'História']];
  const DES = {
    7: { nota: 'uns 6 por dia', q: [[14, 8], [9, 7], [8, 4], [10, 8], [4, 1], [0, 0]] },
    30: { nota: '+45 nesta semana', q: [[60, 36], [38, 31], [30, 16], [45, 33], [14, 4], [12, 12]] },
    tudo: { nota: '+45 nesta semana', q: [[120, 70], [84, 67], [66, 36], [92, 65], [28, 9], [22, 20]] },
  };
  const lista = $('#pz-mats');
  const linhas = MATS.map(([id, nome]) => {
    const li = el('li', `pz-mat-l m-${id}`, `<img src="pro/ic-${id}.webp" alt=""><span class="n">${nome}</span><span class="pz-barra"><i></i></span><b></b><small></small>`);
    lista.appendChild(li); return li;
  });
  const periodo = (p) => {
    const d = DES[p]; let tq = 0, tc = 0;
    d.q.forEach(([q, c], i) => {
      const li = linhas[i], pc = q ? Math.round(c / q * 100) : 0; tq += q; tc += c;
      li.classList.toggle('vazia', !q);
      $('i', li).style.setProperty('--v', pc + '%');
      $('b', li).textContent = q ? pc + '%' : '';
      $('small', li).textContent = q ? `${c} de ${q} certas` : 'sem questões';
      li.setAttribute('aria-label', q ? `${MATS[i][1]}: ${pc}% de acerto, ${c} de ${q} certas` : `${MATS[i][1]}: sem questões no período`);
    });
    $('#pz-n-feitas').textContent = tq; $('#pz-n-acerto').textContent = Math.round(tc / tq * 100);
    $('#pz-n-certas').textContent = `${tc} certas`; $('#pz-n-semana').textContent = d.nota;
  };
  const segP = $('#pz-periodo'), fundo = $('.pz-seg-fundo', segP);
  const moveFundo = () => { const b = $('button[aria-pressed="true"]', segP); fundo.style.width = b.offsetWidth + 'px'; fundo.style.transform = `translateX(${b.offsetLeft}px)`; };
  $$('button', segP).forEach((b) => b.addEventListener('click', () => {
    $$('button', segP).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); moveFundo(); periodo(b.dataset.p);
  }));
  periodo('30');

  /* preparação: cartão-resposta com uma bolinha por tema */
  const PREP = [['mat', 'Matemática', 9, 12], ['por', 'Português', 8, 10], ['qui', 'Química', 5, 9], ['bio', 'Biologia', 7, 10], ['fis', 'Física', 3, 8], ['his', 'História', 4, 7], ['geo', 'Geografia', 4, 7], ['ing', 'Inglês', 3, 4], ['fs', 'Filosofia e Sociologia', 2, 5]];
  const gab = $('#pz-gabarito'), faltas = $('#pz-faltas'), porId = {};
  PREP.forEach(([id, nome, ok, total]) => {
    const l = el('div', `pz-gab-l m-${id}`, `<img src="pro/ic-${id}.webp" alt=""><span class="n">${nome}</span><ol class="pz-bolhas" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<li${i < ok ? ' class="f"' : ''}></li>`).join('')}</ol><b>${ok} <span>de ${total}</span></b>`);
    l.setAttribute('role', 'listitem'); l.setAttribute('aria-label', `${nome}: ${ok} de ${total} temas treinados`);
    gab.appendChild(l); porId[id] = l;
  });
  [...PREP].sort((a, b) => a[2] / a[3] - b[2] / b[3]).slice(0, 3).forEach(([id, nome, ok, total]) => {
    const li = el('li', `pz-falta m-${id}`, `<img src="pro/ic-${id}.webp" alt=""><div><b class="pz-mat">${nome}</b><span>${ok} de ${total} temas, faltam ${total - ok}</span></div><button type="button" class="pz-tecla pz-tecla-mat pz-tecla-p">Treinar</button>`);
    const luz = (on) => porId[id].classList.toggle('luz', on);
    li.addEventListener('pointerenter', () => luz(true)); li.addEventListener('pointerleave', () => luz(false));
    li.addEventListener('focusin', () => luz(true)); li.addEventListener('focusout', () => luz(false));
    faltas.appendChild(li);
  });

  /* opções para o Aaron escolher (a página de aprovação troca por fora) */
  const OPC = { cal: ['a', 'b'], cont: ['seta', 'play', 'mao'], fis: ['tomada', 'ima', 'pendulo', 'telescopio'], qui: ['balanca', 'tubos', 'molecula', 'cristal'], graf: ['barras', 'trilha'] };
  const poe = {
    cal: (v) => { $('#pz-cal-img').src = 'pro/cal-' + v + '.webp'; },
    cont: (v) => $$('.pz-ir').forEach((b) => { b.hidden = b.dataset.cont !== v; }),
    fis: (v) => { $('#pz-ic-fis').src = 'pro/' + v + '.webp'; },
    qui: (v) => { $('#pz-ic-qui').src = 'pro/' + v + '.webp'; },
    graf: (v) => $$('.pz-graf').forEach((g) => { g.hidden = g.dataset.graf !== v; }),
  };
  const opcao = (k, v) => { if (!OPC[k] || !OPC[k].includes(v)) return false; pz.dataset[k] = v; poe[k](v); return true; };
  Object.keys(OPC).forEach((k) => opcao(k, OPC[k][0]));
  const BLOCO = { cal: '.pz-canhoto', cont: '.pz-cont', fis: '.pz-carro', qui: '.pz-carro', graf: '.pz-graf:not([hidden])' };
  const SLIDE = { fis: 1, qui: 2 };
  // onde fica o bloco de cada opção (para a página de aprovação rolar até ele); nos ícones, passa o plano para a matéria
  const mostra = (k) => {
    if (k in SLIDE) carro.scrollTo({ left: SLIDE[k] * passo(), behavior: 'auto' });
    const e = $(BLOCO[k]); if (!e) return null;
    const r = (k === 'graf' ? e.closest('section, article, .pz-cartao') || e : e).getBoundingClientRect();
    return { topo: r.top + scrollY, altura: r.height };
  };
  window.ed = { mudarTema, opcao, mostra, lista: OPC, opcoes: () => Object.fromEntries(Object.keys(OPC).map((k) => [k, pz.dataset[k]])) };

  /* entrada única: barras, pilares e anel enchem uma vez */
  const pronto = () => { pz.classList.add('pz-pronto'); moveFundo(); };
  if (calmo) pronto(); else requestAnimationFrame(() => setTimeout(pronto, 120));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveFundo);
  addEventListener('resize', moveFundo);
})();
