
  /* ---------------- OPÇÃO 2, "CARTÕES": cartões de formatos diferentes, com a cor da matéria e movimento ---------------- */
  OP.b = () => {
    const d30 = somaDes('30'), recentes = [...SIMS].reverse();
    // a rosca da preparação: um arco por matéria (10 unidades por tema, 720 na volta inteira)
    let ini = 0;
    const arcos = PREP.map(([id, , ok, total], k) => {
      const L = total * 10 - 5, lf = (L * ok / total).toFixed(1), s = ini; ini += total * 10;
      const base = `cx="120" cy="120" r="96" pathLength="720" stroke-dashoffset="${-s}" data-id="${id}"`;
      return `<circle class="bq-t m-${id}" ${base} stroke-dasharray="${L} ${720 - L}"/><circle class="bq-b m-${id}" ${base} style="--lf:${lf};--k:${k}"/><circle class="bq-f m-${id}" ${base} style="--lf:${lf};--k:${k}"/>`;
    }).join('');
    palcoOp.innerHTML = `
    <section class="op-sec bp" aria-labelledby="bp-t" data-bloco="plano">
      ${cabPlano('bp-t', '<button type="button" class="op-pausa" aria-pressed="false" aria-label="Pausar a passagem automática">' + IC.pausa + '</button>')}
      <ol class="bp-fila">${TAREFAS.map((t, i) => `
        <li class="bp-p ${t.cls}${feitas.has(i) ? ' feita' : ''}" data-i="${i}">
          <button type="button" class="bp-aba" aria-label="Abrir ${t.mat}: ${t.tema}"><img src="${t.img}" alt="" width="${t.w}" height="${t.h}" draggable="false"><span class="pz-mat">${t.mat}</span></button><span class="bp-ok" aria-hidden="true">${IC.ok}</span>
          <div class="bp-corpo">
            <img src="${t.img}" alt="" width="${t.w}" height="${t.h}" draggable="false">
            <div class="bp-txt"><p class="pz-mat">${t.mat}</p><h3>${t.tema}</h3><p class="pz-porque">${t.porque}</p>${chipsDe(t)}<div class="bp-bts">${botoesDe(t, i)}</div></div>
          </div>
          <i class="bp-tempo" aria-hidden="true"></i>
        </li>`).join('')}
      </ol>
      <p class="bp-fim" hidden>Plano de hoje completo.</p>
    </section>

    <div class="op-sec bd">
      <section class="bm" aria-labelledby="bm-t" data-bloco="meta">
        <h2 id="bm-t">Meta da semana</h2>
        <p class="pz-sub">Questões respondidas de segunda a domingo.</p>
        <div class="bm-cartao">
          <div class="bm-txt"><p class="bm-num"><b data-sobe="${FEITO}">${FEITO}</b> <span>de ${META}</span></p><p class="bm-frase">Faltam <b>${META - FEITO} questões</b>: uns <b>${RITMO} por dia</b> até domingo.</p></div>
          <div class="bm-copos" role="img" aria-label="Segunda 22, terça 18, quarta 25 e hoje 27 questões. De sexta a domingo, a marca é de 20 por dia.">${DIAS.map(([dia, n], k) => `<div class="bm-c${dia === 'hoje' ? ' hoje' : ''}${n == null ? ' falta' : ''}" style="--k:${k}"><b>${n == null ? '' : n}</b><span class="bm-copo"><i style="--h:${n == null ? 0 : Math.round(n / 30 * 100)}%"></i>${n == null ? '<small>' + RITMO + '</small>' : ''}</span><em>${dia}</em></div>`).join('')}</div>
        </div>
      </section>
      <section class="br" aria-labelledby="br-t" data-bloco="simulados">
        <h2 id="br-t">Meus resultados</h2>
        <p class="pz-sub">Os últimos 3, do mais novo ao mais antigo. A nota subiu <b class="cor">7 pontos</b> desde o primeiro.</p>
        <ol class="br-pilha">${recentes.map((s) => `<li class="br-t${s.melhor ? ' melhor' : ''}"><div class="br-e"><b>${s.nome}</b><p>${s.tipo}, ${s.data}, em ${s.dur}</p></div><div class="br-d" role="img" aria-label="${s.n}% de acerto${s.melhor ? ', a sua melhor nota' : ''}"><span><b data-sobe="${s.n}">${s.n}</b><small>%</small></span>${s.melhor ? '<em>a melhor</em>' : ''}</div></li>`).join('')}</ol>
      </section>
    </div>

    <section class="op-sec bt" aria-labelledby="bt-t" data-bloco="desempenho">
      <header class="nv-cab"><h2 id="bt-t">Seu desempenho</h2><span class="op-seg"></span></header>
      <div class="bt-placar">
        <div><b data-q>${d30.q}</b><span>questões feitas</span><em data-nota></em></div>
        <div><b><span data-pc>${d30.pc}</span><small>%</small></b><span>de acerto</span><em><b data-c>${d30.c}</b> certas</em></div>
        <div><b>${SEGUIDOS}</b><span>dias seguidos</span><em><b>${DIAS_SEMANA} dias</b> nesta semana</em></div>
      </div>
      <h3 id="bt-mt">Acerto por matéria</h3>
      <ul class="bt-tiles" aria-labelledby="bt-mt">${MATS.map(([id, nome]) => `<li class="bt-tile m-${id}"><i class="bt-nivel" aria-hidden="true"></i><span class="pz-mat">${nome}</span><b class="bt-pc"><span></span><small>%</small></b><small class="bt-det"></small></li>`).join('')}</ul>
    </section>

    <section class="op-sec bq" aria-labelledby="bq-t" data-bloco="preparacao">
      <h2 id="bq-t">Sua preparação para a Unesp</h2>
      <p class="pz-sub">${SUB_PREP}</p>
      <div class="bq-cartao">
        <div class="bq-rosca" role="img" aria-label="${PREP_OK} de ${PREP_T} temas treinados. ${PREP.map((p) => p[1] + ' ' + p[2] + ' de ' + p[3]).join(', ')}.">
          <svg viewBox="0 0 240 240" aria-hidden="true">${arcos}</svg>
          <p><b data-sobe="${PREP_OK}">${PREP_OK}</b><span>de ${PREP_T} temas</span></p>
        </div>
        <div class="bq-lado">
          <h3 id="bq-ft">Onde falta mais</h3>
          <ul class="bq-faltas" aria-labelledby="bq-ft">${porFalta.slice(0, 3).map(([id, nome, ok, total]) => `<li class="m-${id}" data-id="${id}"><p><b class="pz-mat">${nome}</b><span>${ok} de ${total} temas, faltam <b>${total - ok}</b></span></p><button type="button" class="pz-tecla pz-tecla-mat bq-tecla" aria-label="Treinar ${nome}">Treinar</button></li>`).join('')}</ul>
          <h3 id="bq-ot">As outras matérias</h3>
          <ul class="bq-outras" aria-labelledby="bq-ot">${porFalta.slice(3).map(([id, nome, ok, total]) => `<li class="m-${id}" data-id="${id}"><i></i><span class="n">${nome}</span><b>${ok} <span>de ${total}</span></b></li>`).join('')}</ul>
        </div>
      </div>
    </section>`;

    /* plano: quatro colunas; a da vez fica larga e as outras estreitas. Passa sozinho (pedido do Aaron, 16/12/2026) e para no botão de pausar,
       com o mouse em cima e com o foco do teclado dentro */
    const bp = $('.bp', palcoOp), fila = $('.bp-fila', bp), ps = $$('.bp-p', fila), pausaB = $('.op-pausa', bp), DUR = 6500;
    let atual = feitas.has(0) ? Math.max(0, proximaAberta(0)) : 0, prog = 0, pausado = calmo, dentro = false, comFoco = false, vivo = true, ultimo = 0;
    aoSair(() => { vivo = false; });
    const pinta = () => ps.forEach((p, k) => { const on = k === atual; p.setAttribute('aria-current', String(on)); $('.bp-corpo', p).inert = !on; $('.bp-tempo', p).style.setProperty('--prog', '0'); });
    const vai = (i, porMim) => {
      const foco = document.activeElement, naAba = porMim && foco && foco.classList.contains('bp-aba');
      atual = ((i % NT) + NT) % NT; prog = 0; pinta();
      if (naAba) { const alvo = $('.pz-tecla:not(:disabled)', ps[atual]) || $('.pz-feito', ps[atual]); setTimeout(() => alvo.focus({ preventScroll: true }), calmo ? 0 : 320); }
    };
    const mede = () => { const g = parseFloat(getComputedStyle(fila).columnGap) || 14, cresce = parseFloat(getComputedStyle(fila).getPropertyValue('--bp-g')) || 4.6; fila.style.setProperty('--bp-l', Math.floor((fila.clientWidth - g * (NT - 1)) * cresce / (cresce + NT - 1)) + 'px'); };
    $('.bp-fim', bp).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT;
    mede(); addEventListener('resize', mede); aoSair(() => removeEventListener('resize', mede));
    const poePausa = (sim) => { pausado = sim; pausaB.setAttribute('aria-pressed', String(sim)); pausaB.setAttribute('aria-label', sim ? 'Voltar a passar as tarefas sozinhas' : 'Pausar a passagem automática'); };
    poePausa(pausado); pausaB.addEventListener('click', () => poePausa(!pausado));
    fila.addEventListener('pointerenter', () => { dentro = true; }); fila.addEventListener('pointerleave', () => { dentro = false; });
    const vejaFoco = () => { const f = document.activeElement; comFoco = !!f && fila.contains(f) && f.matches(':focus-visible'); };
    fila.addEventListener('focusin', vejaFoco); fila.addEventListener('focusout', () => setTimeout(vejaFoco, 0));
    ps.forEach((p, i) => {
      $('.bp-aba', p).addEventListener('click', () => vai(i, true));
      const bf = $('.pz-feito', p);
      bf.addEventListener('click', () => {
        const on = !feitas.has(i); if (on) feitas.add(i); else feitas.delete(i);
        bf.setAttribute('aria-pressed', String(on)); $('span', bf).textContent = on ? 'Feita' : 'Marcar como feita';
        p.classList.toggle('feita', on); $('.pz-tecla', p).disabled = on; poeConta();
        $('.bp-fim', bp).hidden = feitas.size < NT; pausaB.disabled = feitas.size >= NT;
        if (on) { const j = proximaAberta(i); if (j >= 0) setTimeout(() => { if (vivo) { vai(j, false); $('.pz-feito', ps[j]).focus({ preventScroll: true }); } }, calmo ? 0 : 520); }
      });
    });
    const quadro = (agora) => {
      if (!vivo) return;
      const dt = Math.min(120, agora - ultimo); ultimo = agora;
      if (!(pausado || dentro || comFoco || document.hidden || feitas.size >= NT)) {
        prog += dt / DUR;
        if (prog >= 1) { const j = proximaAberta(atual); vai(j < 0 ? atual + 1 : j, false); } else $('.bp-tempo', ps[atual]).style.setProperty('--prog', prog.toFixed(4));
      }
      requestAnimationFrame(quadro);
    };
    pinta(); requestAnimationFrame((t) => { ultimo = t; requestAnimationFrame(quadro); });
    window.__bp = { vai, pausar: poePausa, estado: () => ({ atual, prog, pausado }) };

    /* meta e resultados */
    esperaSobe($('.bm', palcoOp)); esperaSobe($('.br', palcoOp)); esperaSobe($('.bq-rosca', $('.bq', palcoOp)));
    aoVer($('.bm', palcoOp), () => { $('.bm', palcoOp).classList.add('vivo'); sobeTodos($('.bm', palcoOp)); }, .4);
    aoVer($('.br', palcoOp), () => { $('.br', palcoOp).classList.add('vivo'); sobeTodos($('.br', palcoOp)); }, .4);

    /* desempenho: o placar e o nível de cada cartão trocam com o período */
    const bt = $('.bt', palcoOp), tiles = $$('.bt-tile', bt);
    const periodo = (p, anima) => {
      const d = DES[p], s = somaDes(p);
      [['[data-q]', s.q], ['[data-pc]', s.pc], ['[data-c]', s.c]].forEach(([q, v]) => { const n = $(q, bt); if (anima) sobe(n, v, 500); else n.textContent = v; });
      $('[data-nota]', bt).innerHTML = d.nota[0] + '<b>' + d.nota[1] + '</b>' + d.nota[2];
      d.q.forEach(([q, c], i) => {
        const li = tiles[i], pc = pcDe([q, c]);
        li.classList.toggle('vazia', pc == null);
        $('.bt-nivel', li).style.setProperty('--v', (pc || 0) + '%');
        $('.bt-pc span', li).textContent = pc == null ? '' : pc;
        $('.bt-det', li).textContent = pc == null ? 'sem questões' : c + ' de ' + q + ' certas';
        li.setAttribute('aria-label', pc == null ? MATS[i][1] + ': sem questões no período' : MATS[i][1] + ': ' + pc + '% de acerto, ' + c + ' de ' + q + ' certas');
      });
    };
    $('.op-seg', bt).replaceWith(seletorPeriodo((p) => periodo(p, true)));
    periodo('30', false);
    aoVer($('.bt-tiles', bt), () => bt.classList.add('vivo'), .3);

    /* preparação: passar por uma matéria acende o arco dela na rosca */
    const bq = $('.bq', palcoOp);
    $$('li[data-id]', bq).forEach((n) => {
      const luz = (on) => { bq.classList.toggle('com-luz', on); $$('[data-id="' + n.dataset.id + '"]', bq).forEach((x) => x.classList.toggle('luz', on)); };
      n.addEventListener('pointerenter', () => luz(true)); n.addEventListener('pointerleave', () => luz(false));
      n.addEventListener('focusin', () => luz(true)); n.addEventListener('focusout', () => luz(false));
    });
    aoVer($('.bq-cartao', bq), () => { bq.classList.add('vivo'); sobeTodos($('.bq-rosca', bq)); }, .35);
  };
