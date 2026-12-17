
  /* ---------------- OPÇÃO 1, "ROTEIRO": tudo aberto na página, de cima para baixo; os gráficos se desenham quando aparecem ---------------- */
  OP.a = () => {
    // os dias que faltam dividem o que falta para a meta, em números inteiros que somam certo (58 = 19 + 19 + 20)
    const NF = DIAS.filter(([, n]) => n == null).length, RESTO = META - FEITO;
    const FALTAM = Array.from({ length: NF }, (_, k) => Math.floor(RESTO / NF) + (k >= NF - (RESTO % NF) ? 1 : 0));
    const d30 = somaDes('30');
    palcoOp.innerHTML = `
    <section class="op-sec ra" aria-labelledby="ra-t" data-bloco="plano">
      ${cabPlano('ra-t')}
      <ol class="ra-lista">${TAREFAS.map((t, i) => `
        <li class="ra-p ${t.cls}${feitas.has(i) ? ' feita' : ''}" data-i="${i}">
          <span class="ra-no" aria-hidden="true">${IC.ok}</span>
          <div class="ra-cartao">
            <h3 class="ra-h"><button type="button" class="ra-topo" aria-expanded="false" aria-controls="ra-m${i}">
              <img src="${t.img}" alt="" width="${t.w}" height="${t.h}" draggable="false">
              <span class="ra-nomes"><span class="pz-mat">${t.mat}</span><b>${t.tema}</b></span>
              <span class="ra-meta">${t.resumo}</span>
            </button></h3>
            <div class="ra-mais" id="ra-m${i}"><div><div class="ra-mais-d">
              <p class="pz-porque">${t.porque}</p>
              <div class="ra-acoes">${chipsDe(t)}<span class="ra-bts">${botoesDe(t, i)}</span></div>
            </div></div></div>
          </div>
        </li>`).join('')}
      </ol>
      <p class="ra-fim" hidden>Plano de hoje completo.</p>
    </section>

    <section class="op-sec rm" aria-labelledby="rm-t" data-bloco="meta">
      <div class="op-topo">
        <div><h2 id="rm-t">Meta da semana</h2><p class="pz-sub">Questões respondidas de segunda a domingo.</p></div>
        <p class="nv-num"><b data-sobe="${FEITO}">${FEITO}</b> <span>de ${META}</span></p>
      </div>
      <div class="rm-regua" role="img" aria-label="Segunda 22, terça 18, quarta 25 e hoje 27 questões: 92 de 150. Para bater a meta faltam 58: 19 na sexta, 19 no sábado e 20 no domingo.">
        <div class="rm-trilho">${DIAS.map(([dia, n], k) => `<div class="rm-s${dia === 'hoje' ? ' hoje' : ''}${n == null ? ' falta' : ''}" style="flex:${n == null ? FALTAM[k - DIAS.length + FALTAM.length] : n};--k:${k}"><b>${n == null ? FALTAM[k - DIAS.length + FALTAM.length] : n}</b>${dia === 'hoje' ? '<span class="rm-aqui">' + FEITO + ' até agora</span>' : ''}</div>`).join('')}</div>
        <div class="rm-dias" aria-hidden="true">${DIAS.map(([dia, n], k) => `<span class="${dia === 'hoje' ? 'hoje' : ''}" style="flex:${n == null ? FALTAM[k - DIAS.length + FALTAM.length] : n}">${dia}</span>`).join('')}</div>
      </div>
      <p class="nv-frase">Faltam <b class="cor">${META - FEITO} questões</b>: uns <b class="cor">${RITMO} por dia</b> até domingo.</p>
    </section>

    <section class="op-sec rt" aria-labelledby="rt-t" data-bloco="simulados">
      <h2 id="rt-t">Meus resultados</h2>
      <p class="pz-sub">Os últimos 3, do mais antigo ao mais novo. A nota subiu <b class="cor">7 pontos</b> desde o primeiro.</p>
      <div class="rt-graf" role="img" aria-label="Unesp 2023: 61%. Biologia, Genética e Evolução: 75%, a melhor. Unesp 2024: 68%.">
        <i class="rt-chao"></i><i class="rt-linha"><em>+7 pontos</em></i>
        ${SIMS.map((s, k) => `<div class="rt-pt${s.melhor ? ' melhor' : ''}" style="--k:${k}" data-n="${s.n}"><i class="rt-haste"></i><i class="rt-bola"></i><p class="rt-n"><b data-sobe="${s.n}">${s.n}</b><small>%</small>${s.melhor ? '<em>a melhor</em>' : ''}</p></div>`).join('')}
      </div>
      <ol class="rt-legs">${SIMS.map((s) => `<li><b>${s.nome}</b><p>${s.tipo}, ${s.data}, em ${s.dur}</p></li>`).join('')}</ol>
    </section>

    <section class="op-sec rd" aria-labelledby="rd-t" data-bloco="desempenho">
      <header class="nv-cab"><h2 id="rd-t">Seu desempenho</h2><span class="op-seg"></span></header>
      <p class="rd-frase" aria-live="polite"><span data-quando>Em 30 dias</span> você respondeu <b class="cor"><span data-q>${d30.q}</span> questões</b>, acertou <b class="cor"><span data-pc>${d30.pc}</span>%</b> e está há <b class="cor">${SEGUIDOS} dias seguidos</b> estudando.</p>
      <p class="rd-nota"><b data-c>${d30.c}</b> certas, <span data-nota></span> e <b>${DIAS_SEMANA} dias</b> de estudo nesta semana.</p>
      <h3 id="rd-mt">Acerto por matéria</h3>
      <ul class="rd-cols" aria-labelledby="rd-mt">${MATS.map(([id, nome]) => `<li class="m-${id}"><span class="rd-col"><i><b></b></i></span><span class="n">${nome}</span><small></small></li>`).join('')}</ul>
    </section>

    <section class="op-sec rp" aria-labelledby="rp-t" data-bloco="preparacao">
      <div class="op-topo">
        <div><h2 id="rp-t">Sua preparação para a Unesp</h2><p class="pz-sub">${SUB_PREP}</p></div>
        <p class="nv-num"><b data-sobe="${PREP_OK}">${PREP_OK}</b> <span>de ${PREP_T}</span></p>
      </div>
      <div class="rp-barra" role="img" aria-label="${PREP.map((p) => p[1] + ' ' + p[2] + ' de ' + p[3]).join(', ')}.">${PREP.map(([id, , ok, total]) => `<span class="rp-g m-${id}" data-id="${id}" style="flex:${total}"><i style="--v:${(ok / total * 100).toFixed(2)}%"></i></span>`).join('')}</div>
      <ul class="rp-leg">${PREP.map(([id, nome, ok, total]) => `<li class="m-${id}" data-id="${id}"><i></i><span class="n">${nome}</span><b>${ok} <span>de ${total}</span></b></li>`).join('')}</ul>
      <h3 id="rp-ft">Onde falta mais</h3>
      <ul class="rp-faltas" aria-labelledby="rp-ft">${porFalta.slice(0, 3).map(([id, nome, ok, total]) => `<li class="m-${id}" data-id="${id}"><b class="rp-fn">${total - ok}</b><p>temas faltando em <span class="pz-mat">${nome}</span></p><button type="button" class="pz-tecla pz-tecla-mat rp-tecla" aria-label="Treinar ${nome}">Treinar</button></li>`).join('')}</ul>
    </section>`;

    /* plano: uma parada aberta por vez; marcar como feita abre a próxima */
    const paradas = $$('.ra-p', palcoOp), fim = $('.ra-fim', palcoOp);
    const abre = (i) => paradas.forEach((p, k) => {
      const on = k === i; p.classList.toggle('aberta', on);
      $('.ra-topo', p).setAttribute('aria-expanded', String(on)); $('.ra-mais', p).inert = !on;
    });
    paradas.forEach((p, i) => {
      $('.ra-topo', p).addEventListener('click', () => abre(p.classList.contains('aberta') ? -1 : i));
      const bf = $('.pz-feito', p);
      bf.addEventListener('click', () => {
        const on = !feitas.has(i); if (on) feitas.add(i); else feitas.delete(i);
        bf.setAttribute('aria-pressed', String(on)); $('span', bf).textContent = on ? 'Feita' : 'Marcar como feita';
        p.classList.toggle('feita', on); $('.pz-tecla', p).disabled = on; poeConta();
        fim.hidden = feitas.size < NT;
        if (on) { const j = proximaAberta(i); if (j >= 0) setTimeout(() => { abre(j); $('.ra-topo', paradas[j]).focus({ preventScroll: true }); }, calmo ? 0 : 420); }
      });
    });
    const primeira = feitas.has(0) ? proximaAberta(0) : 0; abre(primeira); fim.hidden = feitas.size < NT;

    /* meta: os dias entram um depois do outro */
    esperaSobe($('.rm', palcoOp));
    aoVer($('.rm', palcoOp), () => { $('.rm', palcoOp).classList.add('vivo'); sobeTodos($('.rm', palcoOp)); }, .4);

    /* resultados: os pontos sobem até a nota e a linha liga as duas provas inteiras */
    const graf = $('.rt-graf', palcoOp), pts = $$('.rt-pt', graf), linha = $('.rt-linha', graf);
    const MIN = 50, MAX = 80;
    const desenha = () => {
      const L = graf.clientWidth, H = graf.clientHeight - 74; // 74 px de folga em cima, para o número
      const xy = pts.map((p, k) => { const x = L * (k + .5) / pts.length, y = (Number(p.dataset.n) - MIN) / (MAX - MIN) * H; p.style.left = x + 'px'; p.style.setProperty('--y', y + 'px'); return [x, y]; });
      const [a, b] = [xy[0], xy[xy.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1];
      Object.assign(linha.style, { left: a[0] + 'px', bottom: a[1] + 'px', width: Math.hypot(dx, dy) + 'px', transform: 'rotate(' + (-Math.atan2(dy, dx)) + 'rad)' });
      $('em', linha).style.transform = 'translate(-50%, -50%) rotate(' + Math.atan2(dy, dx) + 'rad)';
    };
    desenha(); addEventListener('resize', desenha); aoSair(() => removeEventListener('resize', desenha));
    esperaSobe(graf);
    aoVer($('.rt', palcoOp), () => { $('.rt', palcoOp).classList.add('vivo'); sobeTodos(graf); }, .45);

    /* desempenho: a frase e as colunas trocam com o período */
    const rd = $('.rd', palcoOp), cols = $$('.rd-cols li', rd);
    const periodo = (p, anima) => {
      const d = DES[p], s = somaDes(p);
      $('[data-quando]', rd).textContent = d.quando;
      [['[data-q]', s.q], ['[data-pc]', s.pc], ['[data-c]', s.c]].forEach(([q, v]) => { const n = $(q, rd); if (anima) sobe(n, v, 500); else n.textContent = v; });
      $('[data-nota]', rd).innerHTML = d.nota[0] + '<b>' + d.nota[1] + '</b>' + d.nota[2];
      d.q.forEach(([q, c], i) => {
        const li = cols[i], pc = pcDe([q, c]);
        li.classList.toggle('vazia', pc == null);
        $('.rd-col i', li).style.setProperty('--v', ((pc || 0) * 1.92).toFixed(1) + 'px');
        $('.rd-col b', li).textContent = pc == null ? '' : pc + '%';
        $('small', li).textContent = pc == null ? 'sem questões' : c + ' de ' + q + ' certas';
        li.setAttribute('aria-label', pc == null ? MATS[i][1] + ': sem questões no período' : MATS[i][1] + ': ' + pc + '% de acerto, ' + c + ' de ' + q + ' certas');
      });
    };
    $('.op-seg', rd).replaceWith(seletorPeriodo((p) => periodo(p, true)));
    periodo('30', false);
    aoVer($('.rd-cols', rd), () => rd.classList.add('vivo'), .35);

    /* preparação: passar por uma matéria na legenda (ou em "Onde falta mais") acende o pedaço dela na barra */
    const rp = $('.rp', palcoOp);
    $$('[data-id]', rp).forEach((n) => {
      const luz = (on) => { rp.classList.toggle('com-luz', on); $$('[data-id="' + n.dataset.id + '"]', rp).forEach((x) => x.classList.toggle('luz', on)); };
      n.addEventListener('pointerenter', () => luz(true)); n.addEventListener('pointerleave', () => luz(false));
      n.addEventListener('focusin', () => luz(true)); n.addEventListener('focusout', () => luz(false));
    });
    esperaSobe($('.op-topo', rp));
    aoVer($('.rp-barra', rp), () => { rp.classList.add('vivo'); sobeTodos($('.op-topo', rp)); }, .5);
  };
