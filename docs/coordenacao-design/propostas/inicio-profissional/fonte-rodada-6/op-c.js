
  /* ---------------- OPÇÃO 3, "PALCO": uma coisa por vez. O plano mostra a tarefa de agora; o progresso é um quadro só, que troca entre quatro assuntos ---------------- */
  OP.c = () => {
    const d30 = somaDes('30');
    palcoOp.innerHTML = `
    <section class="op-sec cf" aria-labelledby="cf-t" data-bloco="plano">
      ${cabPlano('cf-t')}
      <div class="cf-palco"></div>
      <div class="cf-fila"><p class="cf-rot" id="cf-rot">Depois</p><ol aria-labelledby="cf-rot"></ol></div>
      <p class="cf-fim" hidden>Plano de hoje completo.</p>
    </section>

    <section class="op-sec cp" aria-labelledby="cp-t" data-bloco="progresso">
      <header class="pz-cab op-cab"><div><h2 id="cp-t">Seu progresso</h2><p class="pz-sub">A semana, os simulados, as matérias e a preparação para a Unesp, um assunto de cada vez.</p></div>
        <div class="op-cab-d"><button type="button" class="op-pausa" aria-pressed="false" aria-label="Pausar a troca automática de assunto">${IC.pausa}</button></div></header>
      <div class="cp-corpo">
        <div class="cp-abas" role="tablist" aria-orientation="vertical" aria-labelledby="cp-t"></div>
        <div class="cp-palco" role="tabpanel" id="cp-painel" tabindex="0"></div>
      </div>
    </section>`;

    /* plano: a tarefa de agora em destaque; as outras esperam numa fila embaixo */
    const cf = $('.cf', palcoOp), palco = $('.cf-palco', cf), filaOl = $('.cf-fila ol', cf), rot = $('.cf-rot', cf);
    let foco = feitas.has(0) ? Math.max(0, proximaAberta(0)) : 0, vivo = true;
    aoSair(() => { vivo = false; });
    const cartao = (i) => { const t = TAREFAS[i]; return `<article class="cf-cartao ${t.cls}${feitas.has(i) ? ' feita' : ''}" data-i="${i}" aria-label="Agora: ${t.mat}, ${t.tema}"><img src="${t.img}" alt="" width="${t.w}" height="${t.h}" draggable="false"><div class="cf-txt"><p class="pz-mat">${t.mat}</p><h3>${t.tema}</h3><p class="pz-porque">${t.porque}</p>${chipsDe(t)}</div><div class="cf-bts">${botoesDe(t, i)}</div></article>`; };
    const item = (i) => { const t = TAREFAS[i], f = feitas.has(i); return `<li><button type="button" class="cf-item ${t.cls}${f ? ' feita' : ''}" data-i="${i}"><img src="${t.img}" alt="" width="${t.w}" height="${t.h}" draggable="false"><span><b class="pz-mat">${t.mat}</b><small>${t.tema}</small><em class="so-leitor">${f ? ', feita' : ''}, trazer para a frente</em></span><i class="cf-ok" aria-hidden="true">${IC.ok}</i></button></li>`; };
    // "Depois" enquanto houver tarefa por fazer na fila; "Feitas" quando as três da fila já foram
    const poeRot = () => { const naFila = [1, 2, 3].map((k) => (foco + k) % NT); rot.textContent = naFila.every((i) => feitas.has(i)) ? 'Feitas' : 'Depois'; $('.cf-fim', cf).hidden = feitas.size < NT; };
    const poe = (focar) => {
      palco.innerHTML = cartao(foco);
      filaOl.innerHTML = [1, 2, 3].map((k) => item((foco + k) % NT)).join('');
      poeRot();
      const c = $('.cf-cartao', palco), bf = $('.pz-feito', c);
      bf.addEventListener('click', () => {
        const i = foco, on = !feitas.has(i); if (on) feitas.add(i); else feitas.delete(i);
        bf.setAttribute('aria-pressed', String(on)); $('span', bf).textContent = on ? 'Feita' : 'Marcar como feita';
        c.classList.toggle('feita', on); $('.pz-tecla', c).disabled = on; poeConta();
        poeRot();
        if (on) { const j = proximaAberta(i); if (j >= 0) setTimeout(() => { if (vivo && foco === i) troca(j, true); }, calmo ? 0 : 620); }
      });
      $$('.cf-item', filaOl).forEach((b) => b.addEventListener('click', () => troca(Number(b.dataset.i), true)));
      if (focar) { const alvo = $('.pz-tecla:not(:disabled)', c) || bf; alvo.focus({ preventScroll: true }); }
    };
    const troca = (i, focar) => {
      const c = $('.cf-cartao', palco); foco = i;
      if (calmo || !c) { poe(focar); return; }
      c.classList.add('cf-sai'); setTimeout(() => { if (vivo) poe(focar); }, 190);
    };
    poe(false);

    /* progresso: quatro assuntos numa lista à esquerda; o quadro da direita mostra um de cada vez.
       Troca sozinho até a pessoa escolher um assunto; para no botão de pausar, com o mouse em cima e com o foco do teclado dentro */
    const cp = $('.cp', palcoOp), abasEl = $('.cp-abas', cp), painel = $('#cp-painel', cp), pausaB = $('.op-pausa', cp);
    const ASSUNTOS = [
      { id: 'meta', t: 'Meta da semana', r: FEITO + ' de ' + META + ' questões' },
      { id: 'sims', t: 'Meus resultados', r: 'última nota: ' + SIMS[SIMS.length - 1].n + '%' },
      { id: 'des', t: 'Seu desempenho', r: d30.pc + '% de acerto em 30 dias' },
      { id: 'prep', t: 'Sua preparação para a Unesp', r: PREP_OK + ' de ' + PREP_T + ' temas' },
    ];
    abasEl.innerHTML = ASSUNTOS.map((a, k) => `<button type="button" role="tab" class="cp-aba" id="cp-aba-${a.id}" aria-controls="cp-painel" aria-selected="false" tabindex="-1" data-k="${k}"><b>${a.t}</b><span>${a.r}</span><i aria-hidden="true"></i></button>`).join('');
    const abas = $$('.cp-aba', abasEl);
    let limpaPainel = [];

    const PAINEL = {
      meta: () => {
        // arco de 0 a 150 questões: um pedaço por dia; pathLength = 150, então cada unidade é uma questão
        let s = 0;
        const arco = 'd="M 30 205 A 170 170 0 0 1 370 205" pathLength="150"';
        const pedacos = DIAS.map(([dia, n], k) => { const v = n == null ? (META - FEITO) / 3 : n, L = (v - 1.3).toFixed(2), ini = s; s += v;
          return (dia === 'hoje' ? `<path class="cg-b" ${arco} stroke-dashoffset="${-ini}" style="--lf:${L};--k:${k}"/>` : '') + `<path class="cg-s${dia === 'hoje' ? ' hoje' : ''}${n == null ? ' falta' : ''}" ${arco} stroke-dashoffset="${-ini}" style="--lf:${L};--k:${k}"/>`; }).join('');
        painel.innerHTML = `<div class="cg">
          <div class="cg-arco" role="img" aria-label="92 de 150 questões na semana: segunda 22, terça 18, quarta 25 e hoje 27.">
            <svg viewBox="0 0 400 226" aria-hidden="true"><path class="cg-t" ${arco}/>${pedacos}</svg>
            <p class="cg-num"><b data-sobe="${FEITO}">${FEITO}</b><span>de ${META}</span></p>
            <span class="cg-p cg-p0" aria-hidden="true">0</span><span class="cg-p cg-p1" aria-hidden="true">${META}</span>
          </div>
          <div class="cg-lado">
            <h3>Meta da semana</h3>
            <p class="cs-sub">Questões respondidas de segunda a domingo.</p>
            <p class="cg-frase">Faltam <b class="cor">${META - FEITO} questões</b>: uns <b class="cor">${RITMO} por dia</b> até domingo.</p>
            <ul class="cg-dias">${DIAS.filter((d) => d[1] != null).map(([dia, n]) => `<li class="${dia === 'hoje' ? 'hoje' : ''}"><b>${n}</b><span>${dia}</span></li>`).join('')}</ul>
          </div>
        </div>`;
      },
      sims: () => {
        painel.innerHTML = `<div class="cs">
          <h3>Meus resultados</h3>
          <p class="cs-sub">Os últimos 3, do mais antigo ao mais novo. A nota subiu <b class="cor">7 pontos</b> desde o primeiro.</p>
          <ol class="cs-fila">${SIMS.map((x, k) => `<li class="${x.melhor ? 'melhor' : ''}" style="--k:${k}"><p class="cs-n" role="img" aria-label="${x.n}% de acerto${x.melhor ? ', a sua melhor nota' : ''}"><span><b data-sobe="${x.n}">${x.n}</b><small>%</small></span>${x.melhor ? '<em>a melhor</em>' : ''}</p><b class="cs-nome">${x.nome}</b><p class="cs-det">${x.tipo}, ${x.data}, em ${x.dur}</p></li>`).join('')}</ol>
        </div>`;
      },
      des: () => {
        painel.innerHTML = `<div class="cd">
          <header class="nv-cab"><h3>Seu desempenho</h3><span class="op-seg"></span></header>
          <ul class="cd-nums">
            <li><b data-q>${d30.q}</b><span>questões feitas</span><em data-nota></em></li>
            <li><b><span data-pc>${d30.pc}</span><small>%</small></b><span>de acerto</span><em><b data-c>${d30.c}</b> certas</em></li>
            <li><b>${SEGUIDOS}</b><span>dias seguidos</span><em><b>${DIAS_SEMANA} dias</b> nesta semana</em></li>
          </ul>
          <h4 class="cd-h" id="cd-h">Acerto por matéria</h4>
          <div class="cd-plot" role="img" aria-labelledby="cd-h" aria-describedby="cd-desc">
            <i class="cd-eixo"></i><span class="cd-fim cd-fim0">0%</span><span class="cd-fim cd-fim1">100%</span>
            ${[25, 50, 75].map((v) => `<i class="cd-tk" style="left:calc(var(--rec) + (100% - 2 * var(--rec)) * ${v / 100})"></i>`).join('')}
            ${MATS.map(([id, nome]) => `<div class="cd-pt m-${id}" data-id="${id}"><i class="cd-haste"></i><i class="cd-bola"></i><p><span>${nome}</span><b></b></p></div>`).join('')}
          </div>
          <p class="cd-desc" id="cd-desc"></p>
        </div>`;
        const cd = $('.cd', painel), plot = $('.cd-plot', cd), pts = $$('.cd-pt', plot), desc = $('.cd-desc', cd);
        let per = '30';
        const poePontos = () => {
          const REC = parseFloat(getComputedStyle(plot).getPropertyValue('--rec')) || 56, L = plot.clientWidth - 2 * REC, SEP = 94;
          const vals = DES[per].q.map((qc, i) => ({ i, pc: pcDe(qc) }));
          const ord = vals.filter((v) => v.pc != null).sort((a, b) => a.pc - b.pc || a.i - b.i);
          const ult = { cima: [-1e9, -1e9], baixo: [-1e9, -1e9] };
          let xAnt = -1e9;
          ord.forEach((v, k) => {
            const lado = k % 2 ? 'baixo' : 'cima', x = REC + L * v.pc / 100, nivel = x - ult[lado][0] >= SEP ? 0 : 1;
            ult[lado][nivel] = x;
            const perto = k > 0 && x - xAnt < 25; xAnt = x;
            if (perto) { pts[v.i].dataset.junto = '1'; pts[ord[k - 1].i].dataset.junto = '1'; } else delete pts[v.i].dataset.junto;
            const p = pts[v.i]; p.hidden = false; p.style.left = x + 'px'; p.dataset.lado = lado; p.dataset.nivel = nivel; $('b', p).textContent = v.pc + '%';
          });
          vals.filter((v) => v.pc == null).forEach((v) => { pts[v.i].hidden = true; });
          const sem = vals.filter((v) => v.pc == null).map((v) => MATS[v.i][1]);
          desc.textContent = sem.length ? sem.join(' e ') + ': sem questões neste período.' : '';
          plot.setAttribute('aria-label', 'Acerto por matéria: ' + vals.map((v) => MATS[v.i][1] + (v.pc == null ? ' sem questões' : ' ' + v.pc + '%')).join(', ') + '.');
        };
        const periodo = (p, anima) => {
          per = p; const d = DES[p], s = somaDes(p);
          [['[data-q]', s.q], ['[data-pc]', s.pc], ['[data-c]', s.c]].forEach(([q, v]) => { const n = $(q, cd); if (anima) sobe(n, v, 500); else n.textContent = v; });
          $('[data-nota]', cd).innerHTML = d.nota[0] + '<b>' + d.nota[1] + '</b>' + d.nota[2];
          poePontos();
          const rot = $('#cp-aba-des span'); if (rot) rot.textContent = s.pc + '% de acerto ' + (p === 'tudo' ? 'desde o começo' : 'em ' + p + ' dias');
        };
        $('.op-seg', cd).replaceWith(seletorPeriodo((p) => periodo(p, true)));
        periodo('30', false);
        addEventListener('resize', poePontos); limpaPainel.push(() => removeEventListener('resize', poePontos));
        limpaPainel.push(() => { const rot = $('#cp-aba-des span'); if (rot) rot.textContent = d30.pc + '% de acerto em 30 dias'; });
      },
      prep: () => {
        painel.innerHTML = `<div class="cq">
          <div class="op-topo"><div><h3>Sua preparação para a Unesp</h3><p class="cs-sub">${SUB_PREP}</p></div><p class="cq-num"><b data-sobe="${PREP_OK}">${PREP_OK}</b> <span>de ${PREP_T}</span></p></div>
          <p class="cq-ordem">Um tracinho por tema, em ordem do que falta. As três primeiras são onde falta mais.</p>
          <ul class="cq-linhas">${porFalta.map(([id, nome, ok, total], k) => `<li class="m-${id}${k < 3 ? ' cq-top' : ''}" aria-label="${nome}: ${ok} de ${total} temas, faltam ${total - ok}"><span class="n">${nome}</span><span class="cq-tr" aria-hidden="true">${Array.from({ length: total }, (_, j) => `<i class="${j < ok ? 'on' : ''}" style="--j:${j}"></i>`).join('')}</span><b>${ok} <span>de ${total}</span></b>${k < 3 ? `<button type="button" class="pz-tecla pz-tecla-mat cq-tecla" aria-label="Treinar ${nome}">Treinar</button>` : '<span></span>'}</li>`).join('')}</ul>
        </div>`;
      },
    };

    let sel = 0, prog = 0, pausado = calmo, escolheu = false, dentro = false, comFoco = false, ultimo = 0;
    const DUR = 9000;
    const mostraAssunto = (k, focar) => {
      sel = ((k % ASSUNTOS.length) + ASSUNTOS.length) % ASSUNTOS.length; prog = 0;
      limpaPainel.forEach((f) => f()); limpaPainel = [];
      abas.forEach((a, i) => { const on = i === sel; a.setAttribute('aria-selected', String(on)); a.tabIndex = on ? 0 : -1; $('i', a).style.setProperty('--prog', '0'); });
      painel.setAttribute('aria-labelledby', abas[sel].id);
      PAINEL[ASSUNTOS[sel].id]();
      const dentroP = painel.firstElementChild;
      if (calmo) { dentroP.classList.add('vivo'); } else { void dentroP.offsetWidth; requestAnimationFrame(() => { dentroP.classList.add('vivo'); sobeTodos(dentroP); }); }
      if (focar) abas[sel].focus({ preventScroll: true });
    };
    const poePausa = (sim) => { pausado = sim; cp.classList.toggle('parado', sim); pausaB.setAttribute('aria-pressed', String(sim)); pausaB.setAttribute('aria-label', sim ? 'Voltar a trocar de assunto sozinho' : 'Pausar a troca automática de assunto'); };
    poePausa(pausado);
    pausaB.addEventListener('click', () => { escolheu = false; poePausa(!pausado); });
    abas.forEach((a, k) => a.addEventListener('click', () => { escolheu = true; poePausa(true); mostraAssunto(k, false); }));
    abasEl.addEventListener('keydown', (e) => {
      const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (passo) { e.preventDefault(); escolheu = true; poePausa(true); mostraAssunto(sel + passo, true); }
      else if (e.key === 'Home') { e.preventDefault(); escolheu = true; poePausa(true); mostraAssunto(0, true); }
      else if (e.key === 'End') { e.preventDefault(); escolheu = true; poePausa(true); mostraAssunto(ASSUNTOS.length - 1, true); }
    });
    const corpo = $('.cp-corpo', cp);
    corpo.addEventListener('pointerenter', () => { dentro = true; }); corpo.addEventListener('pointerleave', () => { dentro = false; });
    const vejaFoco = () => { const f = document.activeElement; comFoco = !!f && corpo.contains(f) && f.matches(':focus-visible'); };
    corpo.addEventListener('focusin', vejaFoco); corpo.addEventListener('focusout', () => setTimeout(vejaFoco, 0));
    let naTela = false;
    if ('IntersectionObserver' in window) { const o = new IntersectionObserver((es) => { naTela = es.some((e) => e.isIntersecting); }, { threshold: .3 }); o.observe(corpo); aoSair(() => o.disconnect()); } else naTela = true;
    const quadro = (agora) => {
      if (!vivo) return;
      const dt = Math.min(120, agora - ultimo); ultimo = agora;
      if (!(pausado || dentro || comFoco || document.hidden || !naTela)) {
        prog += dt / DUR;
        if (prog >= 1) mostraAssunto(sel + 1, false); else $('i', abas[sel]).style.setProperty('--prog', prog.toFixed(4));
      }
      requestAnimationFrame(quadro);
    };
    mostraAssunto(0, false);
    requestAnimationFrame((t) => { ultimo = t; requestAnimationFrame(quadro); });
    aoSair(() => { limpaPainel.forEach((f) => f()); limpaPainel = []; });
    window.__cp = { vai: (k) => mostraAssunto(k, false), pausar: poePausa, estado: () => ({ sel, prog, pausado, escolheu }) };
  };
