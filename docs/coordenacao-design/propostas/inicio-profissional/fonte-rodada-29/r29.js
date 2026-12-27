// Rodada 29 (27/12/2026, pedidos do Aaron): a Meta da semana fica com o alvo; o link de inscrição ganha três jeitos
// novos; "Meus resultados" vira "Minhas estatísticas" e "Ver todas" abre a pista inteira, com cada estatística
// dentro dela. O camaleão 3D é o mesmo da pista do Início (um motor só para a página): ele vem para cá e volta.
(() => {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const raiz = document.documentElement;
  if (!raiz.classList.contains('r29')) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const avisaFora = () => { try { parent.ajustaQuadros && parent.ajustaQuadros(); } catch (e) { /* aberta sozinha */ } };
  const nf = (n) => Number(n).toLocaleString('pt-BR');

  /* ---------- 1. Meta da semana: fica o alvo ---------- */
  raiz.dataset.meta28 = 'b';
  window.mudaMeta28 = () => { raiz.dataset.meta28 = 'b'; };

  /* ---------- 2. link de inscrição: o jeito vem do endereço ou do quadro de fora ---------- */
  const INS = ['a', 'b', 'c'];
  window.mudaIns29 = (v) => { if (INS.includes(v)) raiz.dataset.ins29 = v; else delete raiz.dataset.ins29; avisaFora(); };
  { const v = new URLSearchParams(location.search).get('ins29'); window.mudaIns29(v == null ? 'b' : v); }

  /* ---------- 4. Minhas estatísticas ---------- */
  // o mundo: a ilustração nova da pista (4 de largura por 1 de altura), em px
  const W = 2720, H = 680, K = 1.25, BASE = 'pista/';
  // o meio do asfalto, medido na ilustração (caminho.py), da largada até a linha de chegada
  const VIA = /*VIA*/[];
  const SEN = Math.sin(.5), NP = VIA.length - 1;
  // distância no chão até cada ponto (subir ou descer na tela vale mais chão, porque a pista é vista inclinada)
  const PG = new Float32Array(NP + 1);
  for (let i = 1; i <= NP; i++) PG[i] = PG[i - 1] + Math.hypot(VIA[i][0] - VIA[i - 1][0], (VIA[i][1] - VIA[i - 1][1]) / SEN);
  const GT = PG[NP];
  const iDe = (g) => { let a = 0, b = NP; while (b - a > 1) { const m = (a + b) >> 1; if (PG[m] <= g) a = m; else b = m; } return a; };
  const em = (g) => { g = Math.max(0, Math.min(GT - .001, g)); const i = iDe(g), u = (g - PG[i]) / ((PG[i + 1] - PG[i]) || 1); return { x: VIA[i][0] + (VIA[i + 1][0] - VIA[i][0]) * u, y: VIA[i][1] + (VIA[i + 1][1] - VIA[i][1]) * u }; };
  const gPerto = (x, y) => { let m = 0, d = 1e9; for (let i = 0; i <= NP; i++) { const q = Math.hypot(VIA[i][0] - x, VIA[i][1] - y); if (q < d) { d = q; m = i; } } return PG[m]; };
  // um ponto na grama, do lado de lá da pista (para cima na tela)
  const pe = (g, dist) => { const a = em(g - 12), b = em(g + 12), p = em(g), dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy) || 1; let nx = dy / n, ny = -dx / n; if (ny > 0) { nx = -nx; ny = -ny; } return { x: p.x + nx * dist, y: p.y + ny * dist }; };

  // os números do protótipo (os mesmos do Início: 27 dias seguidos, 45 de 72 temas, os três simulados das bandeiras)
  const GERAL = { questoes: 1248, acerto: 71, dias: 27, temas: 45, total: 72 };
  const MAT = [['mat', 'Matemática', 'abaco', 71, 212], ['por', 'Português', 'livros', 78, 168], ['qui', 'Química', 'tubos', 58, 141], ['bio', 'Biologia', 'microscopio', 79, 236], ['fis', 'Física', 'pendulo', 52, 96],
    ['his', 'História', 'ampulheta', 70, 118], ['geo', 'Geografia', 'globo', 73, 104], ['ing', 'Inglês', 'balao', 81, 87], ['fs', 'Filosofia e Sociologia', 'justica', 66, 86]];
  const NIVEIS = [['Básico', 84, 84], ['Intermediário', 69, 118], ['Avançado', 46, 94]];   // nome, acerto e largura do bloco (a altura é o acerto)
  const ERRA = [['fis', 'F11', 'Eletricidade e circuitos', 38], ['qui', 'Q04', 'Mol e estequiometria', 44], ['mat', 'M13', 'Combinatória e probabilidade', 47]];
  const sims = () => $$('.pf.res').map((f) => { const t = String(f.getAttribute('title') || ''), c = t.lastIndexOf(': '); return { i: f.dataset.i || 0, nome: c > 0 ? t.slice(0, c) : t, n: parseInt(t.slice(c + 2), 10) || 0, melhor: /melhor/.test(t) }; });

  // cam: onde a janela da pista começa (x do mundo) em cada parada, na tela larga (1440) e na de 1280
  const PARADAS = [
    { nome: 'Largada', g: 0, cam: [0, 0] },
    { nome: 'Matérias', p: [1130, 445], cam: [510, 400] },
    { nome: 'Simulados', p: [1700, 385], cam: [1350, 1350] },
    { nome: 'Onde você erra', p: [2108, 408], cam: [W, 1620] },
    { nome: 'Chegada', g: GT, cam: [W, W] },
  ];
  PARADAS.forEach((p) => { if (p.g == null) p.g = gPerto(p.p[0], p.p[1]); });

  const IC = {
    volta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg>',
    vai: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>',
    mao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>',
  };
  const pes = '<i class="pe a"></i><i class="pe b"></i>';

  const telaHtml = () => {
    const novo = raiz.dataset.aluno17 === 'novo', S = novo ? [] : sims(), prova = (!novo && window.__d28 && window.__d28.prova) || 'Sua prova';
    const pct = (n) => (novo ? '–' : `<span data-sobe29="${n}">${n}</span>%`);
    const q = novo ? 0 : GERAL.questoes, dias = novo ? 1 : GERAL.dias, temas = novo ? 0 : GERAL.temas;
    const placar = `<div class="pl29 placar rv29" data-rv data-da="0" style="left:552px;top:26px;width:226px;--pe:22px"><h2>Seu placar</h2>
      <p><b data-sobe29="${q}">${nf(q)}</b><span>questões</span></p><p><b>${pct(GERAL.acerto)}</b><span>de acerto</span></p><p><b data-sobe29="${dias}">${dias}</b><span>${dias === 1 ? 'dia seguido' : 'dias seguidos'}</span></p>${pes}</div>`;
    const totens = MAT.map(([id, nome, obj, n], i) => { const a = i < 5, x = a ? 812 + 108 * i : 866 + 108 * (i - 5), y = a ? 18 : 128;
      return `<button type="button" class="tt29 m-${id} rv29" data-rv data-mat="${id}" style="left:${x}px;top:${y}px" aria-expanded="false" aria-label="${nome}: ${novo ? 'nenhuma questão respondida' : n + '% de acerto'}"><span class="c"><img src="pro/${obj}.webp" alt="" width="62" height="62" draggable="false"><b>${pct(n)}</b></span></button>`; }).join('');
    const dif = S.length > 1 ? S[S.length - 1].n - S[0].n : 0, melhor = S.reduce((a, b) => Math.max(a, b.n), 0);
    const simB = `<div class="pl29 sim rv29" data-rv data-da="2" style="left:1388px;top:22px;width:198px;--pe:22px">${!S.length ? '<b class="g">0</b><p>simulados feitos. Cada um vira uma bandeira aqui.</p>'
      : S.length < 2 ? `<b class="g">${S[0].n}%</b><p>no seu primeiro simulado</p>`
        : `<b class="g">${dif > 0 ? '+' + dif : dif < 0 ? '−' + (-dif) : '0'} ${Math.abs(dif) === 1 ? 'ponto' : 'pontos'}</b><p>desde o primeiro simulado</p><p class="m">Melhor nota <b>${melhor}%</b></p>`}${pes}</div>`;
    const gA = gPerto(1405, 494), gB = gPerto(1662, 396);
    const band = S.map((s, i) => { const g = S.length === 1 ? (gA + gB) / 2 : gA + (gB - gA) * i / (S.length - 1), p = pe(g, 76);
      return `<div class="bd29 rv29${s.melhor ? ' melhor' : ''}" data-rv style="left:${p.x.toFixed(1)}px;top:${p.y.toFixed(1)}px"><button type="button" data-res="${esc(s.i)}" aria-label="${s.n}%, ${esc(s.nome)}${s.melhor ? ', a sua melhor nota' : ''}. Ver o resultado"><span class="g">
        <svg viewBox="-6 -116 128 116" aria-hidden="true"><path class="mastro" d="M0,0 L0,-108"/><circle cy="-110" r="5.5" fill="#8B5E3C"/><g class="pano"><path stroke-width="1.5" stroke-linejoin="round" d="M3,-102 L112,-98 L98,-74 L112,-50 L3,-46Z"/></g></svg>
        <span class="n"><span data-sobe29="${s.n}">${s.n}</span><small>%</small></span></span><span class="c">${esc(s.nome)}</span></button></div>`; }).join('');
    const erra = `<div class="pl29 erra rv29" data-rv data-da="3" style="left:1958px;top:8px;width:400px;--pe:16px"><h2>Onde você mais erra</h2>${novo ? '<p class="vazio29">Responda questões e os conteúdos que você mais erra aparecem aqui.</p>'
      : `<div class="erra29">${ERRA.map(([m, t, nome, n]) => `<button type="button" data-vai="t/${m}/${t}"><b>${n}%</b><small>de acerto</small><span>${nome}</span><em>Treinar</em></button>`).join('')}</div>`}${pes}</div>`;
    const pior = NIVEIS.reduce((a, b) => (b[1] < a[1] ? b : a)), altoDe = (n) => (novo ? 66 : Math.round(26 + n[1] * .96)), alto = Math.max(...NIVEIS.map(altoDe));
    const niveis = `<div class="ni29 rv29" data-rv data-da="3" style="left:1640px;top:${186 - alto}px;height:${alto}px" role="group" aria-label="Acerto por nível"><h2>Acerto por nível</h2>${NIVEIS.map((n) => `<div${n === pior && !novo ? ' class="pior"' : ''} style="width:${n[2]}px;height:${altoDe(n)}px"><b>${pct(n[1])}</b><span>${n[0]}</span></div>`).join('')}</div>`;
    const cheg = `<button type="button" class="ch29 rv29" data-rv data-parada="4" style="left:2432px;top:84px;width:200px"><small>Chegada</small><strong>${esc(prova)}</strong><span><b data-sobe29="${temas}">${temas}</b> de ${GERAL.total} temas</span><i><u style="--w:${Math.round(temas / GERAL.total * 100)}%"></u></i></button>`;
    return `<div class="es29" data-rota28="estatisticas">
      <header class="es29-cab"><button type="button" class="es29-volta t28-volta" data-vai="">${IC.volta}Início</button><h1 class="es29-h">Minhas estatísticas</h1>
        <nav class="es29-rota" aria-label="Paradas da pista">${PARADAS.map((p, i) => `<button type="button" data-p="${i}"${i ? '' : ' aria-current="true"'}>${p.nome}</button>`).join('')}</nav></header>
      <div class="es29-cena" tabindex="0" role="group" aria-label="A pista das suas estatísticas. As setas do teclado levam de uma parada a outra.">
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="bd29-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9F04F"/><stop offset="1" stop-color="#B0CD12"/></linearGradient><linearGradient id="bd29-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF8"/><stop offset="1" stop-color="#EDE5D2"/></linearGradient></defs></svg>
        <div class="es29-mundo"><img class="es29-fundo" src="${BASE}pista29.webp" alt="" width="${W}" height="${H}" draggable="false">
          <div class="es29-atras">${placar}${totens}${simB}${niveis}${band}${erra}${cheg}</div><div class="es29-cm" aria-hidden="true"></div><div class="es29-frente"><div class="bal29" hidden></div></div></div>
        <button type="button" class="es29-seta esq" aria-label="Parada anterior" disabled>${IC.volta}</button><button type="button" class="es29-seta dir" aria-label="Próxima parada">${IC.vai}</button>
        <p class="es29-dica">${IC.mao}Arraste a pista ou escolha uma parada</p>
      </div></div>`;
  };

  const monta = (el) => {
    const novo = raiz.dataset.aluno17 === 'novo';
    const cena = $('.es29-cena', el), mundo = $('.es29-mundo', el), cmEl = $('.es29-cm', el), bal = $('.bal29', el), chips = $$('.es29-rota button', el), setaE = $('.es29-seta.esq', el), setaD = $('.es29-seta.dir', el), dica = $('.es29-dica', el);
    const pv = window.__pv29, ZOOM = (pv && pv.ZOOM3) || .6618;
    // andar: a mesma medida da pista do Início (300 px por segundo no tamanho do tutorial), no tamanho daqui
    const VM = 300 * ZOOM * K, AC = 380 * ZOOM * K;
    let vw = cena.clientWidth || 1100, cam = 0, camAlvo = 0, segue = true, vcam = 0, inercia = false;
    let g = 0, gAlvo = 0, vel = 0, vmax = VM, ac = AC, dir = 1, correndo = false, giro = 0, parada = 0, vista = 0;
    let m = null, guarda = null, sprite = null, raf = 0, ant = 0, morto = false, assenta = 0, festaT = -1, suprime = -1e9, tRoda = 0, acompanha = false;
    const maxCam = () => Math.max(0, W - vw);
    const prende = (c) => Math.max(0, Math.min(maxCam(), c));
    const camDe = (i) => prende(PARADAS[i].cam[vw >= 1050 ? 0 : 1]);
    let revelaJa = null;
    const poeCam = () => { mundo.style.transform = `translate3d(${(-cam).toFixed(2)}px, 0, 0)`; if (revelaJa) revelaJa(); };
    // a parada mais perto do que está na tela (no fim da pista, com duas paradas na mesma janela, vale a chegada)
    const perto = () => { if (cam >= maxCam() - 2) return PARADAS.length - 1; let m2 = 0, d = 1e9; PARADAS.forEach((_, i) => { const q = Math.abs(camDe(i) - cam); if (q < d - .5) { d = q; m2 = i; } }); return m2; };
    const marca = (i) => { vista = i; chips.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); setaE.disabled = i <= 0; setaD.disabled = i >= PARADAS.length - 1; };
    const some = () => dica.classList.add('some');

    /* ----- o camaleão ----- */
    const volta = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
    // para onde o corpo aponta no chão, olhando um pouco à frente (ele começa a virar antes da curva)
    const rumo = (gg) => { const a = em(gg - 10 * dir), b = em(gg + 26 * dir); return Math.atan2(-(b.y - a.y) / SEN, b.x - a.x); };
    const poe = (dt) => {
      const p = em(g);
      if (m) { m.canvas.style.transform = `translate3d(${(p.x - 125 * K).toFixed(2)}px, ${(p.y - 184 * K).toFixed(2)}px, 0) scale(${K})`; giro += volta(rumo(g) - giro) * (dt == null ? 1 : 1 - Math.exp(-dt * 7.5)); m.S.giro = giro; }
      else if (sprite) sprite.style.transform = `translate3d(${p.x.toFixed(1)}px, ${(p.y + 16).toFixed(1)}px, 0) scale(${dir < 0 ? -K : K}, ${K})`;
    };
    const desenha = (dt) => { if (m) m.api.desenha(m.S, dt); };
    const parado = (expr) => { if (m) { giro = rumo(g); Object.assign(m.S, { expr, pulo: 0, encara: expr === 'feliz' ? 1 : 0 }); poe(); for (let i = 0; i < 24; i++) desenha(1 / 30); } else poe(); if (sprite) sprite.dataset.q = 'parado'; };
    // qualidade que se ajusta sozinha, como na pista do Início: se os quadros demorarem, menos pontos e, por último, sem a sombra projetada
    let mq = 16, nq = 0;
    const qualidade = (ms) => { if (!m) return; mq += (Math.min(ms, 250) - mq) * .15; if (++nq < 8) return; if (mq > 28 && m.S.escala > .5) { m.S.escala = Math.max(.5, m.S.escala - .25); nq = 0; mq = 20; } else if (mq > 40 && m.api.luzes.luz.castShadow) { m.api.luzes.luz.castShadow = false; nq = 0; mq = 24; } };
    const chega = () => {
      correndo = false; vel = 0; g = gAlvo;
      if (acompanha) { acompanha = false; camAlvo = camDe(parada); }
      if (m) Object.assign(m.S, { expr: 'feliz', encara: 1 });
      if (sprite) sprite.dataset.q = 'parado';
      if (parada === PARADAS.length - 1 && m) festaT = 0; else assenta = 26;
    };
    const quadro = (t) => {
      raf = 0; if (morto) return;
      const dt = Math.min(.1, ant ? (t - ant) / 1000 : 1 / 60); ant = t;
      let mexe = false;
      if (correndo) {
        qualidade(dt * 1000);
        // ficou para trás, fora da tela: entra pela borda (ninguém vê o salto)
        const x = em(g).x;
        if (dir > 0 ? x < cam - 190 : x > cam + vw + 190) { let gg = g, n = 0; while (Math.abs(gAlvo - gg) > 60 && n++ < 400) { const xx = em(gg).x; if (xx > cam - 170 && xx < cam + vw + 170) break; gg += 24 * dir; } if (gg !== g) { g = gg; giro = rumo(g); vel = Math.min(vel, VM); } }
        const falta = Math.abs(gAlvo - g);
        vel = Math.min(vmax, vel + ac * dt, Math.max(22, Math.sqrt(2 * ac * falta)));
        const dg = Math.min(vel * dt, falta); g += dir * dg;
        if (m) m.S.dist += dg / (ZOOM * K);
        if (sprite) sprite.dataset.q = Math.floor(g / 46) % 2 ? 'corre2' : 'corre1';
        poe(dt); desenha(dt);
        if (acompanha && segue) { const fim = camDe(parada), f = prende(em(g).x - vw / 2 + dir * 110); camAlvo = fim >= cam ? Math.min(fim, Math.max(camAlvo, f)) : Math.max(fim, Math.min(camAlvo, f)); }
        if (falta - dg <= .4) chega();
        mexe = true;
      } else if (festaT >= 0 && m) {
        // na chegada: assenta, pula comemorando e fica parado
        festaT += dt; const pu = (festaT - .3) / .85;
        m.S.expr = festaT < .3 ? 'neutro' : pu < 1 ? 'comemorando' : 'feliz'; m.S.pulo = pu > 0 && pu < 1 ? pu : 0; desenha(dt);
        if (festaT > 2.8) festaT = -1;
        mexe = true;
      } else if (assenta > 0) { assenta--; poe(dt); desenha(dt); mexe = true; }
      if (inercia) {
        cam += vcam * dt; vcam *= Math.exp(-dt * 4.2);
        if (cam <= 0 || cam >= maxCam() || Math.abs(vcam) < 14) { inercia = false; cam = prende(cam); poeCam(); aoParar(); } else { poeCam(); marca(perto()); }
        mexe = true;
      } else if (segue) {
        const d = camAlvo - cam;
        if (Math.abs(d) > .4) { cam += d * (1 - Math.exp(-dt * 4.6)); poeCam(); mexe = true; } else if (cam !== camAlvo) { cam = camAlvo; poeCam(); }
      }
      if (mexe) pede(); else ant = 0;
    };
    const pede = () => { if (!raf && !morto) raf = requestAnimationFrame(quadro); };
    // vai até uma parada: a câmera desliza e o camaleão corre pela pista até lá
    const vaiPara = (i, o = {}) => {
      i = Math.max(0, Math.min(PARADAS.length - 1, i));
      parada = i; paradaVolta = i; if (!o.semCamera) { marca(i); segue = true; inercia = false; camAlvo = camDe(i); }
      if (!o.comBalao) fechaBal();
      const alvo = PARADAS[i].g;
      if (calmo || o.jaLa) { correndo = false; g = gAlvo = alvo; dir = 1; festaT = -1; parado('feliz'); if (!o.semCamera) { cam = camAlvo; poeCam(); } return; }
      if (Math.abs(alvo - g) < 1) { pede(); return; }
      const d2 = alvo > g ? 1 : -1; if (d2 !== dir) { dir = d2; vel = 0; }
      // viagem longa: mais depressa, e arrancando mais forte, para nenhuma passar de uns 5 segundos
      gAlvo = alvo; vmax = Math.min(VM * 3, Math.max(VM, Math.abs(gAlvo - g) / 2.8)); ac = AC * vmax / VM;
      correndo = true; festaT = -1; assenta = 0;
      // pedida por uma parada, com o camaleão à vista: a câmera vai junto com ele, e a pista passa com as placas
      const xa = em(g).x; acompanha = !o.semCamera && xa > cam - 60 && xa < cam + vw + 60; if (acompanha) camAlvo = cam;
      if (m) Object.assign(m.S, { expr: 'neutro', pulo: 0, encara: 0 });
      pede();
    };
    // a pista parou de andar na mão do aluno: o camaleão vai para a parada mais perto do que está na tela
    function aoParar() { const i = perto(); marca(i); if (i !== parada || Math.abs(PARADAS[i].g - g) > 1) vaiPara(i, { semCamera: true }); }

    /* ----- o motor 3D: o mesmo do Início ----- */
    const fazSprite = () => {
      sprite = document.createElement('div'); sprite.className = 'es29-sprite'; sprite.dataset.q = 'parado';
      sprite.innerHTML = `<img data-q="corre1" src="${BASE}cm-corre1.webp" width="157" height="115" alt=""><img data-q="corre2" src="${BASE}cm-corre2.webp" width="145" height="116" alt=""><img data-q="parado" src="${BASE}cm-parado.webp" width="140" height="111" alt="">`;
      cmEl.append(sprite); poe();
    };
    // a pista do Início para onde estiver e não toca mais no camaleão até a volta
    window.__fora29 = true;
    try { if (window.__pista && window.__pista.fim) window.__pista.fim(); } catch (e) { /* a pista do Início ainda não começou */ }
    (async () => {
      let mm = null;
      try { if (pv) { if (window.__vai24) window.__vai24('estatisticas'); mm = await pv.pegaMotor(); } } catch (e) { mm = null; }
      if (morto) return;
      if (!mm || mm.erro) { fazSprite(); return; }
      const c = mm.canvas;
      guarda = { css: c.style.cssText, oculto: c.hidden, S: { ...mm.S, cam: { ...mm.S.cam } }, sombra: mm.api.luzes.luz.castShadow };
      m = mm; cmEl.append(c); c.hidden = false; c.onclick = null; c.style.transformOrigin = '0 0';
      m.S.escala = guarda.S.escala < 1 ? guarda.S.escala : 1.3;
      if (correndo) { giro = rumo(g); Object.assign(m.S, { expr: 'neutro', pulo: 0, encara: 0 }); poe(); desenha(1 / 60); } else parado('feliz');
    })();

    /* ----- o que aparece quando entra na tela ----- */
    const sobe = (x) => { const n = +x.dataset.sobe29; if (calmo || !n) { x.textContent = nf(n); return; } const t0 = performance.now(); x.textContent = '0';
      const q = (t) => { if (morto) return; const u = Math.min(1, (t - t0) / 760); x.textContent = nf(Math.round(n * (1 - Math.pow(1 - u, 3)))); if (u < 1) requestAnimationFrame(q); }; requestAnimationFrame(q); };
    const fechaBal = () => { if (bal.hidden) return; bal.hidden = true; $$('.tt29[aria-expanded="true"]', el).forEach((b) => b.setAttribute('aria-expanded', 'false')); };
    // cada peça com o seu lugar no mundo (a bandeira é um ponto: o pano vai de 10 px antes a 122 px depois do mastro)
    const PECAS = $$('[data-rv]', el).map((x) => (x.classList.contains('bd29') ? { el: x, x0: x.offsetLeft - 10, x1: x.offsetLeft + 122, on: false, viu: false } : { el: x, x0: x.offsetLeft, x1: x.offsetLeft + x.offsetWidth, on: false, viu: false }));
    const revela = () => {
      let k = 0;
      PECAS.forEach((q) => {
        const dentro = q.x0 >= cam - 3 && q.x1 <= cam + vw + 3;
        if (dentro === q.on) return; q.on = dentro;
        q.el.style.transitionDelay = dentro && !calmo ? (70 * k++) + 'ms' : '0ms'; q.el.classList.toggle('on', dentro);
        if (dentro && !q.viu) { q.viu = true; $$('[data-sobe29]', q.el).forEach(sobe); }
        if (!dentro && q.el.getAttribute('aria-expanded') === 'true') fechaBal();
      });
    };

    /* ----- o balão de uma matéria ----- */
    const abreBal = (b, peloTeclado) => {
      const aberto = b.getAttribute('aria-expanded') === 'true'; fechaBal(); if (aberto) return;
      const d = MAT.find((x) => x[0] === b.dataset.mat); if (!d) return;
      b.setAttribute('aria-expanded', 'true'); bal.className = 'bal29 m-' + d[0];
      bal.innerHTML = `<p class="pz-mat">${d[1]}</p><p class="d">${novo ? 'Você ainda não respondeu questões desta matéria.' : `<b>${d[3]}%</b> de acerto em <b>${d[4]}</b> questões`}</p><button type="button" class="pz-tecla" data-vai="m/${d[0]}" aria-label="Treinar ${d[1]}">Treinar</button>`;
      const x = b.offsetLeft + b.offsetWidth / 2, l = Math.max(cam + 12, Math.min(cam + vw - 248, x - 118));
      bal.style.left = l + 'px'; bal.style.top = (b.offsetTop + b.offsetHeight + 14) + 'px'; bal.style.setProperty('--seta', (x - l) + 'px'); bal.hidden = false;
      if (peloTeclado) { const t = $('[data-vai]', bal); if (t) t.focus({ preventScroll: true }); }
      if (parada !== 1 || Math.abs(PARADAS[1].g - g) > 1) vaiPara(1, { semCamera: true, comBalao: true });
    };

    /* ----- a mão do aluno: arrastar, roda do mouse, teclado, setas e paradas ----- */
    let pd = null;
    cena.addEventListener('pointerdown', (e) => { if (e.button) return; if (e.target.closest('.es29-seta, .bal29')) return; pd = { id: e.pointerId, x0: e.clientX, cam0: cam, moveu: false, ux: e.clientX, ut: e.timeStamp, v: 0 }; });
    cena.addEventListener('pointermove', (e) => {
      if (!pd || e.pointerId !== pd.id) return;
      const dx = e.clientX - pd.x0;
      if (!pd.moveu) { if (Math.abs(dx) < 7) return; pd.moveu = true; segue = false; inercia = false; acompanha = false; cena.classList.add('arrasta'); try { cena.setPointerCapture(pd.id); } catch (er) { /* segue sem prender o ponteiro */ } some(); fechaBal(); }
      const dtm = Math.max(1, e.timeStamp - pd.ut); pd.v = pd.v * .55 + ((pd.ux - e.clientX) / dtm * 1000) * .45; pd.ux = e.clientX; pd.ut = e.timeStamp;
      cam = prende(pd.cam0 - dx); poeCam(); marca(perto());
    });
    const solta = (e) => {
      if (!pd || e.pointerId !== pd.id) return;
      const p = pd; pd = null; cena.classList.remove('arrasta'); if (!p.moveu) return;
      suprime = performance.now();
      if (calmo || e.timeStamp - p.ut > 90 || Math.abs(p.v) < 90) aoParar(); else { vcam = Math.max(-2600, Math.min(2600, p.v)); inercia = true; pede(); }
    };
    cena.addEventListener('pointerup', solta); cena.addEventListener('pointercancel', solta);
    // depois de arrastar, o clique que sobra não abre nada
    cena.addEventListener('click', (e) => { if (performance.now() - suprime < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
    cena.addEventListener('wheel', (e) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0; if (!dx) return;
      e.preventDefault(); segue = false; inercia = false; acompanha = false; cam = prende(cam + dx); poeCam(); marca(perto()); some(); fechaBal(); clearTimeout(tRoda); tRoda = setTimeout(() => { if (!morto) aoParar(); }, 260);
    }, { passive: false });
    cena.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !bal.hidden) { const b = $('.tt29[aria-expanded="true"]', el); fechaBal(); if (b) b.focus({ preventScroll: true }); e.stopPropagation(); return; }
      const k = { ArrowRight: vista + 1, ArrowLeft: vista - 1, Home: 0, End: PARADAS.length - 1 }[e.key]; if (k == null) return;
      e.preventDefault(); some(); vaiPara(k);
    });
    chips.forEach((b) => b.addEventListener('click', () => { some(); vaiPara(+b.dataset.p); }));
    setaE.addEventListener('click', () => { some(); vaiPara(vista - 1); });
    setaD.addEventListener('click', () => { some(); vaiPara(vista + 1); });
    cena.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('.es29-seta, .bal29, [data-vai]')) return;
      const tot = t.closest('.tt29'); if (tot) { some(); abreBal(tot, e.detail === 0); return; }
      const ban = t.closest('.bd29 button'); if (ban) { window.vai14('res/' + ban.dataset.res); return; }
      const ch = t.closest('[data-parada]'); if (ch) { some(); vaiPara(+ch.dataset.parada); return; }
      fechaBal();
      // clicou no camaleão: ele pula
      const c = cena.getBoundingClientRect(), p = em(g), x = e.clientX - c.left + cam, y = e.clientY - c.top;
      if (m && !calmo && !correndo && festaT < 0 && Math.abs(x - p.x) < 100 && y < p.y + 24 && y > p.y - 150) { festaT = .3; pede(); return; }
      // clicou numa placa: ele vai até a parada dela
      const pl = t.closest('[data-da]'); if (pl) { some(); vaiPara(+pl.dataset.da); }
    });
    // o foco num botão fora da tela traz a pista até ele (e a janela da pista não rola por dentro)
    cena.addEventListener('scroll', () => { if (cena.scrollLeft) cena.scrollLeft = 0; if (cena.scrollTop) cena.scrollTop = 0; });
    mundo.addEventListener('focusin', () => { cena.scrollLeft = 0; cena.scrollTop = 0; });
    // o foco saiu do balão para outro lugar: o balão fecha
    bal.addEventListener('focusout', (e) => { const p = e.relatedTarget; if (p && !bal.contains(p) && !(p.classList && p.classList.contains('tt29'))) fechaBal(); });
    const mede = () => { const w = cena.clientWidth; if (!w || w === vw) return; vw = w; cam = prende(cam); if (segue) camAlvo = camDe(vista); poeCam(); revela(); pede(); };
    let ro = null; try { ro = new ResizeObserver(mede); ro.observe(cena); } catch (e) { ro = null; }

    revelaJa = revela;
    vaiPara(paradaVolta, { jaLa: true }); revela();
    const sai = () => {
      morto = true; cancelAnimationFrame(raf); clearTimeout(tRoda); if (ro) ro.disconnect();
      window.__fora29 = false;
      if (m && guarda) {
        // o camaleão volta para a pista do Início, que o põe de novo no lugar dele
        const c = m.canvas; c.remove(); c.style.cssText = guarda.css; c.hidden = guarda.oculto; Object.assign(m.S, guarda.S); m.api.luzes.luz.castShadow = guarda.sombra;
      }
      const fica = () => { try { if (raiz.dataset.aluno17 === 'novo') window.__pista.teste(0); else window.__pista.fim(); } catch (e) { /* sem a pista do Início */ } };
      try { const p = window.__pista && window.__pista.adota && window.__pista.adota(); if (p && p.then) p.then(fica); else fica(); } catch (e) { fica(); }
    };
    return { el, sai, vaiPara, estado: () => ({ parada, vista, cam, camAlvo, vw, g, gAlvo, GT, correndo, festa: festaT >= 0, motor: m ? '3d' : sprite ? '2d' : 'nenhum', escala: m ? m.S.escala : 0, ms: mq, x: em(g).x, y: em(g).y, paradas: PARADAS.map((p, i) => ({ nome: p.nome, g: p.g, cam: camDe(i) })), pecas: PECAS.map((q) => [q.el.className.split(' ')[0], q.x0, q.x1, q.on]) }) };
  };

  /* ----- a tela entra no mesmo mecanismo das outras: "estatisticas" é uma rota do protótipo ----- */
  let vivo = null, rotaAgora = '', paradaVolta = 0;
  const tela28 = window.tela28;
  window.tela28 = (r) => {
    const veio = rotaAgora; rotaAgora = String(r || '');
    if (rotaAgora === 'estatisticas') { if (!veio) paradaVolta = 0; return { menu: '#/', titulo: 'Minhas estatísticas', html: telaHtml() }; }
    const t = tela28 ? tela28(r) : null;
    // quem saiu da pista para outra tela volta para a pista, não para o Início
    if (t && veio === 'estatisticas' && typeof t.html === 'string') t.html = t.html.replace('data-vai="">Voltar ao Início<', 'data-vai="estatisticas">Voltar às estatísticas<');
    return t;
  };
  const destino = $('.conteudo.d14');
  const confere = () => { const el = destino && $('.es29', destino); if (el && (!vivo || vivo.el !== el)) { if (vivo) vivo.sai(); vivo = monta(el); avisaFora(); } else if (!el && vivo) { vivo.sai(); vivo = null; } };
  if (destino) new MutationObserver(confere).observe(destino, { childList: true });
  // ao voltar das estatísticas, o foco volta para "Ver todas"
  const foco28 = window.foco28;
  window.foco28 = () => { const x = foco28 ? foco28() : null; if (rotaAgora !== 'estatisticas') return x; rotaAgora = ''; const b = $('.pv-todos'); return b && b.getClientRects().length ? b : x; };
  window.__es29 = { estado: () => (vivo ? vivo.estado() : null), vaiPara: (i) => vivo && vivo.vaiPara(i), VIA, PARADAS };
  // para abrir direto na pista (o quadro de fora e os testes)
  if (/[?&]abre29=estatisticas(&|$)/.test(location.search)) setTimeout(() => { if (window.vai14) window.vai14('estatisticas'); }, 500);
})();
