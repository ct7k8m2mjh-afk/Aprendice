// Figura do ciclo trigonométrico desenhada NA PAUTA (cópia adaptada de ../comum/ciclo.js para o Modelo 3).
// O que muda em relação ao motor comum:
//  - o desenho sai em tamanho real (1 unidade = 1px), com o centro em cima de uma linha e o raio igual a um número inteiro de pautas;
//  - todo rótulo (sen, cos, A, P, 1, quadrantes, ângulos notáveis) tem a linha de base numa pauta (y múltiplo de 30);
//  - a legenda não é desenhada aqui: o motor entrega as linhas prontas (op.legenda) para a página escrever na coluna das perguntas.
// Uso: const c = CicloPauta.cria(el, {raio: 150, folga: true, legenda: fn});  c.cena('reducao');  c.angulo(150, 800);  c.para();
(function () {
  const NS = 'http://www.w3.org/2000/svg', PAUTA = 30, rad = (g) => g * Math.PI / 180;
  const mk = (t, a, pai) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (pai) pai.appendChild(e); return e; };
  const NOT = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  const raiz = (x) => `<span class="rz"><svg class="rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8"/></svg><span>${x}</span><span class="rz-l">raiz de ${x}</span></span>`;
  const pedaco = (s) => s.replace(/√(\d+)/g, (_, n) => raiz(n));
  const fr = (s) => { if (!s.includes('/')) return pedaco(s); const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/'); const f = `<span class="fr" data-frac><span>${pedaco(a)}</span><span>${pedaco(b)}</span></span>`; return m ? `<span class="nq">−${f}</span>` : f; };
  function exato(g) { // [cos, sen] exatos para múltiplos de 30 e 45, senão null
    const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
    if (!(esp in NOT)) return null; const [c, s] = NOT[esp], neg = (v, m) => (m && v !== '0' ? '−' : '') + v;
    return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
  }
  function emPi(g) { const m = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' }; return m[g] || null; }
  const naPauta = (y) => Math.round(y / PAUTA) * PAUTA;
  const FLAGS = { giro: { arco: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 }, quadrantes: { quad: 1, arco: 1 }, coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1 }, sinais: { proj: 1, quad: 1, sinal: 1, vals: 1 }, notaveis: { proj: 1, not: 1, vals: 1 }, reducao: { proj: 1, esp: 1, vals: 1, arco: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1 }, pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1 }, livre: { proj: 1, arco: 1, vals: 1, tri: 1 } };
  // quantas linhas a legenda da cena pode ter (no máximo): o ângulo e cada leitura
  const linhasLegenda = (nome) => { const f = FLAGS[nome] || FLAGS.livre; return 1 + (f.rad1 ? 2 : 0) + (f.compr ? 1 : 0) + (f.voltas ? 2 : 0) + (f.vals ? 2 : 0) + (f.sinal ? 1 : 0) + (f.pit ? 2 : 0) + (f.esp ? 1 : 0); };
  // a última linha da legenda pode ter fração (o ângulo em π, ou o valor do seno): o denominador desce uns 7px abaixo dela
  const fracNoFim = (nome) => { const f = FLAGS[nome] || FLAGS.livre; return !(f.rad1 || f.compr || f.sinal || f.pit || f.esp); };

  function cria(el, op = {}) {
    const RAIO = op.raio || 150, ME = 26, MD = 58, C = ME + RAIO, CY = RAIO + 2 * PAUTA, W = ME + 2 * RAIO + MD, H = 2 * RAIO + 2 * PAUTA + (op.folga ? PAUTA : 0);
    el.classList.add('ciclo'); el.innerHTML = ''; el.style.width = W + 'px'; el.style.height = H + 'px';
    const svg = mk('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'group', 'aria-label': 'Ciclo trigonométrico' }, el);
    const g0 = mk('g', {}, svg);
    const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${C},${CY} L${C + RAIO * Math.cos(rad(q * 90))},${CY - RAIO * Math.sin(rad(q * 90))} A${RAIO},${RAIO} 0 0 0 ${C + RAIO * Math.cos(rad(q * 90 + 90))},${CY - RAIO * Math.sin(rad(q * 90 + 90))} Z`, class: 'c-quad' }, g0));
    // o eixo do cosseno é a própria pauta do centro; o do seno sobe até o rótulo, uma pauta acima do círculo, e embaixo só passa do
    // círculo quando há folga (sem ela, termina no círculo e não entra no bloco de baixo)
    mk('line', { x1: C - RAIO - 16, y1: CY, x2: W - 2, y2: CY, class: 'c-eixo' }, g0); mk('line', { x1: C, y1: PAUTA - 16, x2: C, y2: CY + RAIO + (op.folga ? 16 : 0), class: 'c-eixo' }, g0);
    mk('circle', { cx: C, cy: CY, r: RAIO, class: 'c-circ' }, g0);
    const tx = (x, y, t, cl, anc) => { const e = mk('text', { x, y, class: 'c-t ' + (cl || ''), 'text-anchor': anc || 'start' }, svg); e.textContent = t; return e; };
    tx(C + RAIO + 27, CY, 'cos', 'c-cos'); tx(C + 9, PAUTA, 'sen', 'c-sen');
    // quadrantes: nos cantos, fora do círculo, cada nome sentado numa pauta
    const qx = 0.82 * RAIO, cima = CY - RAIO + (RAIO >= 120 ? PAUTA : 0), baixo = CY + Math.ceil((0.57 * RAIO + 18) / PAUTA) * PAUTA;
    const qPos = [[1, cima, cima - PAUTA, cima + PAUTA], [-1, cima, cima - PAUTA, cima + PAUTA], [-1, baixo, baixo + PAUTA, baixo - PAUTA], [1, baixo, baixo + PAUTA, baixo - PAUTA]];   // [lado, pauta normal, desvio por fora, desvio por dentro]
    const qRot = ['1.º', '2.º', '3.º', '4.º'].map((t, k) => tx(C + qPos[k][0] * qx, qPos[k][1], t, 'c-q', qPos[k][0] > 0 ? 'start' : 'end'));
    const gNot = mk('g', { class: 'c-not' }, svg);
    // x do rótulo numa pauta y: por fora do círculo, afastado do ponto
    const xNot = (y, c) => { const yc = y - 5 - CY, h = Math.sqrt(Math.max(0, (RAIO + 9) * (RAIO + 9) - yc * yc)); return C + Math.sign(c) * Math.max(h, Math.abs((RAIO + 12) * c)); };
    const NOTS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330].map((a) => {
      const c = Math.cos(rad(a)), s = Math.sin(rad(a)); mk('circle', { cx: C + RAIO * c, cy: CY - RAIO * s, r: 3 }, gNot);
      if (a === 90) return { a, c, s, y: PAUTA, x: C - 9, anc: 'end' };
      if (a === 270) return { a, c, s, y: op.folga ? CY + RAIO + PAUTA : CY + RAIO - PAUTA, x: C - 9, anc: 'end' };
      if (a === 0) return { a, c, s, y: CY + PAUTA, x: C + RAIO + 9, anc: 'start' };
      const y = naPauta(CY - (RAIO + 17) * s + 5); return { a, c, s, y, x: xNot(y, c), anc: c > 0 ? 'start' : 'end', livre: true };
    });
    // com raio pequeno, dois vizinhos (30° e 45°) podem cair na mesma pauta: o mais perto do eixo desce (ou sobe) uma pauta
    for (const n of NOTS) { if (!n.livre) continue; const viz = NOTS.find((m) => m !== n && m.livre && m.y === n.y && Math.sign(m.c) === Math.sign(n.c)); if (viz && Math.abs(n.s) < Math.abs(viz.s)) { n.y += n.s > 0 ? PAUTA : -PAUTA; n.x = xNot(n.y, n.c); } }
    const tNot = NOTS.map((n) => { const t = mk('text', { x: n.x, y: n.y, class: 'c-t c-n', 'text-anchor': n.anc }, gNot); t.textContent = n.a + '°'; return { n, t }; });
    const arco = mk('path', { class: 'c-arco' }, svg), arcoR = mk('path', { class: 'c-arco c-arcoR' }, svg);
    const esp = mk('g', { class: 'c-esp' }, svg), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'c-liga' }, esp);
    const tri = mk('path', { class: 'c-tri' }, svg);
    const lcos = mk('line', { class: 'c-lcos' }, svg), lsen = mk('line', { class: 'c-lsen' }, svg), raio = mk('line', { class: 'c-raio' }, svg);
    const pj1 = mk('line', { class: 'c-pj' }, svg), pj2 = mk('line', { class: 'c-pj' }, svg);
    mk('circle', { cx: C + RAIO, cy: CY, r: 4, class: 'c-A' }, svg); const rotA = tx(C + RAIO + 8, CY, 'A', 'c-n');
    const P = mk('circle', { r: 8, class: 'c-P' }, svg), rotP = tx(0, 0, 'P', 'c-rp'), um = tx(0, 0, '1', 'c-um');
    const cobre = (t, px, py) => { let b; try { b = t.getBBox(); } catch (e) { return false; } if (!b.width) return false; const r = 10; return b.x < px + r && b.x + b.width > px - r && b.y < py + r && b.y + b.height > py - r; };
    let ang = 40, cenaAt = 'livre', raf = 0, ouv = [], f = {}, segDe = 40;
    let roteiro = null, etapa = 0, rodando = false, aluno = false;   // estado da cena: em que etapa do roteiro está, se ainda anda, se o ângulo veio do aluno
    function arcD(a, r) { const n = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = C + r * Math.cos(rad(n)), y = CY - r * Math.sin(rad(n)); return `M${C + r},${CY} A${r},${r} 0 ${Math.abs(n) > 180 ? 1 : 0} ${n > 0 ? 0 : 1} ${x},${y}`; }
    function des() {
      const n = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = C + RAIO * c, y = CY - RAIO * s, q = Math.min(3, Math.floor(n / 90)), noEixo = Math.abs(n / 90 - Math.round(n / 90)) < 0.004;
      el.dataset.cena = cenaAt; P.setAttribute('cx', x); P.setAttribute('cy', y);
      // rótulo P: ao lado do ponto, por fora do círculo, sempre com a base numa pauta
      { const sx = c >= 0 ? 1 : -1; let ly = naPauta(y + 5 - 13 * s);
        // perto de A (seno quase zero, à direita) o P cairia em cima de "A" e de "cos": sobe (ou desce) uma pauta
        if (ly === CY && c > 0) ly = s >= 0 ? CY - PAUTA : CY + PAUTA;
        const yc = ly - 6 - CY, h = Math.sqrt(Math.max(0, (RAIO + 10) * (RAIO + 10) - yc * yc));
        const lx = sx > 0 ? Math.max(x + 13, C + h) : Math.min(x - 13, C - h);
        rotP.setAttribute('x', lx); rotP.setAttribute('y', ly); rotP.setAttribute('text-anchor', sx > 0 ? 'start' : 'end');
        // se o P cair na pauta do nome do quadrante, o nome vai para a pauta de fora (ou, se ela sair da figura, para a de dentro, um pouco mais longe do círculo)
        qRot.forEach((t, k) => { const perto = k === q && ly === qPos[k][1] && Math.abs(lx - (C + qPos[k][0] * qx)) < 44; let yq = qPos[k][1], xq = C + qPos[k][0] * qx;
          if (perto) { if (qPos[k][2] >= PAUTA && qPos[k][2] <= H) yq = qPos[k][2]; else { yq = qPos[k][3]; xq = C + qPos[k][0] * (qx + 8); } }
          t.setAttribute('y', yq); t.setAttribute('x', xq); }); }
      raio.setAttribute('x1', C); raio.setAttribute('y1', CY); raio.setAttribute('x2', x); raio.setAttribute('y2', y);
      // o "1" do raio: na pauta mais perto do meio do raio, afastado do traço
      { let ly, lx, anc = 'middle';
        if (Math.abs(s) > 0.22) { ly = naPauta(CY - RAIO * s / 2 + 5); const yc = ly - 5.5, t = Math.min(0.86, Math.max(0.14, (CY - yc) / (RAIO * s))), xr = C + t * RAIO * c, lado = (c * s >= 0) ? -1 : 1; lx = xr + lado * 11; anc = lado < 0 ? 'end' : 'start'; }
        else { ly = CY + (s >= 0 ? -PAUTA : PAUTA); lx = C + RAIO * c / 2; }
        um.setAttribute('x', lx); um.setAttribute('y', ly); um.setAttribute('text-anchor', anc); um.style.display = f.tri ? '' : 'none';
        if (f.tri && Math.abs(s) > 0.22 && cobre(um, x, y)) { const xr = 2 * (anc === 'end' ? lx + 11 : lx - 11) - lx; um.setAttribute('x', xr); um.setAttribute('text-anchor', anc === 'end' ? 'start' : 'end'); } }
      // ângulos notáveis: o rótulo que o ponto P cobriria se afasta para fora, na mesma pauta
      if (f.not) tNot.forEach(({ n, t }) => { t.setAttribute('x', n.x); if (cobre(t, x, y)) t.setAttribute('x', n.x + (n.anc === 'end' ? -14 : n.anc === 'start' ? 14 : 0)); });
      arco.setAttribute('d', arcD(Math.abs(ang) >= 360 ? 359.99 * Math.sign(ang) : ang, f.compr ? RAIO : Math.round(RAIO * 0.23))); arco.style.display = f.arco ? '' : 'none'; arco.classList.toggle('c-grosso', !!f.compr);
      arcoR.setAttribute('d', arcD(180 / Math.PI, RAIO)); arcoR.style.display = f.rad1 ? '' : 'none';
      const sh = (e, on) => { e.style.display = on ? '' : 'none'; };
      [lcos, lsen, pj1, pj2].forEach((e) => sh(e, f.proj));
      lcos.setAttribute('x1', C); lcos.setAttribute('y1', CY); lcos.setAttribute('x2', x); lcos.setAttribute('y2', CY);
      lsen.setAttribute('x1', f.tri ? x : C); lsen.setAttribute('y1', CY); lsen.setAttribute('x2', f.tri ? x : C); lsen.setAttribute('y2', y);
      pj1.setAttribute('x1', x); pj1.setAttribute('y1', y); pj1.setAttribute('x2', x); pj1.setAttribute('y2', CY); pj2.setAttribute('x1', x); pj2.setAttribute('y1', y); pj2.setAttribute('x2', C); pj2.setAttribute('y2', y); sh(pj2, f.proj && !f.tri);
      tri.setAttribute('d', `M${C},${CY} L${x},${CY} L${x},${y} Z`); sh(tri, f.tri);
      quad.forEach((p, k) => { sh(p, f.quad); p.classList.toggle('on', k === q && !noEixo); }); qRot.forEach((t) => sh(t, f.quad)); sh(gNot, f.not); sh(rotA, !f.not); sh(rotP, !f.not);
      const al = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n, ex = C + RAIO * Math.cos(rad(al)), ey = CY - RAIO * Math.sin(rad(al));
      sh(esp, f.esp && q > 0 && !noEixo); espR.setAttribute('x1', C); espR.setAttribute('y1', CY); espR.setAttribute('x2', ex); espR.setAttribute('y2', ey); espP.setAttribute('cx', ex); espP.setAttribute('cy', ey); espL.setAttribute('x1', ex); espL.setAttribute('y1', ey); espL.setAttribute('x2', x); espL.setAttribute('y2', y);
      // a legenda escreve o ângulo arredondado; cosseno e seno saem desse mesmo ângulo, para os números baterem com o que está escrito
      const g = Math.round(ang), e = exato(g), pi = emPi(g), gt = String(g).replace('-', '−'), g360 = ((g % 360) + 360) % 360, num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
      const cg = Math.cos(rad(g)), sgv = Math.sin(rad(g));
      const sg = (v) => Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−';
      // legenda: uma linha de caderno para cada informação (a página escreve na pauta)
      const L = [{ c: 'ang', h: `${gt}°${pi ? `<small> = ${fr(pi)} rad</small>` : ''}` }];
      if (f.rad1) { L.push({ c: 'leit', h: 'arco destacado = 1 raio' }); L.push({ c: 'leit', h: '= <b>1 rad</b> ≈ 57,3°' }); }
      if (f.compr) L.push({ c: 'leit', h: `arco = <b>${num(rad(Math.abs(ang)))}</b> raio(s)` });
      if (f.voltas) { if (g < 0) { L.push({ c: 'leit', h: 'termina no mesmo' }); L.push({ c: 'leit', h: `ponto que <b>${g360}°</b>` }); } else { L.push({ c: 'leit', h: `${Math.floor(g / 360)} volta(s) inteira(s)` }); L.push({ c: 'leit', h: `+ <b>${g360}°</b>` }); } }
      if (f.vals) { L.push({ c: 'leit cor-cos', h: `cos = <b>${e ? fr(e[0]) : num(cg)}</b>${f.sinal ? ` (${sg(cg)})` : ''}` }); L.push({ c: 'leit cor-sen', h: `sen = <b>${e ? fr(e[1]) : num(sgv)}</b>${f.sinal ? ` (${sg(sgv)})` : ''}` }); }
      if (f.sinal) L.push({ c: 'leit', h: `tg: <b>${Math.abs(cg) < 0.0005 ? 'não existe' : sg(sgv / cg)}</b>` });
      if (f.pit) { L.push({ c: 'leit', h: 'sen² + cos² =' }); L.push({ c: 'leit', h: `${num(sgv * sgv)} + ${num(cg * cg)} = <b>1</b>` }); }
      if (f.esp && q > 0 && !noEixo) L.push({ c: 'leit', h: `ângulo espelho: <b>${Math.round(al)}°</b>` });
      if (op.legenda) op.legenda(L);
      P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360)); P.setAttribute('aria-valuetext', `${gt} graus, cosseno ${num(cg)}, seno ${num(sgv)}`); ouv.forEach((fn) => fn({ graus: g, cos: cg, sen: sgv, quadrante: noEixo ? 0 : q + 1, cena: cenaAt }));
    }
    function anima(ate, ms, fim) { cancelAnimationFrame(raf); const de = ang, t0 = performance.now(); segDe = de; if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ms) { ang = ate; des(); fim && fim(); return; }
      const passo = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ang = de + (ate - de) * e; des(); if (k < 1) raf = requestAnimationFrame(passo); else fim && fim(); }; raf = requestAnimationFrame(passo); }
    const ROT = { giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]], quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [320, 1000]], notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]], pitagoras: [[0, 0], [143, 1800]], livre: [[40, 0]] };
    let tempo = 0;
    const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
    function segue() {   // anda até a próxima etapa do roteiro e, no fim dela, espera e segue
      if (!roteiro || etapa >= roteiro.length) { rodando = false; return; }
      const [a, ms] = roteiro[etapa++]; rodando = true;
      anima(a, ms, () => { if (etapa >= roteiro.length) { rodando = false; return; } tempo = setTimeout(segue, etapa === 1 ? 250 : 900); }); }
    function cena(nome, semTocar) { cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; roteiro = ROT[cenaAt]; etapa = 0; aluno = false; cancelAnimationFrame(raf); clearTimeout(tempo);
      if (semTocar || calmo()) { ang = roteiro[roteiro.length - 1][0]; etapa = roteiro.length; rodando = false; des(); return api; }
      segue(); return api; }
    // a página redesenhou (Continuar, Esconder, Comparar...): a cena continua de onde estava; o ângulo que o aluno escolheu fica
    function retoma(st) {
      cenaAt = FLAGS[st.cena] ? st.cena : 'livre'; f = FLAGS[cenaAt]; roteiro = ROT[cenaAt]; ang = st.ang; aluno = st.aluno; etapa = st.etapa; cancelAnimationFrame(raf); clearTimeout(tempo); rodando = false;
      if (!st.rodando || aluno) { des(); return api; }
      if (calmo()) { ang = roteiro[roteiro.length - 1][0]; etapa = roteiro.length; des(); return api; }
      const [alvo, ms] = roteiro[Math.max(0, etapa - 1)], falta = alvo === st.de ? 0 : Math.min(1, Math.abs((alvo - ang) / (alvo - st.de)));
      rodando = true; des();
      anima(alvo, falta > 0.01 ? Math.max(150, ms * falta) : 0, () => { if (etapa >= roteiro.length) { rodando = false; return; } tempo = setTimeout(segue, 300); });
      return api; }
    function arrasta(ev) { const b = svg.getBoundingClientRect(), k = W / b.width, x = (ev.clientX - b.left) * k - C, y = CY - (ev.clientY - b.top) * k; let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
      for (const n of [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360]) if (Math.abs(a - n) < 3) a = n; cancelAnimationFrame(raf); clearTimeout(tempo); rodando = false; aluno = true; a = Math.round(a); ang = a >= 360 ? 0 : a; des(); }
    if (op.arrastar !== false) { let pega = false; el.classList.add('arrastavel');
      svg.addEventListener('pointerdown', (e) => { pega = true; svg.setPointerCapture(e.pointerId); arrasta(e); }); svg.addEventListener('pointermove', (e) => pega && arrasta(e)); svg.addEventListener('pointerup', () => { pega = false; }); svg.addEventListener('pointercancel', () => { pega = false; });
      P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo'); P.addEventListener('keydown', (e) => { const d = { ArrowLeft: 5, ArrowUp: 5, ArrowRight: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(raf); clearTimeout(tempo); rodando = false; aluno = true; ang = Math.round(ang / 5) * 5 + d; des(); } }); }
    const api = { cena, retoma, angulo: (g, ms) => { clearTimeout(tempo); anima(g, ms || 0); return api; }, aoMudar: (fn) => { ouv.push(fn); return api; }, para: () => { cancelAnimationFrame(raf); clearTimeout(tempo); },
      valor: () => ang, estado: () => ({ cena: cenaAt, ang, de: segDe, etapa, rodando, aluno }), largura: W, altura: H };
    cena(op.cena || 'livre', true); return api;
  }
  window.CicloPauta = { cria, exato, emPi, linhasLegenda, fracNoFim, medidas: (raio, folga) => ({ w: 26 + 2 * raio + 58, linhas: (2 * raio) / PAUTA + 2 + (folga ? 1 : 0) }) };
})();
