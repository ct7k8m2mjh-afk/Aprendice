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
  window.ed = { mudarTema };
  if (seg) $$('button', seg).forEach((b, i) => b.addEventListener('click', () => mudarTema(i ? 'escuro' : 'claro')));
  if (location.hash === '#noite') mudarTema('escuro');
  $$('a[href^="#/"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  /* cartão da prova: anos que afundam como teclas e mostram a prova do ano */
  const trilho = $('#pz-anos'), area = $('#pz-anos-area');
  [2026, 2025, 2024, 2023, 2022, 2021, 2020].forEach((ano) => {
    const b = el('button', 'pz-ano', String(ano));
    b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'pz-anos-area');
    b.addEventListener('click', () => {
      const abrir = b.getAttribute('aria-expanded') !== 'true';
      $$('.pz-ano', trilho).forEach((x) => x.setAttribute('aria-expanded', 'false'));
      area.hidden = !abrir; area.innerHTML = '';
      if (!abrir) return;
      b.setAttribute('aria-expanded', 'true');
      const c = el('div', 'pz-prova', `<div><b>Unesp ${ano}, 1ª fase</b><small>90 questões, com cronômetro e resultado por matéria</small></div><button type="button" class="pz-tecla pz-tecla-p">Fazer este simulado</button>`);
      area.appendChild(c);
    });
    trilho.appendChild(b);
  });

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
  const canhoto = $('.pz-canhoto'), dv = $('#pz-data-v'), ds = $('#pz-data-s'), dbt = $('#pz-data-bt'), form = $('#pz-data-form'), campo = $('#pz-data-campo');
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  campo.min = iso(hoje);
  const selo = $('#pz-data-selo');
  const editar = (sim) => { const tem = canhoto.classList.contains('com-data'); form.hidden = !sim; dbt.hidden = sim; dv.hidden = sim; ds.hidden = sim || !tem; selo.hidden = sim || !tem; canhoto.classList.toggle('editando', sim); (sim ? campo : dbt).focus(); };
  dbt.addEventListener('click', () => editar(true));
  $('#pz-data-cancela').addEventListener('click', () => editar(false));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!campo.value) return;
    const [a, m, d] = campo.value.split('-').map(Number), dia = new Date(a, m - 1, d);
    const faltam = Math.round((dia - hoje) / 864e5);
    if (faltam < 0) return;
    canhoto.classList.add('com-data');
    // como no site: semanas até a prova; dias quando faltam 3 semanas ou menos
    const emSemanas = faltam > 21, n = emSemanas ? Math.round(faltam / 7) : faltam;
    dv.textContent = faltam === 0 ? 'é hoje' : String(n); dv.classList.toggle('num', faltam > 0);
    ds.textContent = (faltam === 0 ? '' : (emSemanas ? 'semanas' : n === 1 ? 'dia' : 'dias') + ' para a prova, ') + 'em ' + dia.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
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
    const n = $$('.pz-feito[aria-pressed="true"]').length;
    pinos.forEach((p, i) => p.classList.toggle('f', i < n)); conta.textContent = `${n} de 3`;
  }));

  /* meta da semana: pilares por dia */
  const semana = $('#pz-semana'), ALT = 96, TETO = 30;
  [['seg', 22], ['ter', 18], ['qua', 25], ['hoje', 27], ['sex', null], ['sáb', null], ['dom', null]].forEach(([dia, n]) => {
    const d = el('div', 'pz-dia' + (dia === 'hoje' ? ' hoje' : '') + (n == null ? ' falta' : ''));
    d.style.setProperty('--h', Math.round((n == null ? 20 : n) / TETO * ALT) + 'px');
    d.innerHTML = `${n == null ? '' : `<b>${n}</b>`}<i></i><span>${dia}</span>`;
    semana.appendChild(d);
  });
  const ritmo = el('div', 'pz-ritmo', '<em>20 por dia</em>'); ritmo.style.setProperty('--r', Math.round(20 / TETO * ALT) + 'px');
  semana.appendChild(ritmo);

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

  /* entrada única: barras, pilares e anel enchem uma vez */
  const pronto = () => { pz.classList.add('pz-pronto'); moveFundo(); };
  if (calmo) pronto(); else requestAnimationFrame(() => setTimeout(pronto, 120));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveFundo);
  addEventListener('resize', moveFundo);
})();
