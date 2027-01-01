// Início mais profissional: proposta do Aaron (15/12/2026; rodada 3 em 16/12/2026). Dados de exemplo iguais aos do "antes". Não é o site.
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

  /* plano de hoje: as tarefas passam sozinhas (pedido do Aaron, 16/12/2026).
     Para: no botão de pausar, com o foco do teclado na tarefa, nas abas ou nas setas, com o mouse em cima de um botão da tarefa e enquanto se arrasta.
     A troca automática nunca tira o foco do teclado de onde está. */
  const plano = $('.pz-plano'), carro = $('#pz-carro'), palco = $('#pz-trilho'), tarefas = $$('.pz-tarefa', palco), abas = $('#pz-pontos');
  const ant = $('#pz-carro-ant'), prox = $('#pz-carro-prox'), pausa = $('#pz-pausa'), veu = $('#pz-plano-veu'), voz = $('#pz-carro-voz');
  const N = tarefas.length, DUR = 6000, mod = (i) => ((i % N) + N) % N;
  let atual = 0, prog = 0;
  const daMateria = (t) => [...t.classList].find((c) => c === 'pz-da-casa' || c.startsWith('m-')) || '';
  const botoes = tarefas.map((t, i) => {
    const c = daMateria(t), nome = t.dataset.nome;
    t.setAttribute('aria-label', (i + 1) + ' de ' + N + ': ' + nome);
    veu.appendChild(el('i', c));
    const b = el('button', 'pz-aba ' + c, '<span class="pz-aba-fio"><i></i></span><img class="pz-aba-ic" src="' + $('img', t).getAttribute('src') + '" alt="" draggable="false"><span class="pz-aba-tx"><b>' + nome + '</b> <small>' + t.dataset.sub + '</small></span><span class="pz-aba-ok"><svg viewBox="0 0 16 16" aria-hidden="true"><use href="#pz-i-ok"/></svg></span>');
    b.type = 'button'; b.setAttribute('aria-label', nome + ' ' + t.dataset.sub + ', tarefa ' + (i + 1) + ' de ' + N);
    b.addEventListener('click', () => irPara(i, true));
    abas.appendChild(b); return b;
  });
  const pinta = () => {
    tarefas.forEach((t, k) => { const p = mod(k - atual); t.dataset.pos = p; t.inert = p !== 0; });
    botoes.forEach((b, k) => { b.setAttribute('aria-current', String(k === atual)); b.classList.toggle('passou', k < atual); b.style.setProperty('--prog', k === atual ? prog.toFixed(4) : '0'); });
    $$('i', veu).forEach((v, k) => v.classList.toggle('on', k === atual));
  };
  const semAnimar = (t, faz) => { t.style.transition = 'none'; faz(); void t.offsetWidth; t.style.transition = ''; };
  const irPara = (i, porMim) => {
    const novo = mod(i), velho = atual; prog = 0;
    if (novo === velho) { pinta(); return; }
    const foco = document.activeElement, saiu = tarefas[velho].contains(foco), nasAbas = abas.contains(foco);
    const frente = novo === mod(velho + 1), tras = novo === mod(velho - 1), desenho = pz.dataset.plano;
    const salto = !calmo && desenho === 'vitrine' && !frente && !tras;
    tarefas.forEach((t) => t.classList.remove('pz-sai', 'pz-entra'));
    if (salto) palco.classList.add('pz-seco');
    if (!calmo && desenho === 'pilha') { if (frente) tarefas[velho].classList.add('pz-sai'); else tarefas[novo].classList.add('pz-entra'); }
    // na vitrine, a tarefa escondida entra pelo lado certo, sem atravessar o palco
    if (!calmo && desenho === 'vitrine' && (frente || tras)) { const e = tarefas[mod(velho + 2)]; semAnimar(e, () => e.classList.toggle('pz-esq', tras)); }
    atual = novo; pinta();
    if (desenho === 'vitrine') tarefas[mod(novo + 2)].classList.toggle('pz-esq', frente);
    if (salto) { void palco.offsetWidth; palco.classList.remove('pz-seco', 'pz-surge'); void palco.offsetWidth; palco.classList.add('pz-surge'); }
    // quem estava com o foco na tarefa que saiu continua na tarefa que entrou
    if (porMim && saiu) { const alvo = $('.pz-tecla:not(:disabled)', tarefas[novo]) || $('.pz-feito', tarefas[novo]); if (alvo) alvo.focus({ preventScroll: true }); }
    if (porMim && nasAbas) botoes[novo].focus({ preventScroll: true });
    if (porMim && voz) voz.textContent = 'Tarefa ' + tarefas[novo].getAttribute('aria-label');
  };
  ant.addEventListener('click', () => irPara(atual - 1, true)); prox.addEventListener('click', () => irPara(atual + 1, true));
  const porTecla = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); irPara(atual + (e.key === 'ArrowRight' ? 1 : -1), true);
  };
  carro.addEventListener('keydown', porTecla); abas.addEventListener('keydown', porTecla);

  // o tempo de cada tarefa: enche a barra (ou a pílula) e passa para a próxima
  let pausado = calmo, noBotao = false, comFoco = false, arrastando = false, seguraAte = 0, ultimoQuadro = 0;
  const poePausa = (sim) => { pausado = sim; plano.classList.toggle('pausado', sim); pausa.setAttribute('aria-label', sim ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'); };
  poePausa(pausado);
  pausa.addEventListener('click', () => poePausa(!pausado));
  palco.addEventListener('pointerover', (e) => { noBotao = !!e.target.closest('button'); });
  palco.addEventListener('pointerleave', () => { noBotao = false; });
  const vejaFoco = () => { const f = document.activeElement; comFoco = !!f && (carro.contains(f) || abas.contains(f)) && f.matches(':focus-visible'); };
  plano.addEventListener('focusin', vejaFoco); plano.addEventListener('focusout', () => setTimeout(vejaFoco, 0));
  const quadro = (agora) => {
    const dt = Math.min(120, agora - ultimoQuadro); ultimoQuadro = agora;
    if (!(pausado || noBotao || comFoco || arrastando || agora < seguraAte)) {
      prog += dt / DUR;
      if (prog >= 1) irPara(atual + 1, false); else botoes[atual].style.setProperty('--prog', prog.toFixed(4));
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame((t) => { ultimoQuadro = t; requestAnimationFrame(quadro); });

  // arrastar de lado também passa; na vitrine, clicar numa vizinha traz ela para o meio
  let arrasto = null;
  palco.addEventListener('dragstart', (e) => e.preventDefault());
  palco.addEventListener('pointerdown', (e) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('button, a')) return;
    arrasto = { x: e.clientX, moveu: false };
  });
  addEventListener('pointermove', (e) => {
    if (!arrasto) return;
    const dx = e.clientX - arrasto.x;
    if (!arrasto.moveu && Math.abs(dx) > 6) { arrasto.moveu = true; arrastando = true; palco.classList.add('arrastando'); }
    if (arrasto.moveu) palco.style.setProperty('--dx', Math.round(dx * .6) + 'px');
  });
  const solta = (e) => {
    if (!arrasto) return;
    const a = arrasto; arrasto = null; arrastando = false;
    palco.classList.remove('arrastando'); palco.style.removeProperty('--dx');
    if (e.type === 'pointercancel') return;
    if (!a.moveu) {
      if (pz.dataset.plano !== 'vitrine') return;
      const r = palco.getBoundingClientRect(), f = (e.clientX - r.left) / r.width;
      if (f < .13) irPara(atual - 1, true); else if (f > .87) irPara(atual + 1, true);
      return;
    }
    const dx = e.clientX - a.x;
    if (dx < -70) irPara(atual + 1, true); else if (dx > 70) irPara(atual - 1, true);
  };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);

  /* plano de hoje: marcar como feito */
  const pinos = $$('.pz-plano-pinos i'), conta = $('#pz-plano-n');
  $$('.pz-feito').forEach((b) => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    const t = b.closest('.pz-tarefa'); b.setAttribute('aria-pressed', String(on)); t.classList.toggle('feita', on); $('.pz-tecla', t).disabled = on;
    $('span', b).textContent = on ? 'Feita' : 'Marcar como feita';
    botoes[tarefas.indexOf(t)].classList.toggle('feita', on);
    const n = $$('.pz-feito[aria-pressed="true"]').length;
    pinos.forEach((p, i) => p.classList.toggle('f', i < n)); conta.textContent = n + ' de ' + pinos.length;
  }));
  pinta();

  /* meta da semana: quatro gráficos para o Aaron escolher (rodada 3). Os mesmos números em todos: 22, 18, 25 e 27 por dia; 92 de 150. */
  const DIAS = [['seg', 22], ['ter', 18], ['qua', 25], ['hoje', 27], ['sex', null], ['sáb', null], ['dom', null]];
  const META = 150, FEITO = 92, RITMO = 20, FALTA_DIA = (META - FEITO) / 3;
  const NOME = { seg: 'segunda', ter: 'terça', qua: 'quarta', hoje: 'hoje', sex: 'sexta', 'sáb': 'sábado', dom: 'domingo' };

  /* 1, arco: cada pedaço do arco é um dia; o que falta fica marcado no trilho */
  {
    const arco = $('#pz-arco'), dias = $('#pz-dias'), cx = 170, cy = 170, r = 140;
    const pt = (f, rr = r) => { const a = Math.PI * (1 - f); return (cx + rr * Math.cos(a)).toFixed(2) + ' ' + (cy - rr * Math.sin(a)).toFixed(2); };
    const arc = (a, b, rr = r) => 'M' + pt(a, rr) + ' A' + rr + ' ' + rr + ' 0 0 1 ' + pt(b, rr);
    let soma = 0, segs = '', fios = '', cortes = '';
    DIAS.forEach(([d, n], i) => {
      const a = soma / META; soma += n == null ? FALTA_DIA : n; const b = soma / META;
      if (n != null) { segs += '<path class="pz-arco-seg' + (d === 'hoje' ? ' hoje' : '') + '" data-d="' + i + '" style="--i:' + i + '" pathLength="1" d="' + arc(a, b) + '"/>'; fios += '<path class="pz-arco-seg-f" data-d="' + i + '" style="--i:' + i + '" pathLength="1" d="' + arc(a, b) + '"/>'; }
      if (i < 6 && d !== 'hoje') cortes += '<path class="pz-arco-corte" d="M' + pt(b, r - 17) + ' L' + pt(b, r + 17) + '"/>';
    });
    const [x0, y0] = pt(0).split(' '), [x1, y1] = pt(FEITO / META).split(' ');
    arco.innerHTML = '<svg viewBox="0 0 340 188" aria-hidden="true"><path class="pz-arco-beira" d="' + arc(0, 1) + '"/><path class="pz-arco-trilho" d="' + arc(0, 1) + '"/>'
      + '<circle class="pz-arco-ponta-f" cx="' + x0 + '" cy="' + y0 + '" r="16.5"/><circle class="pz-arco-ponta-f hoje" cx="' + x1 + '" cy="' + y1 + '" r="16.5"/>' + fios
      + '<circle class="pz-arco-ponta" cx="' + x0 + '" cy="' + y0 + '" r="15"/><circle class="pz-arco-ponta hoje" cx="' + x1 + '" cy="' + y1 + '" r="15"/>' + segs + cortes
      + '<path class="pz-arco-brilho" pathLength="1" d="' + arc(.012, FEITO / META - .006, r + 8) + '"/><circle class="pz-arco-no" cx="' + x1 + '" cy="' + y1 + '" r="5.5"/></svg>'
      + '<div class="pz-arco-meio"><b>' + FEITO + '</b><span>de ' + META + ' <em class="pz-pc">' + Math.round(FEITO / META * 100) + '%</em></span></div>'
      + '<span class="pz-arco-p pz-arco-p0">0</span><span class="pz-arco-p pz-arco-p1">' + META + '</span>';
    DIAS.forEach(([d, n], i) => {
      const li = el('li', (d === 'hoje' ? 'hoje' : '') + (n == null ? ' falta' : ''), '<b>' + (n == null ? RITMO : n) + '</b><span>' + d + '</span>');
      const seg = $$('[data-d="' + i + '"]', arco);
      if (seg.length) {
        const luz = (on) => { arco.classList.toggle('luz', on); seg.forEach((s) => s.classList.toggle('on', on)); };
        li.addEventListener('pointerenter', () => luz(true)); li.addEventListener('pointerleave', () => luz(false));
      }
      dias.appendChild(li);
    });
  }

  /* 2, tubos: um tubo de ensaio por dia; nos dias que faltam, o tracejado marca os 20 */
  {
    const tubos = $('#pz-tubos');
    DIAS.forEach(([d, n]) => {
      const falta = n == null, v = falta ? RITMO : n;
      tubos.appendChild(el('div', 'pz-tb' + (d === 'hoje' ? ' hoje' : '') + (falta ? ' falta' : ''), '<div class="pz-tubo" style="--h:' + (v * 5) + 'px">' + (falta ? '<em></em>' : '<i></i>') + '<b>' + v + '</b></div><span>' + d + '</span>'));
    });
  }

  /* 3, subida: a soma da semana; a linha cheia é o que foi feito e o tracejado, o caminho até a meta */
  {
    const sub = $('#pz-subida'), TOPO = 160;
    const soma = []; DIAS.reduce((s, [, n]) => { const t = s + (n == null ? FALTA_DIA : n); soma.push(Math.round(t)); return t; }, 0);
    const X = (i) => (i + .5) / 7 * 100, Y = (v) => 100 - v / TOPO * 100;
    // curva que nunca desce (as inclinações usam a média harmônica dos trechos vizinhos)
    const curva = (p) => {
      const n = p.length, dx = [], m = [], t = [];
      for (let i = 0; i < n - 1; i++) { dx[i] = p[i + 1][0] - p[i][0]; m[i] = (p[i + 1][1] - p[i][1]) / dx[i]; }
      t[0] = m[0]; t[n - 1] = m[n - 2];
      for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : 2 * m[i - 1] * m[i] / (m[i - 1] + m[i]);
      let d = '';
      for (let i = 0; i < n - 1; i++) d += ' C' + (p[i][0] + dx[i] / 3).toFixed(2) + ' ' + (p[i][1] + t[i] * dx[i] / 3).toFixed(2) + ' ' + (p[i + 1][0] - dx[i] / 3).toFixed(2) + ' ' + (p[i + 1][1] - t[i + 1] * dx[i] / 3).toFixed(2) + ' ' + p[i + 1][0].toFixed(2) + ' ' + p[i + 1][1].toFixed(2);
      return d;
    };
    const feitos = [[0, Y(0)]].concat(soma.slice(0, 4).map((v, i) => [X(i), Y(v)])), linha = 'M0 ' + Y(0).toFixed(2) + curva(feitos);
    const resto = 'M' + soma.slice(3).map((v, i) => X(i + 3).toFixed(2) + ' ' + Y(v).toFixed(2)).join(' L');
    let h = '<i class="pz-sb-g base" style="--v:0"><span>0</span></i><i class="pz-sb-g" style="--v:50"><span>50</span></i><i class="pz-sb-g" style="--v:100"><span>100</span></i><i class="pz-sb-g meta" style="--v:150"><span>150</span></i>'
      + '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pz-sb-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--g-hoje);stop-opacity:.75"/><stop offset="1" style="stop-color:var(--g-hoje);stop-opacity:.06"/></linearGradient></defs>'
      + '<path class="pz-sb-ch" d="' + linha + ' L' + X(3).toFixed(2) + ' 100 L0 100 Z"/><path class="pz-sb-p" d="' + resto + '"/><path class="pz-sb-l" d="' + linha + '"/></svg>';
    DIAS.forEach(([d, n], i) => {
      const falta = n == null, cls = 'pz-sb-col' + (d === 'hoje' ? ' hoje' : '') + (falta ? ' falta' : '') + (i === 6 ? ' fim' : '');
      const dica = falta ? NOME[d] + ': mais ' + (soma[i] - soma[i - 1]) + ', soma ' + soma[i] : NOME[d] + ': ' + n + ' no dia, soma ' + soma[i];
      h += '<div class="' + cls + '" style="--k:' + i + ';--y:' + (soma[i] / TOPO).toFixed(4) + '"><i class="pz-sb-pt"></i>' + (d === 'hoje' ? '<em class="pz-sb-v">' + soma[i] + '</em>' : '') + (i === 6 ? '<em class="pz-sb-m">meta</em>' : '') + '<span class="pz-sb-d">' + d + '</span><span class="pz-dica">' + dica + '</span></div>';
    });
    sub.innerHTML = '<div class="pz-sb-area">' + h + '</div>';
  }

  /* 4, bolinhas: 150 bolinhas, uma por questão da meta */
  {
    const folha = $('#pz-folha150'), ontem = FEITO - DIAS[3][1];
    let h = '';
    for (let i = 0; i < META; i++) h += '<i' + (i < ontem ? ' class="o"' : i < FEITO ? ' class="h"' : '') + ' style="--n:' + i + '"></i>';
    folha.innerHTML = h;
  }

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
  const OPC = { cal: ['b', 'a'], cont: ['mao', 'seta', 'play'], plano: ['abas', 'pilha', 'vitrine'], fis: ['tomada', 'ima', 'pendulo', 'telescopio'], qui: ['balanca', 'tubos', 'molecula', 'cristal'], graf: ['arco', 'tubos', 'subida', 'bolhas'] };
  const icone = (i, v) => { $('img', tarefas[i]).src = 'pro/' + v + '.webp'; $('img', botoes[i]).src = 'pro/' + v + '.webp'; };
  // o gráfico da meta enche quando o cartão aparece na tela e de novo a cada troca de gráfico
  const cartaoMeta = $('.pz-meta'); let metaVista = false;
  const viva = () => { if (metaVista) return; metaVista = true; cartaoMeta.classList.add('pz-vivo'); };
  const anima = () => {
    if (calmo || !metaVista) return;
    cartaoMeta.classList.add('pz-zera'); cartaoMeta.classList.remove('pz-vivo'); void cartaoMeta.offsetWidth; cartaoMeta.classList.remove('pz-zera');
    requestAnimationFrame(() => requestAnimationFrame(() => cartaoMeta.classList.add('pz-vivo')));
  };
  if (calmo || !('IntersectionObserver' in window)) viva();
  else {
    new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); setTimeout(viva, 160); } }, { threshold: .35 }).observe(cartaoMeta);
    cartaoMeta.addEventListener('pointerenter', viva, { once: true });
  }
  const poe = {
    cal: (v) => { $('#pz-cal-img').src = 'pro/cal-' + v + '.webp'; },
    cont: (v) => $$('.pz-ir').forEach((b) => { b.hidden = b.dataset.cont !== v; }),
    plano: () => { tarefas.forEach((t) => t.classList.remove('pz-sai', 'pz-entra', 'pz-esq')); prog = 0; pinta(); },
    fis: (v) => icone(1, v),
    qui: (v) => icone(2, v),
    graf: (v) => { $$('.pz-graf').forEach((g) => { g.hidden = g.dataset.graf !== v; }); anima(); },
  };
  const opcao = (k, v) => { if (!OPC[k] || !OPC[k].includes(v)) return false; pz.dataset[k] = v; poe[k](v); return true; };
  Object.keys(OPC).forEach((k) => opcao(k, OPC[k][0]));
  const BLOCO = { cal: '.pz-canhoto', cont: '.pz-cont', plano: '.pz-plano', fis: '.pz-plano', qui: '.pz-plano', graf: '.pz-meta' };
  const SLIDE = { fis: 1, qui: 2 };
  // onde fica o bloco de cada opção (para a página de aprovação rolar até ele); nos ícones, o plano vai para a matéria e espera um pouco ali
  const mostra = (k) => {
    if (k in SLIDE) { irPara(SLIDE[k], false); seguraAte = performance.now() + 12000; }
    if (k === 'plano') { irPara(0, false); seguraAte = 0; }
    const e = $(BLOCO[k]); if (!e) return null;
    const r = e.getBoundingClientRect();
    return { topo: r.top + scrollY, altura: r.height };
  };
  window.ed = { mudarTema, opcao, mostra, lista: OPC, opcoes: () => Object.fromEntries(Object.keys(OPC).map((k) => [k, pz.dataset[k]])), plano: { irPara, pausar: poePausa, estado: () => ({ atual, prog, pausado }) } };

  /* entrada única: as barras de Meus resultados enchem uma vez (o gráfico da meta tem a entrada dele, acima) */
  const pronto = () => { pz.classList.add('pz-pronto'); moveFundo(); };
  if (calmo) pronto(); else requestAnimationFrame(() => setTimeout(pronto, 120));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveFundo);
  addEventListener('resize', moveFundo);
})();
