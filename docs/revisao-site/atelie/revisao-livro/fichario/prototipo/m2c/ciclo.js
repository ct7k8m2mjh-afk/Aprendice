// Figura do ciclo trigonométrico NA PAUTA (Modelo 2, Fichário). Cópia alterada de ../comum/ciclo.js.
// O que mudou em relação ao motor comum:
// - 1 unidade do SVG = 1px da tela, e o alto do SVG é o alto de uma linha da folha (pauta de 32px, base a 22px);
// - o eixo do cosseno é uma linha da pauta; o raio vale 32·n − 16, para sobrar uma linha para "sen" acima do círculo;
// - todo rótulo (<text>) recebe o y de uma linha da pauta. "P" e o "1" do raio pulam de linha quando o ponto anda;
// - as leituras (ângulo, cos, sen) são linhas de texto da folha: embaixo da figura grande ou ao lado da pequena.
// Uso: const c = Ciclo.cria(el, {n: 4, lado: false, cena: 'coordenadas', linhasLeg: 1});  c.cena('reducao');  c.angulo(150, 800);
// Cenas (as mesmas): giro, radiano, arco, quadrantes, coordenadas, sinais, notaveis, reducao, voltas, pitagoras, livre.
// Correção 1 (revisão independente de 20/12/2026):
// - "P" nunca na linha do nome dos quadrantes (A3); nomes dos ângulos notáveis ao lado do próprio ponto, sem cair (A4, B11);
// - leitura ao lado da figura pequena quebra em pontos certos, sem passar da folha (A2); ≈ e √ desenhados, nunca na fonte do sistema (M6);
// - com "reduzir movimento" a cena vai direto ao fim (M1); a fila da cena sobrevive quando a figura é refeita (M2);
// - arrastar não seleciona texto (M3); anel de foco no ponto P (M9); → e ↑ aumentam o ângulo (B8).
// Correção 2 (rodada 2 da revisão):
// - ao lado da figura, cos e sen numa linha só (B13) e a leitura pula a linha do eixo, onde ficam "A" e "cos" (B12);
// - nomes dos quadrantes 13px fora do círculo, e o nome que fica sob o ponto P esmaece enquanto ele passa (B15).
// Rodada 2 do ajuste (teste de entendimento com alunos simulados, 21/12/2026: entendimento/problemas-1.json):
// - L3: "sen", "cos" e "A" só quando a lição já os ensinou: nada nas cenas giro, radiano e arco; "A(1, 0)" nos quadrantes;
//   "sen", "cos" e "A" a partir das coordenadas;
// - L4: ponta de seta no fim do arquinho do giro (o sentido anti-horário fica à vista com a figura parada);
// - L13: na folha do exemplo (op.exemplo), a cena radiano fica sem o arco de 1 rad e sem a legenda dele;
// - L14: ângulo que não é inteiro sai com uma casa decimal (57,3°);
// - L19: na cena arco, "arco = 2π/3 ≈ 2,09 raios" (a fração de π junto do decimal); com op.raioEx, também o arco do exemplo;
// - L21: 0°, 90°, 180° e 270° nas pontas dos eixos, na cena quadrantes;
// - L24: x, y e θ nos catetos e no ângulo, na cena coordenadas; cos e sen nos catetos, na cena pitagoras;
// - L28: na cena coordenadas, o seno também no eixo vertical (de 0 até y), com o tracejado de P até o eixo;
// - L41: na cena reducao, o arco de α (entre o raio de P e o eixo horizontal), com a letra α, e o ponto "espelho" com o nome;
// - L52: na cena pitagoras, a fração junto do decimal quando o valor é um quinto exato (cos = −0,80 = −4/5).
// Rodada 4 (revisor/AJUSTE-RELATORIO-3.md e entendimento/problemas-2.json, canais "tela" e "figura"):
// - M4: o "1" do raio é posto depois do tracejado e da seta e só onde não encosta neles (troca de linha ou de lado);
// - B3: o θ fica junto do arquinho (dentro do ângulo ou logo depois da ponta da seta); sem lugar, não aparece;
// - B4: "A(1, 0)" esmaece sob o ponto P, como os outros nomes;
// - R2: na cena giro, a leitura mostra só os graus; R33: na cena sinais, os graus e só os sinais (cos (+), sen (−), tg: −);
// - R10: "1 raio" na linha do centro até P, na cor do arco de 1 rad; R12: "L" junto do arco e "r" no raio (no exemplo,
//   "r = 6 cm"); R20: x e y nas pontas dos eixos e + e − de cada lado (cena quadrantes); R21: o quadrante pintado mais claro;
// - R29: "y" também na barra do eixo vertical (cena coordenadas); R30: "A" abaixo do eixo, longe de "cos" (e, nos notáveis,
//   "cos" mais longe de "A" e "sen" mais longe de "90°");
// - R38: nos notáveis, só os pontos de 30°, 45°, 60° e dos eixos; R44: na redução, o arco do giro sai quando o de α aparece,
//   "ponto espelho" no ponto e "α (ângulo espelho)" na leitura, sem a linha entre P e o espelho;
// - R49: mais de uma volta é desenhada em espiral (cada volta um pouco maior); R55: na folha do exemplo da relação
//   fundamental, a leitura não mostra os graus e os catetos mostram o tamanho sem sinal (0,80 e 0,60).
// Rodada 5 (revisor/AJUSTE-RELATORIO-4.md e a 3.ª rodada do teste com alunos):
// - M1: com a leitura ao lado, o ponto espelho se chama "espelho" e fica a 24px da leitura, no mínimo; M2: o θ volta a aparecer
//   (até 30px do arquinho quando não há lugar mais perto); M3: na figura pequena com quadrantes, "cos" longe de "A";
// - a leitura na ordem da tabela: sen, cos, tg; o "P" também nos notáveis (o fio de chamada sob ele some); a cena da relação
//   fundamental não mostra os graus em nenhuma folha; "L" colado no arco e "r" no raio (na figura pequena, só "r").
// Os rótulos novos sentam numa linha da pauta e só aparecem onde não encostam em nada (traço, ponto, outro rótulo); a
// leitura embaixo da figura reserva as linhas da mais comprida entre os ângulos da cena, para a folha não pular.
(function () {
  const NS = 'http://www.w3.org/2000/svg', PA = 32, BASE = 22, rad = (g) => g * Math.PI / 180;
  const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mk = (t, a, pai) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (pai) pai.appendChild(e); return e; };
  const NOT = { 0: ['1', '0'], 30: ['√3/2', '1/2'], 45: ['√2/2', '√2/2'], 60: ['1/2', '√3/2'], 90: ['0', '1'] };
  // raiz com traço por cima (o "√" não existe nas fontes do site) e "≈" no traço da letra do texto
  const raiz = (x) => `<span class="rz" role="img" aria-label="raiz de ${x}"><svg class="rz-s" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.8 11.5 L5.2 19 L9.6 0.8"/></svg><span aria-hidden="true">${x}</span></span>`;
  const comRaiz = (s) => s.replace(/√(\d+)/g, (_, x) => raiz(x));
  const APROX = '<span class="aprox" role="img" aria-label="aproximadamente"></span>';
  const fr = (s) => { if (!s.includes('/')) return comRaiz(s); const m = s[0] === '−', [a, b] = (m ? s.slice(1) : s).split('/'); return (m ? '−' : '') + `<span class="fr" data-frac><span>${comRaiz(a)}</span><span>${b}</span></span>`; };
  function exato(g) { // [cos, sen] exatos para múltiplos de 30 e 45, senão null
    const n = ((g % 360) + 360) % 360, q = Math.floor(n / 90), esp = q === 0 ? n : q === 1 ? 180 - n : q === 2 ? n - 180 : 360 - n;
    if (!(esp in NOT)) return null; const [c, s] = NOT[esp], neg = (v, m) => (m && v !== '0' ? '−' : '') + v;
    return [neg(c, n > 90 && n < 270), neg(s, n > 180 && n < 360)];
  }
  function emPi(g) { const m = { 0: '0', 30: 'π/6', 45: 'π/4', 60: 'π/3', 90: 'π/2', 120: '2π/3', 135: '3π/4', 150: '5π/6', 180: 'π', 210: '7π/6', 225: '5π/4', 240: '4π/3', 270: '3π/2', 300: '5π/3', 315: '7π/4', 330: '11π/6', 360: '2π' }; return m[g] || null; }
  // um quinto exato (a terna 3, 4, 5 da relação fundamental): "−4/5"; senão null (L52)
  function quinto(v) { const k = Math.round(v * 5); if (Math.abs(v * 5 - k) > 0.002 || Math.abs(k) >= 5 || k === 0) return null; return (k < 0 ? '−' : '') + Math.abs(k) + '/5'; }
  // L14: o ângulo da lição que não é inteiro (57,3°; 143,13° sai 143,1°) leva uma casa decimal. No meio de um movimento e ao
  // arrastar, o ângulo é qualquer número, e a leitura continua inteira
  // rodada 3 (b): no número grande e grosso da leitura, o espaço fino quase some; ele ganha um pouco de folga (.mil, estilo.css)
  // rodada 3: o milhar com um espaço estreito, como no texto da lição ("1 110°"). As fontes do site não têm o espaço fino sem quebra
  // (U+202F): vai o espaço fino (U+2009), e o número inteiro fica num trecho que não quebra (.nw)
  const milhar = (t) => t.replace(/(\d)(\d{3})(?!\d)/, '$1\u2009$2');
  function txtAng(a) { const fino = !Number.isInteger(a) && Math.abs(a * 100 - Math.round(a * 100)) < 1e-6, d = Math.round(a * 10) / 10;
    return milhar(fino && !Number.isInteger(d) ? d.toFixed(1).replace('.', ',') : String(Math.round(a))).replace('-', '−'); }
  // "rotA": o nome do ponto onde todo arco começa (L3); "eixos": "sen" e "cos" nos eixos; "pontas": 0°, 90°, 180°, 270° (L21);
  // "catXY" e "catCS": os nomes dos catetos (L24); "senEixo": o seno também no eixo vertical (L28); "alfa": arco de α e "espelho" (L41)
  const FLAGS = { giro: { arco: 1, semRad: 1 }, radiano: { arco: 1, rad1: 1 }, arco: { arco: 1, compr: 1 },
    quadrantes: { quad: 1, arco: 1, pontas: 1, rotA: 'A(1, 0)', xy: 1 },
    coordenadas: { proj: 1, tri: 1, arco: 1, vals: 1, eixos: 1, catXY: 1, senEixo: 1 },
    sinais: { proj: 1, quad: 1, sinal: 1, vals: 1, eixos: 1, rotA: 'A', semRad: 1 }, notaveis: { proj: 1, not: 1, vals: 1, eixos: 1, rotA: 'A' },
    reducao: { proj: 1, esp: 1, vals: 1, arco: 1, eixos: 1, alfa: 1 }, voltas: { arco: 1, voltas: 1, vals: 1, proj: 1, eixos: 1, rotA: 'A' },
    pitagoras: { tri: 1, proj: 1, pit: 1, vals: 1, eixos: 1, rotA: 'A', catCS: 1 }, mapa: { proj: 1, vals: 1, eixos: 1 }, livre: { proj: 1, arco: 1, vals: 1, tri: 1, eixos: 1, rotA: 'A' } };
  // pitagoras para em 143,13°, o ângulo do 2.º quadrante em que sen = 3/5 (o do exemplo da relação fundamental: L52)
  // rodada 3 (a lição nova): o giro termina em 150°, o ângulo do texto (parada 1, mov[2]: volta para A e gira até 150°); nos sinais,
  // o ponto do 4.º quadrante passou de 320° para 300° (parada 6: o nome "4.º" não fica sob o ponto)
  const ROT = { giro: [[0, 0], [150, 1600], [210, 1100], [330, 1200], [0, 0], [150, 900]], radiano: [[0, 0], [57.3, 1800]], arco: [[0, 0], [120, 1800]], quadrantes: [[20, 0], [110, 900], [200, 900], [290, 900]], coordenadas: [[0, 0], [50, 1400]], mapa: [[0, 0], [50, 1400]], sinais: [[40, 0], [140, 1000], [220, 1000], [300, 1000]], notaveis: [[0, 0], [30, 800], [45, 700], [60, 700]], reducao: [[30, 0], [150, 1300], [210, 1100], [300, 1300]], voltas: [[0, 0], [1110, 4200]], pitagoras: [[0, 0], [143.13, 1800]], livre: [[40, 0]] };
  // quantas linhas de leitura cada cena pede, no mínimo, embaixo da figura grande (a reserva mede a mais comprida e pode pedir mais)
  const LINHAS_LEG = { sinais: 2, pitagoras: 2, reducao: 2, voltas: 2 };
  // e ao lado da figura pequena (uma leitura por linha; as compridas quebram em duas)
  const LINHAS_LADO = { giro: 1, radiano: 3, arco: 2, quadrantes: 1, coordenadas: 3, mapa: 3, sinais: 4, notaveis: 3, reducao: 4, voltas: 5, pitagoras: 5, livre: 3 };
  const NOTAVEIS = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];

  function cria(el, op = {}) {
    const n = Math.max(2, Math.min(6, op.n || 4)), lado = !!op.lado, R = PA * n - 16, H = (2 * n + 1) * PA;
    el.className = 'ciclo' + (lado ? ' lado' : '') + (op.arrastar !== false ? ' arrastavel' : '') + (op.semDica ? ' sem-dica' : ''); el.innerHTML = '';
    const W = lado ? 2 * R + 104 : Math.max(2 * R + 150, Math.floor(op.largura || el.clientWidth));
    const C = lado ? R + 42 : Math.round(W / 2), CY = BASE + PA * n + .5, Y = (j) => BASE + PA * j;
    // meia largura do círculo na faixa ocupada por uma letra sentada na linha de base yb
    const meia = (yb) => { const a = yb - 13 - CY, b = yb + 3 - CY; if (a <= 0 && b >= 0) return R; const d = Math.min(Math.abs(a), Math.abs(b)); return d >= R ? 0 : Math.sqrt(R * R - d * d); };
    const svg = mk('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Ciclo trigonométrico' }, el);
    const g0 = mk('g', {}, svg);
    const quad = [0, 1, 2, 3].map((q) => mk('path', { d: `M${C},${CY} L${C + R * Math.cos(rad(q * 90))},${CY - R * Math.sin(rad(q * 90))} A${R},${R} 0 0 0 ${C + R * Math.cos(rad(q * 90 + 90))},${CY - R * Math.sin(rad(q * 90 + 90))} Z`, class: 'c-quad' }, g0));
    mk('line', { x1: C - R - 24, y1: CY, x2: C + R + 24, y2: CY, class: 'c-eixo' }, g0); mk('line', { x1: C, y1: Y(0) - 15, x2: C, y2: CY + R + 11, class: 'c-eixo' }, g0);
    mk('circle', { cx: C, cy: CY, r: R, class: 'c-circ' }, g0);
    const tx = (x, y, t, cl, anc, pai) => { const e = mk('text', { x, y, class: cl, 'text-anchor': anc || 'start' }, pai || svg); e.textContent = t; return e; };
    const larg = (t, cl) => { const e = tx(0, -99, t, cl || 'c-n'); const w = e.getComputedTextLength() || t.length * 7.4; e.remove(); return w; };
    // rótulos fixos e a caixa de cada um (medida agora, enquanto estão à vista): o "P" e os rótulos novos não encostam neles
    const cxFixa = (x, j, w, anc) => { const x0 = anc === 'end' ? x - w : anc === 'middle' ? x - w / 2 : x; return { x0, x1: x0 + w, y0: Y(j) - 12, y1: Y(j) + 2 }; };
    const tSen = tx(C + 8, Y(0), 'sen', 'c-t c-sen'), tCos = tx(C + R + 30, Y(n), 'cos', 'c-t c-cos');
    const fixos = [{ e: tSen, bx: cxFixa(C + 8, 0, larg('sen', 'c-t'), 'start') }, { e: tCos, bx: cxFixa(C + R + 30, n, larg('cos', 'c-t'), 'start') }];
    // quadrantes: o nome fica nos cantos, fora do círculo, em linha da pauta; 13px longe do traço, fora do alcance do ponto P
    // (8px e o anel) quando ele é arrastado por ali (B15)
    const qRot = [[1, 1, '1.º'], [-1, 1, '2.º'], [-1, 2 * n - 1, '3.º'], [1, 2 * n - 1, '4.º']].map(([d, j, t]) => { const x = C + d * (meia(Y(j)) + 13), anc = d > 0 ? 'start' : 'end', e = tx(x, Y(j), t, 'c-q', anc);
      fixos.push({ e, bx: cxFixa(x, j, larg(t, 'c-q'), anc) }); return e; });
    // L21: 0°, 90°, 180° e 270° nas pontas dos eixos (cena quadrantes), nos mesmos lugares dos notáveis. Na figura pequena (n = 2),
    // a linha de baixo do eixo é a dos nomes do 3.º e do 4.º quadrantes: 180° fica na linha do eixo, à esquerda, e 0° fica com "A(1, 0)"
    const gPontas = mk('g', { class: 'c-pontas' }, svg);
    { const ponta = (t, x, j, anc) => { const e = tx(x, Y(j), t, 'c-n', anc, gPontas); fixos.push({ e, g: gPontas, bx: cxFixa(x, j, larg(t), anc) }); };
      ponta('90°', C - 8, 0, 'end'); ponta('270°', C + 6, 2 * n, 'start');
      if (n > 2) { ponta('0°', C + meia(Y(n + 1)) + 7, n + 1, 'start'); ponta('180°', C - meia(Y(n + 1)) - 7, n + 1, 'end'); }
      else ponta('180°', C - R - 6, n, 'end'); }

    // R20: na cena quadrantes, o nome dos eixos nas pontas (x, y) e o sinal de cada lado (+ e −), fora do caminho do ponto P
    const gXY = mk('g', { class: 'c-xy' }, svg);
    if (n > 2) { const eixoTx = (t, x, j, anc) => { const e = tx(x, Y(j), t, 'c-n c-xyt', anc, gXY); fixos.push({ e, g: gXY, bx: cxFixa(x, j, larg(t, 'c-n c-xyt'), anc) }); };
      eixoTx('x', C + R + 26, n - 1, 'start'); eixoTx('+', C + R + 10, n - 1, 'start'); eixoTx('−', C - R - 10, n - 1, 'end');
      eixoTx('y', C + 8, 0, 'start'); eixoTx('+', C + 8, 1, 'start'); eixoTx('−', C + 8, 2 * n - 1, 'start'); }
    // ângulos notáveis. Cada nome fica numa linha da pauta, ao lado do próprio ponto, fora do círculo, sem encostar em outro
    // ponto nem em outro rótulo. Figura grande (n ≥ 4): os 16. Média (n = 3): os eixos e o 1.º quadrante, numa coluna com
    // fio de chamada (não cabem três linhas junto aos pontos de 30°, 45° e 60°). Pequena (n = 2): só os eixos.
    const gNot = mk('g', { class: 'c-not' }, svg), chamas = [], chamEl = [];
    const ponto = (a) => [C + R * Math.cos(rad(a)), CY - R * Math.sin(rad(a))];
    // R38: só os pontos que a parada 7 ensina (30°, 45°, 60° e os dos eixos); os outros quadrantes ficam sem bolinha
    const PONTOS_NOT = [0, 30, 45, 60, 90, 180, 270];
    PONTOS_NOT.forEach((a) => { const [x, y] = ponto(a); mk('circle', { cx: x, cy: y, r: 3 }, gNot); });
    {
      const ocup = []; // caixas já ocupadas: {j, x0, x1}
      const livre = (j, x0, x1) => !ocup.some((o) => o.j === j && x0 < o.x1 + 6 && x1 > o.x0 - 6);
      const reg = (j, x0, x1) => ocup.push({ j, x0, x1 });
      // R30: nos notáveis, "sen" fica mais longe de "90°" e "cos" mais longe de "A"
      const wSen = tSen.getComputedTextLength() || 24; reg(0, C + 18, C + 18 + wSen);
      reg(n, C + R + 9, C + R + 80); // "A" e "cos"
      const fixo = (a, j, x, anc) => { const t = tx(x, Y(j), a + '°', 'c-n', anc, gNot), w = larg(a + '°'); const x0 = anc === 'end' ? x - w : anc === 'middle' ? x - w / 2 : x; reg(j, x0, x0 + w); return t; };
      fixo(90, 0, C - 12, 'end'); fixo(270, 2 * n, C + 6, 'start');
      fixo(0, n + 1, C + meia(Y(n + 1)) + 7, 'start'); fixo(180, n + 1, C - meia(Y(n + 1)) - 7, 'end');
      if (n === 3) {
        // coluna à direita: 60°, 45° e 30° nas três linhas de cima, cada um ligado ao seu ponto por um fio fino
        const xc = C + R + 12; // os fios entram em chamas (o "P" não encosta neles)
        [[60, 0], [45, 1], [30, 2]].forEach(([a, j]) => {
          const [px, py] = ponto(a), w = larg(a + '°'), tN = tx(xc, Y(j), a + '°', 'c-n', 'start', gNot); reg(j, xc, xc + w);
          const ux = Math.cos(rad(a)), uy = -Math.sin(rad(a));
          const fio = mk('path', { class: 'c-cham', d: `M${(px + ux * 5).toFixed(1)} ${(py + uy * 5).toFixed(1)}L${xc - 4} ${Y(j) - 5}` }, gNot); chamas.push([px + ux * 5, py + uy * 5, xc - 4, Y(j) - 5]); chamEl.push([fio, tN]);
        });
      } else if (n >= 4) {
        const caixa = (a, j) => { // onde o nome de a fica na linha j (ou null)
          const [px, py] = ponto(a), d = px >= C ? 1 : -1, yb = Y(j), w = larg(a + '°'), cy = yb - 5, m = meia(yb);
          let x0;
          if (m > 0) { let off = m + 7; if (Math.abs(cy - py) < 19) off = Math.max(off, Math.abs(px - C) + 13); x0 = d > 0 ? C + off : C - off - w; }
          else { x0 = px - w / 2; if (d > 0) x0 = Math.max(x0, C + 6); else x0 = Math.min(x0, C - 6 - w); }
          // passa à frente de um rótulo fixo na mesma linha, se continuar perto do ponto
          for (const o of ocup) if (o.j === j && x0 < o.x1 + 6 && x0 + w > o.x0 - 6) x0 = d > 0 ? o.x1 + 8 : o.x0 - 8 - w;
          if (Math.abs(x0 + w / 2 - px) > Math.max(30, Math.abs(px - C) * .5 + 16)) return null;
          if (x0 < 1 || x0 + w > W - 1) return null;
          // não encosta em outro ponto
          for (const b of PONTOS_NOT) { if (b === a) continue; const [qx, qy] = ponto(b); if (x0 - 3 < qx + 5 && x0 + w + 3 > qx - 5 && yb - 14 < qy + 5 && yb + 4 > qy - 5) return null; }
          return { j, x0, x1: x0 + w, custo: Math.abs(cy - py) + .25 * Math.abs(x0 + w / 2 - px) };
        };
        // por quadrante, de cima para baixo: escolhe a combinação de linhas de menor custo (linhas em ordem, uma por nome)
        [[60, 45, 30]].forEach((grupo) => {
          const cima = grupo[0] < 180, js = []; for (let j = 0; j <= 2 * n; j++) if (j !== n && (cima ? j < n : j > n)) js.push(j);
          let melhor = null;
          const tenta = (k, ult, esc, custo) => {
            if (k === grupo.length) { if (!melhor || custo < melhor.custo) melhor = { esc: esc.slice(), custo }; return; }
            for (const j of js) { if (j <= ult) continue; const c = caixa(grupo[k], j); if (!c || !livre(j, c.x0, c.x1)) continue; esc.push(c); tenta(k + 1, j, esc, custo + c.custo); esc.pop(); }
            tenta(k + 1, ult, esc.concat([null]).slice(0, k + 1), custo + 400); // sem lugar: fica sem nome (custo alto)
          };
          tenta(0, -1, [], 0);
          if (melhor) melhor.esc.forEach((c, k) => { if (!c) return; tx(c.x0, Y(c.j), grupo[k] + '°', 'c-n', 'start', gNot); reg(c.j, c.x0, c.x1); });
        });
      }
    }
    // rodada 5: a cena dos notáveis também tem o "P" (a dica manda arrastar o ponto P); ele não encosta nos nomes dos ângulos
    for (const t of gNot.querySelectorAll('text')) { const w = larg(t.textContent), x = +t.getAttribute('x'), anc = t.getAttribute('text-anchor') || 'start', j = Math.round((+t.getAttribute('y') - BASE) / PA);
      fixos.push({ e: t, g: gNot, bx: cxFixa(x, j, w, anc) }); }
    // um nome de ângulo ou de quadrante que fica sob o ponto P (ao arrastar) esmaece, em vez de ficar coberto pela metade (B15)
    const rotAng = [...gNot.querySelectorAll('text'), ...qRot, ...gPontas.querySelectorAll('text'), ...gXY.querySelectorAll('text')], cxRot = new Map();
    const caixaRot = (t) => { if (t.classList.contains('c-mutavel')) { try { const bb = t.getBBox(); return bb && bb.width ? bb : null; } catch (_) { return null; } } if (cxRot.has(t)) return cxRot.get(t); let bb = null; try { bb = t.getBBox(); } catch (_) {} if (bb && bb.width) { cxRot.set(t, bb); return bb; } return null; };
    const arco = mk('path', { class: 'c-arco' }, svg), arcoR = mk('path', { class: 'c-arco c-arcoR' }, svg), seta = mk('path', { class: 'c-seta' }, svg);
    const arcoA = mk('path', { class: 'c-alfa' }, svg);
    const esp = mk('g', { class: 'c-esp' }, svg), espR = mk('line', {}, esp), espP = mk('circle', { r: 5 }, esp), espL = mk('line', { class: 'c-liga' }, esp);
    const tri = mk('path', { class: 'c-tri' }, svg);
    const lcos = mk('line', { class: 'c-lcos' }, svg), lsen = mk('line', { class: 'c-lsen' }, svg), lsen2 = mk('line', { class: 'c-lsen' }, svg), raio = mk('line', { class: 'c-raio' }, svg);
    const pj1 = mk('line', { class: 'c-pj' }, svg), pj2 = mk('line', { class: 'c-pj' }, svg);
    mk('circle', { cx: C + R, cy: CY, r: 4, class: 'c-A' }, svg);
    // "A" (cenas das coordenadas em diante) ou "A(1, 0)" (quadrantes): o mesmo lugar, a largura de cada um medida agora
    const tA = tx(C + R + 9, Y(n), 'A', 'c-n c-mutavel'), wA = { 'A': larg('A'), 'A(1, 0)': larg('A(1, 0)') }; rotAng.push(tA);
    const rP = n > 2 ? 8 : 7, P = mk('circle', { r: rP, class: 'c-P' }, svg), anel = mk('circle', { r: rP + 5.5, class: 'c-Panel' }, svg), rotP = tx(0, 0, 'P', 'c-rp'), um = tx(0, 0, '1', 'c-um');
    // rótulos novos que andam com o ponto (L24, L41): nomes dos catetos, θ, α e "espelho"
    // rodada 4: "y" na barra do eixo vertical (R29), "1 raio" (R10), "L" e "r" (R12)
    const tY2 = tx(0, 0, 'y', 'c-n c-cat c-cat-sen'), t1r = tx(0, 0, '1 raio', 'c-n c-r1'), tL = tx(0, 0, 'L', 'c-n c-L'), tRr = tx(0, 0, 'r', 'c-n');
    const tCatH = tx(0, 0, 'x', 'c-n c-cat c-cat-cos', 'middle'), tCatV = tx(0, 0, 'y', 'c-n c-cat c-cat-sen'), tTh = tx(0, 0, 'θ', 'c-n c-gr'), tAl = tx(0, 0, 'α', 'c-n c-gr'), tEsp = tx(0, 0, lado ? 'espelho' : 'ponto espelho', 'c-n'), nomeEsp = lado ? 'espelho' : 'ponto espelho';
    const wMemo = {}, wDe = (t, cl) => (wMemo[t + '|' + (cl || '')] ??= larg(t, cl));
    const wTx = { 'x': larg('x'), 'y': larg('y'), 'ponto espelho': larg('ponto espelho'), '1 raio': larg('1 raio', 'c-n c-r1'), 'L': larg('L', 'c-n c-L'), 'cos': larg('cos'), 'sen': larg('sen'), 'θ': larg('θ', 'c-n c-gr'), 'α': larg('α', 'c-n c-gr'), 'espelho': larg('espelho'), 'P': larg('P', 'c-rp'), '1': larg('1', 'c-um') };
    // leituras: linhas de texto da folha
    const leg = document.createElement('div');
    if (lado) { leg.className = 'c-leg'; } else { leg.className = 'l c-leg centro'; }
    el.appendChild(leg);
    let ang = op.ang != null ? op.ang : 40, cenaAt = 'livre', raf = 0, ouv = [], f = {}, tm = 0, fila = [], emCurso = null;
    const rArco = () => (f.compr ? R : Math.max(18, Math.round(R * .22)));
    function arcD(a, r) { const m = Math.min(Math.abs(a), 359.99) * Math.sign(a || 1), x = C + r * Math.cos(rad(m)), y = CY - r * Math.sin(rad(m)); return `M${C + r},${CY} A${r},${r} 0 ${Math.abs(m) > 180 ? 1 : 0} ${m > 0 ? 0 : 1} ${x},${y}`; }
    // arco de a1 a a2 (graus, a1 < a2), anti-horário
    function arcDe(a1, a2, r) { const x1 = C + r * Math.cos(rad(a1)), y1 = CY - r * Math.sin(rad(a1)), x2 = C + r * Math.cos(rad(a2)), y2 = CY - r * Math.sin(rad(a2)); return `M${x1},${y1} A${r},${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${x2},${y2}`; }
    const nw = (h) => `<span class="nw">${h}</span>`;
    const sh = (e, on) => { e.style.display = on ? '' : 'none'; };

    /* ---- onde cabe um rótulo que anda: nada de traço, ponto, arco ou outro rótulo por baixo ---- */
    const sobrepoe = (a, b, m) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;
    const dentro = (bx, x, y, m) => x > bx.x0 - m && x < bx.x1 + m && y > bx.y0 - m && y < bx.y1 + m;
    const segCruza = (bx, s, m) => { const [x1, y1, x2, y2] = s; if (Math.max(x1, x2) < bx.x0 - m || Math.min(x1, x2) > bx.x1 + m || Math.max(y1, y2) < bx.y0 - m || Math.min(y1, y2) > bx.y1 + m) return false; const k = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2)); for (let i = 0; i <= k; i++) if (dentro(bx, x1 + (x2 - x1) * i / k, y1 + (y2 - y1) * i / k, m)) return true; return false; };
    const arcCruza = (bx, a, m) => { const [r, a1, a2] = a, k = Math.max(2, Math.ceil(r * rad(Math.abs(a2 - a1)) / 2)); for (let i = 0; i <= k; i++) { const t = rad(a1 + (a2 - a1) * i / k); if (dentro(bx, C + r * Math.cos(t), CY - r * Math.sin(t), m)) return true; } return false; };
    const cantos = (bx) => [[bx.x0, bx.y0], [bx.x1, bx.y0], [bx.x0, bx.y1], [bx.x1, bx.y1]];
    const dMin = (bx) => Math.hypot(Math.max(bx.x0 - C, 0, C - bx.x1), Math.max(bx.y0 - CY, 0, CY - bx.y1));
    const dMax = (bx) => Math.max(...cantos(bx).map(([x, y]) => Math.hypot(x - C, y - CY)));
    let cena0 = { segs: [], arcos: [], pontos: [], caixas: [] };
    function livreAqui(bx) {
      if (bx.x0 < 1 || bx.x1 > W - 1 || bx.y0 < 0 || bx.y1 > H) return false;
      if (dMin(bx) < R + 3 && dMax(bx) > R - 3) return false; // o círculo
      for (const s of cena0.segs) if (segCruza(bx, s, s[4] || 2.5)) return false; // s[4]: os traços grossos (cos e sen) pedem mais folga
      for (const a of cena0.arcos) if (arcCruza(bx, a, 3)) return false;
      for (const [x, y, r] of cena0.pontos) if (x > bx.x0 - r && x < bx.x1 + r && y > bx.y0 - r && y < bx.y1 + r) return false;
      for (const c of cena0.caixas) if (sobrepoe(bx, c, 8)) return false; // dois rótulos que andam ficam a 8px um do outro, no mínimo
      for (const fx of fixos) if (fx.e.style.display !== 'none' && (!fx.g || fx.g.style.display !== 'none') && sobrepoe(bx, fx.bx, 3)) return false;
      return true;
    }
    // a caixa de um rótulo; θ e α (15px) sobem e descem um pouco mais que os de 13px
    // rodada 5: "r" (letra sem haste) ocupa só a parte de baixo da linha: a caixa dele começa 4px mais abaixo
    const caixaTxt = (x, j, w, anc, alto, semHaste) => { const bx = cxFixa(x, j, w, anc); if (alto) { bx.y0 -= 3; bx.y1 += 2; } if (semHaste) bx.y0 += 4; return bx; };
    // põe o rótulo t na primeira posição livre da lista [x, j, anc]; sem lugar, ele some
    function poe(t, w, posicoes, alto, semHaste) { for (const [x, j, anc] of posicoes) { if (j < 0 || j > 2 * n) continue; const bx = caixaTxt(x, j, w, anc, alto, semHaste); if (!livreAqui(bx)) continue;
        t.setAttribute('x', x); t.setAttribute('y', Y(j)); t.setAttribute('text-anchor', anc); t.style.display = ''; cena0.caixas.push(bx); return true; }
      t.style.display = 'none'; return false; }
    // rótulo dentro de um ângulo (setor de a1 a a2, em graus, a1 < a2), fora do raio rMin, nas linhas js: procura ao longo da linha,
    // do centro para fora, a primeira posição com a caixa toda dentro do setor
    function poeNoSetor(t, w, a1, a2, rMin, js, rMax) {
      const noSetor = (x, y) => { let a = Math.atan2(CY - y, x - C) * 180 / Math.PI; while (a < a1 - 1e-6) a += 360; while (a > a2 + 1e-6) a -= 360; return a >= a1 - 1e-6 && a <= a2 + 1e-6; };
      const pos = [];
      for (const j of js) for (let d = 0; d <= R; d += 2) for (const s of [1, -1]) { const x0 = s > 0 ? C + d : C - d - w, bx = caixaTxt(x0, j, w, 'start', true);
        if (dMin(bx) < rMin || dMax(bx) > R - 6 || (rMax && dMin(bx) > rMax) || !cantos(bx).every(([x, y]) => noSetor(x, y))) continue; pos.push([x0, j, 'start']); }
      return poe(t, w, pos, true);
    }

    function des() {
      const m = ((ang % 360) + 360) % 360, c = Math.cos(rad(ang)), s = Math.sin(rad(ang)), x = C + R * c, y = CY - R * s, q = Math.min(3, Math.floor(m / 90)), noEixo = Math.abs(m / 90 - Math.round(m / 90)) < 0.004;
      el.dataset.cena = cenaAt; P.setAttribute('cx', x); P.setAttribute('cy', y); anel.setAttribute('cx', x); anel.setAttribute('cy', y);
      // L3: "sen" e "cos" nos eixos e o nome do ponto A só depois que a lição os ensina
      sh(tSen, f.eixos); sh(tCos, f.eixos); sh(tA, f.rotA); if (f.rotA && tA.textContent !== f.rotA) tA.textContent = f.rotA;
      // R30: com "cos" no fim do eixo, o "A" desce para a linha de baixo do eixo, junto do ponto (não se lê "A cos"). Nos notáveis
      // (a linha de baixo tem o 0°) e na figura pequena com os nomes dos quadrantes, ele fica no eixo e o "cos" vai mais longe
      const aEmbaixo = f.eixos && !f.not && !(f.quad && n <= 2), xA = aEmbaixo ? C + R + 6 : C + R + 9, jA = aEmbaixo ? n + 1 : n;
      tA.setAttribute('x', xA); tA.setAttribute('y', Y(jA));
      { const xc = f.not || (f.quad && n <= 2) ? C + R + 9 + wA.A + 26 : C + R + 30; tCos.setAttribute('x', xc); const kc = fixos.find((o) => o.e === tCos); if (kc) kc.bx = cxFixa(xc, n, wTx.cos, 'start'); }
      { const xs = f.not ? C + 18 : C + 8; tSen.setAttribute('x', xs); const ks = fixos.find((o) => o.e === tSen); if (ks) ks.bx = cxFixa(xs, 0, wTx.sen, 'start'); }
      sh(gXY, f.xy);
      { const k = fixos.find((o) => o.e === tA); const bx = cxFixa(xA, jA, wA[f.rotA || 'A'], 'start'); if (k) k.bx = bx; else fixos.push({ e: tA, bx }); }
      cena0 = { segs: [], arcos: [], pontos: [[x, y, rP + 3], [C + R, CY, 6]], caixas: [] };
      // "P": na linha mais próxima, do lado de fora do círculo. Nunca na linha do eixo do lado de "A" e "cos", e nunca na linha do
      // nome de um quadrante quando os nomes estão à vista: das linhas permitidas, fica a que deixa o "P" mais perto do ponto.
      // Também não encosta num rótulo fixo à vista (as pontas dos eixos, "A(1, 0)")
      { const cima = s >= 0, j0 = Math.round(((cima ? y - 11 : y + 22) - BASE) / PA);
        const pos = (j, d0, livre) => { let d = d0; if (!livre && j === 0 && d > 0 && x - C < 46) d = -1; if (!livre && j === 0 && d < 0 && C - x < 12) d = -1;
          const yb = Y(j), fora = C + d * (meia(yb) + 8); let xr = x + d * 13; xr = d > 0 ? Math.max(xr, fora) : Math.min(xr, fora);
          return { j, d, xr, dist: Math.hypot(xr + d * 5 - x, yb - 6 - y) }; };
        const bate = (p) => { const bx = cxFixa(p.xr, p.j, wTx.P, p.d > 0 ? 'start' : 'end'); return fixos.some((fx) => fx.e.style.display !== 'none' && (!fx.g || fx.g.style.display !== 'none') && sobrepoe(bx, fx.bx, 2)) || (f.not && (chamas.some((sg) => segCruza(bx, sg, 2)) || (p.j === 0 && p.d > 0 && bx.x0 < C + 18 + wTx.sen + 24))); };
        let melhor = null;
        for (let j = j0 - 2; j <= j0 + 2; j++) {
          if (j < 0 || j > 2 * n) continue; const d0 = c >= 0 ? 1 : -1;
          if (j === n && d0 > 0) continue; if (f.quad && (j === 1 || j === 2 * n - 1)) continue;
          if (j === n && Math.abs(s) > .5) continue;
          // rodada 5: na linha de cima, o "P" também pode ficar do lado do ponto, se não encostar em nada (nos notáveis, o "sen" fica
          // mais longe e deixa lugar)
          for (const p of j === 0 && f.not ? [pos(j, d0), pos(j, d0, true)] : [pos(j, d0)]) { if (bate(p)) continue; if (!melhor || p.dist < melhor.dist - .01) melhor = p; }
        }
        // rodada 6: nos notáveis, o "P" pede 24px do "sen" na linha de cima (lia-se "sen P"). Sem lugar do lado de fora, ele fica
        // dentro do círculo, abaixo do ponto e à direita do tracejado, sem encostar em nenhum traço
        if (!melhor && f.not && c > 0 && s > 0) {
          const trs = [[C, CY, x, y], [x, CY, x, y], [x, y, C, y], [C, CY, C + R, CY], [C, CY, C, CY - R]];
          for (let j = Math.ceil((y - BASE) / PA); j < n; j++) for (const dx of [8, 11, 14]) { const p = { j, d: 1, xr: x + dx }, bx = cxFixa(p.xr, j, wTx.P, 'start');
            if (dMax(bx) > R - 4 || Math.hypot(Math.max(bx.x0 - x, 0, x - bx.x1), Math.max(bx.y0 - y, 0, y - bx.y1)) < rP + 2 || trs.some((t) => segCruza(bx, t, 3))) continue;
            p.dist = Math.hypot(p.xr + 5 - x, Y(j) - 6 - y); if (!melhor || p.dist < melhor.dist - .01) melhor = p; } }
        if (!melhor) melhor = pos(Math.max(0, Math.min(2 * n, j0 === n ? (cima ? n - 1 : n + 1) : j0)), c >= 0 ? 1 : -1);
        rotP.setAttribute('x', melhor.xr); rotP.setAttribute('y', Y(melhor.j)); rotP.setAttribute('text-anchor', melhor.d > 0 ? 'start' : 'end'); rotP.style.display = '';
        cena0.caixas.push(cxFixa(melhor.xr, melhor.j, wTx.P, melhor.d > 0 ? 'start' : 'end')); }
      // um nome que fica sob o ponto P, ou sob o "P" quando ele não acha outra linha (pontas dos eixos na figura pequena), esmaece
      // rodada 5: na figura média dos notáveis, sem lugar livre para o "P", o fio de chamada que fica sob ele some e o nome do
      // fio esmaece (como um nome sob o ponto)
      const fioSob = new Set(); if (f.not) chamEl.forEach(([fio, tN], k) => { const sob = !!cena0.caixas[0] && segCruza(cena0.caixas[0], chamas[k], 2); fio.classList.toggle('sob-p', sob); if (sob) fioSob.add(tN); });
      { const m0 = rP + 2, cxP = cena0.caixas[0]; for (const t of rotAng) { const bb = caixaRot(t); t.classList.toggle('sob-p', fioSob.has(t) || !!bb && ((x + m0 > bb.x && x - m0 < bb.x + bb.width && y + m0 > bb.y && y - m0 < bb.y + bb.height)
        // R20: o sinal de um eixo (+ ou −) que fica sob o raio também esmaece
        || (t.parentNode === gXY && segCruza({ x0: bb.x, x1: bb.x + bb.width, y0: bb.y, y1: bb.y + bb.height }, [C, CY, x, y], 2))
        || (!!cxP && (t.parentNode === gPontas || t.parentNode === gNot) && cxP.x0 < bb.x + bb.width && cxP.x1 > bb.x && cxP.y0 < bb.y + bb.height && cxP.y1 > bb.y))); } }
      raio.setAttribute('x1', C); raio.setAttribute('y1', CY); raio.setAttribute('x2', x); raio.setAttribute('y2', y); cena0.segs.push([C, CY, x, y]);
      // os eixos: nenhum rótulo novo atravessa um deles
      cena0.segs.push([C - R - 24, CY, C + R + 24, CY], [C, Y(0) - 15, C, CY + R + 11]);
      // o arquinho do giro, com a ponta da seta no fim (L4). A partir de uma volta, o arco é a volta inteira e a seta fica no ponto
      // onde o giro termina
      // R44: na cena redução, quando o arco de α aparece, o do giro sai (os dois se misturavam perto do centro)
      const mAl = ((ang % 360) + 360) % 360, qAl = Math.min(3, Math.floor(mAl / 90)), alAl = qAl === 0 ? mAl : qAl === 1 ? 180 - mAl : qAl === 2 ? mAl - 180 : 360 - mAl;
      const semGiro = f.alfa && f.esp && qAl > 0 && Math.abs(mAl / 90 - Math.round(mAl / 90)) >= 0.004 && alAl >= 4;
      // R49: a partir de uma volta, o giro é uma espiral (cada volta um pouco maior), para as voltas poderem ser contadas
      const gapV = n > 2 ? 5 : 4, espiral = (a, r0) => { const sg0 = a < 0 ? -1 : 1, tot = Math.abs(a), k = Math.max(8, Math.ceil(tot / 4)); let d = '';
        for (let i = 0; i <= k; i++) { const t = tot * i / k, r = r0 + gapV * t / 360, x = C + r * Math.cos(rad(sg0 * t)), y = CY - r * Math.sin(rad(sg0 * t)); d += (i ? ' L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2); }
        return d; };
      { const rA = rArco(), sg = ang < 0 ? -1 : 1, L = n > 2 ? 7.5 : 6.5, Wd = n > 2 ? 4.4 : 3.8, comSeta = f.arco && !f.compr && Math.abs(ang) >= 14 && !semGiro;
        const volta = !f.compr && (f.voltas || Math.abs(ang) >= 360), rFim = volta ? rA + gapV * Math.abs(ang) / 360 : rA, dA = (L - 1.5) / rFim * 180 / Math.PI;
        arco.setAttribute('d', volta ? espiral(comSeta ? ang - sg * dA : ang, rA) : arcD(comSeta ? ang - sg * dA : ang, rA)); arco.style.display = f.arco && !semGiro ? '' : 'none'; arco.classList.toggle('c-grosso', !!f.compr);
        if (f.arco && !semGiro) { if (volta) for (let k = 0; k <= Math.floor(Math.abs(ang) / 360); k++) cena0.arcos.push([rA + gapV * k, 0, 360]); else cena0.arcos.push([rA, Math.min(0, ang), Math.max(0, ang)]); }
        if (comSeta) { const t = rad(ang), tg = [-Math.sin(t) * sg, -Math.cos(t) * sg], nr = [Math.cos(t), -Math.sin(t)], px = C + rFim * Math.cos(t), py = CY - rFim * Math.sin(t), bx0 = px - L * tg[0], by0 = py - L * tg[1];
          seta.setAttribute('d', `M${(px + .6 * tg[0]).toFixed(2)},${(py + .6 * tg[1]).toFixed(2)} L${(bx0 + Wd * nr[0]).toFixed(2)},${(by0 + Wd * nr[1]).toFixed(2)} L${(bx0 - Wd * nr[0]).toFixed(2)},${(by0 - Wd * nr[1]).toFixed(2)} Z`);
          cena0.pontos.push([px, py, Wd + 3], [bx0, by0, Wd + 3]); }
        sh(seta, comSeta); }
      // L13: na folha do exemplo, o arco de 1 rad (e a legenda dele) não aparece
      arcoR.setAttribute('d', arcD(180 / Math.PI, R)); arcoR.style.display = f.rad1 && !op.exemplo ? '' : 'none';
      [lcos, lsen, pj1, pj2].forEach((e) => sh(e, f.proj)); if (f.tri) sh(pj1, false); /* com o triângulo, o cateto já está pintado: sem tracejado por cima */
      lcos.setAttribute('x1', C); lcos.setAttribute('y1', CY); lcos.setAttribute('x2', x); lcos.setAttribute('y2', CY);
      lsen.setAttribute('x1', f.tri ? x : C); lsen.setAttribute('y1', CY); lsen.setAttribute('x2', f.tri ? x : C); lsen.setAttribute('y2', y);
      // L28: com o triângulo, o seno também fica no eixo vertical, de 0 até y, com o tracejado de P até o eixo
      const senEixo = f.senEixo && f.proj && f.tri;
      lsen2.setAttribute('x1', C); lsen2.setAttribute('y1', CY); lsen2.setAttribute('x2', C); lsen2.setAttribute('y2', y); sh(lsen2, senEixo);
      pj1.setAttribute('x1', x); pj1.setAttribute('y1', y); pj1.setAttribute('x2', x); pj1.setAttribute('y2', CY); pj2.setAttribute('x1', x); pj2.setAttribute('y1', y); pj2.setAttribute('x2', C); pj2.setAttribute('y2', y); sh(pj2, f.proj && (!f.tri || senEixo));
      if (f.proj || f.tri) cena0.segs.push([C, CY, x, CY, 5], [x, CY, x, y, f.tri ? 5 : 2.5]);
      if (f.proj && (!f.tri || senEixo)) cena0.segs.push([C, CY, C, y, 5], [x, y, C, y]);
      tri.setAttribute('d', `M${C},${CY} L${x},${CY} L${x},${y} Z`); sh(tri, f.tri);
      // M4: o "1" do raio, perto do meio da hipotenusa, do lado de fora do triângulo, numa linha da pauta. Vem depois do tracejado
      // de P até o eixo e da seta do giro: só fica onde não encosta em nada (troca de linha ou de distância; sem lugar, some)
      { const vUm = f.tri && n > 2;
        if (vUm) { const fora = c * s > 0 ? [-s, -c] : [s, c], pos = [];
          for (const D of [14, 20, 26]) {
            if (Math.abs(s) > .3) { const j0 = Math.round((CY - R * s / 2 + D * fora[1] + 5 - BASE) / PA);
              for (const dj of [0, -1, 1, -2, 2]) { const uy = Y(j0 + dj), t = (CY + D * fora[1] - (uy - 5)) / (R * s); if (t < .2 || t > .85) continue; pos.push([C + R * c * t + D * fora[0], j0 + dj, 'middle']); } }
            else { const j0 = s >= 0 ? n - 1 : n + 1; for (const k of [.5, .38, .62]) pos.push([C + R * c * k, j0, 'middle']); }
          }
          poe(um, wTx['1'], pos);
        } else sh(um, false); }
      quad.forEach((p, k) => { sh(p, f.quad); p.classList.toggle('on', k === q && !noEixo); }); qRot.forEach((t) => sh(t, f.quad)); sh(gNot, f.not); sh(gPontas, f.pontas);
      const al = q === 0 ? m : q === 1 ? 180 - m : q === 2 ? m - 180 : 360 - m, ex = C + R * Math.cos(rad(al)), ey = CY - R * Math.sin(rad(al));
      const comEsp = f.esp && q > 0 && !noEixo;
      sh(esp, comEsp); sh(espL, false); espR.setAttribute('x1', C); espR.setAttribute('y1', CY); espR.setAttribute('x2', ex); espR.setAttribute('y2', ey); espP.setAttribute('cx', ex); espP.setAttribute('cy', ey); espL.setAttribute('x1', ex); espL.setAttribute('y1', ey); espL.setAttribute('x2', x); espL.setAttribute('y2', y);
      if (comEsp) { cena0.segs.push([C, CY, ex, ey]); cena0.pontos.push([ex, ey, 8]); }
      // L41: o arco de α, entre o raio de P e o eixo horizontal, numa cor diferente da do giro e um pouco mais longe do centro
      { const rAl = rArco() + (n > 2 ? 13 : 9), a1 = q === 1 ? m : q === 2 ? 180 : m, a2 = q === 1 ? 180 : q === 2 ? m : 360, comAl = f.alfa && comEsp && al >= 4;
        sh(arcoA, comAl); if (comAl) { arcoA.setAttribute('d', arcDe(a1, a2, rAl)); cena0.arcos.push([rAl, a1, a2]); }
        // os rótulos que andam: primeiro θ (fica perto do centro), depois os catetos, α e o nome do espelho
        const catOn = (f.catXY || f.catCS) && f.tri;
        if (f.catXY && Math.abs(ang) > 0.5) { // θ dentro do ângulo, fora do arquinho e da seta
          const a1t = ang >= 0 ? 0 : Math.max(ang, -90), a2t = ang >= 0 ? Math.min(Math.abs(ang) >= 360 ? 90 : ang, 90) : 0, cimaT = ang >= 0;
          // B3: dentro do ângulo, junto do arquinho; senão logo depois da ponta da seta; sem lugar perto do arco, o θ não aparece
          // rodada 5 (M2): sem lugar a 22px nem depois da seta, ainda dentro do ângulo, a até 30px do arquinho
          const jsT = cimaT ? [n - 1, n - 2, n - 3] : [n + 1, n + 2, n + 3];
          if (!poeNoSetor(tTh, wTx['θ'], a1t, a2t, rArco() + 7, jsT, rArco() + 22)) {
            const sgT = ang < 0 ? -1 : 1, pos = [];
            for (const da of [16, 26, 36]) for (const rr of [rArco() + 8, rArco() + 16]) { const a = rad(ang + sgT * da), px = C + rr * Math.cos(a), py = CY - rr * Math.sin(a), j = Math.round((py + 5 - BASE) / PA);
              if (j !== n) pos.push([px, j, 'middle']); }
            if (!poe(tTh, wTx['θ'], pos, true)) poeNoSetor(tTh, wTx['θ'], a1t, a2t, rArco() + 7, jsT, rArco() + 30); }
        } else sh(tTh, false);
        if (catOn) { // nomes dos catetos: o deitado embaixo (ou em cima) do meio dele; o em pé ao lado, dentro do triângulo se couber
          const nAbs = (v) => Math.abs(v).toFixed(2).replace('.', ','), tH = f.catCS ? (op.exemplo ? nAbs(c) : 'cos') : 'x', tV = f.catCS ? (op.exemplo ? nAbs(s) : 'sen') : 'y';
          if (!wTx[tH]) wTx[tH] = wDe(tH); if (!wTx[tV]) wTx[tV] = wDe(tV); if (tCatH.textContent !== tH) tCatH.textContent = tH; if (tCatV.textContent !== tV) tCatV.textContent = tV;
          const xm = C + R * c / 2, lado1 = s >= 0 ? [n + 1, n - 1] : [n - 1, n + 1], posH = [];
          if (Math.abs(R * c) >= wTx[tH] + 6) for (const j of lado1) for (const dx of [0, 6, -6, 12, -12]) posH.push([xm + dx, j, 'middle']);
          poe(tCatH, wTx[tH], posH);
          const posV = [], lo = Math.min(CY, y), hi = Math.max(CY, y), dIn = c >= 0 ? -1 : 1, js = [];
          for (let j = 0; j <= 2 * n; j++) if (Y(j) - 12 >= lo - 2 && Y(j) + 2 <= hi + 2) js.push(j);
          js.sort((a, b) => Math.abs(Y(a) - 5 - (lo + hi) / 2) - Math.abs(Y(b) - 5 - (lo + hi) / 2));
          for (const j of js) { posV.push([x + dIn * 7, j, dIn < 0 ? 'end' : 'start']); posV.push([x - dIn * 7, j, dIn < 0 ? 'start' : 'end']); }
          poe(tCatV, wTx[tV], posV);
        } else { sh(tCatH, false); sh(tCatV, false); }
        // R29: o seno também se chama "y" na barra do eixo vertical: à esquerda do eixo, na altura do meio da barra
        if (f.senEixo && f.proj && f.tri && Math.abs(y - CY) > 20) { const lo = Math.min(CY, y), hi = Math.max(CY, y), js = []; for (let j = 0; j <= 2 * n; j++) if (Y(j) - 12 >= lo - 2 && Y(j) + 2 <= hi + 2) js.push(j);
          js.sort((a, b) => Math.abs(Y(a) - 5 - (lo + hi) / 2) - Math.abs(Y(b) - 5 - (lo + hi) / 2)); const pos = []; for (const j of js) pos.push([C - 7, j, 'end'], [C + 7, j, 'start']); poe(tY2, wTx.y, pos);
        } else sh(tY2, false);
        // R10 e R12: o nome do raio (do centro até P) e do arco, perto do meio deles, numa linha da pauta
        const noRaio = (t, w, semHaste) => { const pos = [], nr = [-s, -c]; for (const D of semHaste ? [7, 10, 12, 18] : [12, 18, 26]) for (const sd of [1, -1]) for (const k of [.5, .4, .6, .3, .7]) { const px = C + R * c * k + sd * D * nr[0], py = CY - R * s * k + sd * D * nr[1], j = Math.round((py + 5 - BASE) / PA); if (j === n) continue; pos.push([px, j, 'middle']); } return poe(t, w, pos, false, semHaste); };
        if (f.rad1 && !op.exemplo) noRaio(t1r, wTx['1 raio']); else sh(t1r, false);
        if (f.compr && Math.abs(ang) >= 20) {
          // rodada 5 (B3 e alunos): o "L" fica colado no arco, do lado de fora, numa linha da pauta que o arco cruza (a mais perto do
          // meio do arco); o nome do raio vem depois. Na figura pequena, sem lugar para "r = 6 cm", fica só "r"
          const dentroArco = (aa) => (ang >= 0 ? aa <= ang + 1e-6 : aa >= 360 + ang - 1e-6), aM = ((ang / 2) % 360 + 360) % 360, pos = [];
          for (let j = 0; j <= 2 * n; j++) { if (j === n) continue; const dy = CY - (Y(j) - 5); if (Math.abs(dy) >= R - 2) continue; const a0 = Math.asin(dy / R) * 180 / Math.PI;
            for (const a of [a0, 180 - a0]) { const aa = ((a % 360) + 360) % 360; if (!dentroArco(aa)) continue; const d = Math.cos(rad(aa)) >= 0 ? 1 : -1, m = meia(Y(j));
              for (const g of [6, 9, 13]) pos.push({ x: C + d * (m + g), j, anc: d > 0 ? 'start' : 'end', custo: Math.abs(aa - aM) + 2 * g }); } }
          // perto do alto do arco (a linha de cima não corta o círculo): logo acima dele
          if (dentroArco(90)) for (const g of [4, 8]) pos.push({ x: C + 8, j: Math.max(0, Math.round((CY - R - g - BASE) / PA)), anc: 'start', custo: Math.abs(90 - aM) + 20 + g });
          pos.sort((p1, p2) => p1.custo - p2.custo); poe(tL, wTx.L, pos.map((q) => [q.x, q.j, q.anc]));
          const rTx = op.raioEx ? `r = ${op.raioEx.r} ${op.raioEx.un}` : 'r'; if (tRr.textContent !== rTx) tRr.textContent = rTx;
          if (!noRaio(tRr, wDe(rTx), rTx === 'r') && rTx !== 'r') { tRr.textContent = 'r'; noRaio(tRr, wDe('r'), true); }
        } else { sh(tRr, false); sh(tL, false); }
        if (comAl) { const cimaA = q === 1, js = cimaA ? [n - 1, n - 2] : [n + 1, n + 2];
          poeNoSetor(tAl, wTx['α'], a1, a2, rAl + 5, js);
        } else sh(tAl, false);
        if (comEsp) { // "espelho": ao lado do ponto espelho, fora do círculo, na linha mais perto dele
          const js = []; for (let j = 0; j <= 2 * n; j++) js.push(j); js.sort((a, b) => Math.abs(Y(a) - 5 - ey) - Math.abs(Y(b) - 5 - ey));
          // rodada 5 (M1): com a leitura ao lado, o nome curto ("espelho"), e ele termina a 24px da leitura, no mínimo (não se lê
          // "espelho cos = ½", com os valores do P)
          const wE = wTx[nomeEsp], xMax = lado ? W - 14 - wE : Infinity;
          poe(tEsp, wE, js.slice(0, 3).map((j) => [Math.max(ex + 12, C + meia(Y(j)) + 7), j, 'start']).filter(([x0]) => x0 <= xMax));
        } else sh(tEsp, false); }
      const g = Math.round(ang), e = exato(g), pi = emPi(g), gt = txtAng(ang), g360 = ((g % 360) + 360) % 360, num = (v) => (Math.abs(v) < 0.0005 ? 0 : v).toFixed(2).replace('.', ',').replace('-', '−');
      const sg = (v) => Math.abs(v) < 0.0005 ? '0' : v > 0 ? '+' : '−';
      // uma leitura por item; ao lado da figura pequena, as compridas quebram entre os dois pedaços (nunca dentro deles)
      const hs = f.pit ? [] : [`<span class="c-ang"><b class="nw">${gt.replace('\u2009', '<span class="mil">\u2009</span>')}°</b>${pi && !f.semRad && !op.so ? `<span class="c-eq"> = </span>${fr(pi)} rad` : ''}</span>`];
      if (f.rad1 && !op.exemplo) hs.push(`<span>${nw('arco destacado = 1 raio')} ${nw(`= <b>1 rad</b> ${APROX} 57,3°`)}</span>`);
      if (f.compr) { const vr = rad(Math.abs(ang)), piA = Number.isInteger(ang) && g !== 0 ? emPi(Math.abs(g)) : null, un = Math.abs(vr - 1) < 0.005 ? 'raio' : 'raios';
        // L19: com π exato, a fração de π junto do decimal
        hs.push(piA ? `<span>${nw(`arco = <b>${fr(piA)}</b>`)} ${nw(`${APROX} ${num(vr)} ${un}`)}</span>` : `<span>arco = <b>${num(vr)}</b> ${un}</span>`);
        // e, na folha do exemplo, o arco com o raio do exemplo (L = θ · r), quando o ângulo tem π exato
        if (op.raioEx && piA) { const k = Math.abs(g) * op.raioEx.r, d0 = 180, mdc = (a, b) => (b ? mdc(b, a % b) : a), m0 = mdc(k, d0), nu = k / m0, de = d0 / m0;
          const L = de === 1 ? `${nu === 1 ? '' : nu}π` : fr(`${nu === 1 ? '' : nu}π/${de}`);
          hs.push(`<span>${nw(`com raio ${op.raioEx.r} ${op.raioEx.un}:`)} ${nw(`<b>${L} ${op.raioEx.un}</b>`)}</span>`); } }
      if (f.voltas) { const k = Math.floor(g / 360); hs.push(g < 0 ? `<span>${nw('termina no mesmo ponto')} ${nw(`que <b>${g360}°</b>`)}</span>` : `<span>${nw(`${k} ${k === 1 ? 'volta inteira' : 'voltas inteiras'}`)} ${nw(`+ <b>${g360}°</b>`)}</span>`); }
      if (comEsp) hs.push(`<span>${op.so ? 'espelho' : f.alfa ? 'α (ângulo espelho)' : 'ângulo espelho'}: <b>${Math.round(al)}°</b></span>`);
      // ao lado da figura pequena, cos e sen vêm logo depois do ângulo e numa linha só (as frações não ficam uma sobre a outra:
      // B13); se a coluna for estreita, a linha quebra entre os dois. A última linha da leitura fica sem fração (não encosta na ficha)
      // L52: na relação fundamental, o quinto exato sai também em fração (cos = −0,80 = −4/5)
      const val = (v, ex0) => (ex0 ? fr(ex0) : num(v) + (f.pit && quinto(v) ? `<span class="c-eq2"> = </span>${fr(quinto(v))}` : ''));
      // valor arredondado leva "≈"; "=" só no exato
      const ig = (v, ex0) => (ex0 || Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? '=' : APROX);
      const lCos = f.sinal ? `<span class="c-cos">cos <b>(${sg(c)})</b></span>` : `<span class="c-cos">cos ${ig(c, e && e[0])} <b>${val(c, e && e[0])}</b></span>`,
        lSen = f.sinal ? `<span class="c-sen">sen <b>(${sg(s)})</b></span>` : `<span class="c-sen">sen ${ig(s, e && e[1])} <b>${val(s, e && e[1])}</b></span>`;
      if (f.vals) { if (lado) hs.splice(1, 0, `<span class="c-cs">${lSen} ${lCos}</span>`); else { const so = op.so && op.so[g360]; if (so !== 'cos') hs.push(lSen); if (so !== 'sen') hs.push(lCos); } }
      if (f.sinal) hs.push(`<span>tg: <b>${Math.abs(c) < 0.0005 ? 'não existe' : sg(s / c)}</b></span>`);
      if (f.pit) hs.push(`<span>${nw('sen² + cos²')} ${nw(`= ${num(s * s)} + ${num(c * c)} = <b>1</b>`)}</span>`);
      leg.innerHTML = lado ? hs.map((h) => `<div class="l">${h}</div>`).join('') : hs.join('');
      // ao lado da figura, a linha do eixo horizontal fica só com "A" e "cos": a leitura pula essa linha, para não se ler
      // "A cos cos = ½" (B12). A leitura nunca passa da altura da figura nos tamanhos usados, então a folha não muda ao arrastar
      if (lado && leg.isConnected) { const t0 = svg.getBoundingClientRect().top;
        for (const li of leg.children) { const r = li.getBoundingClientRect(); if (!r.height) continue; const j0 = Math.round((r.top - t0) / PA), j1 = j0 + Math.round(r.height / PA) - 1;
          if (j0 > n) break; if (j1 < n) continue;
          const pula = document.createElement('div'); pula.className = 'l c-pula'; pula.setAttribute('aria-hidden', 'true'); pula.style.minHeight = (n + 1 - j0) * PA + 'px'; leg.insertBefore(pula, li); break; } }
      P.setAttribute('aria-valuemin', '0'); P.setAttribute('aria-valuemax', '360'); P.setAttribute('aria-valuenow', String(g360)); P.setAttribute('aria-valuetext', `${gt} graus, seno ${num(s)}, cosseno ${num(c)}`);
      ouv.forEach((fn) => fn({ graus: g, cos: c, sen: s, quadrante: noEixo ? 0 : q + 1, cena: cenaAt }));
    }
    // a leitura reserva as linhas da mais comprida entre os ângulos que a cena usa (o roteiro, os do exemplo e os notáveis, onde o
    // arrasto encaixa): a folha não muda de altura quando o ponto anda
    function reserva() {
      if (!leg.isConnected) return; const a0 = ang, lista = new Set([...ROT[cenaAt].map((r) => r[0]), ...(op.angs || []), ...NOTAVEIS, a0]);
      leg.style.minHeight = ''; let mx = 0;
      for (const a of lista) { ang = a; des(); mx = Math.max(mx, leg.getBoundingClientRect().height); }
      ang = a0; const min = lado ? 0 : (op.linhasLeg || LINHAS_LEG[cenaAt] || 1) * PA;
      leg.style.minHeight = Math.max(min, Math.ceil((mx - .5) / PA) * PA) + 'px';
    }
    function anima(ate, ms, fim) { cancelAnimationFrame(raf); const de = ang, t0 = performance.now(); if (reduz() || !ms) { ang = ate; des(); fim && fim(); return; }
      const passo = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; ang = k >= 1 ? ate : de + (ate - de) * e; des(); if (k < 1) raf = requestAnimationFrame(passo); else fim && fim(); }; raf = requestAnimationFrame(passo); }
    // a fila de movimentos ([ângulo, ms], ...): fica guardada para a figura refeita continuar de onde a anterior parou
    function prox(primeiro) { if (!fila.length) { emCurso = null; return; } const [a, ms] = fila.shift(); emCurso = [a, ms, performance.now()]; anima(a, ms, () => { emCurso = null; if (fila.length) tm = setTimeout(prox, primeiro && !ms ? 250 : 900); }); }
    function toca(lista) { cancelAnimationFrame(raf); clearTimeout(tm); fila = (lista || []).slice(); emCurso = null;
      if (reduz() && fila.length) { ang = fila[fila.length - 1][0]; fila = []; des(); return api; }
      prox(true); return api; }
    function cena(nome, semTocar) { cenaAt = FLAGS[nome] ? nome : 'livre'; f = FLAGS[cenaAt]; const r = ROT[cenaAt]; cancelAnimationFrame(raf); clearTimeout(tm); fila = []; emCurso = null;
      // a leitura embaixo da figura grande reserva as linhas da cena (não pula ao arrastar)
      if (!lado) leg.style.height = '';
      reserva();
      if (!semTocar && reduz()) semTocar = true; // com "reduzir movimento", a figura vai direto ao último ponto
      if (semTocar) { if (semTocar !== 'fica') ang = r[r.length - 1][0]; des(); return api; }
      return toca(r); }
    function arrasta(ev) { const b = svg.getBoundingClientRect(), k = W / b.width, x = (ev.clientX - b.left) * k - C, y = CY - (ev.clientY - b.top) * k; let a = Math.atan2(y, x) * 180 / Math.PI; if (a < 0) a += 360;
      for (const v of [...NOTAVEIS, 360]) if (Math.abs(a - v) < 3) a = v; cancelAnimationFrame(raf); clearTimeout(tm); fila = []; emCurso = null; ang = a === 360 ? 0 : a; des(); }
    if (op.arrastar !== false) { let pega = false;
      svg.addEventListener('pointerdown', (e) => { e.preventDefault(); pega = true; try { svg.setPointerCapture(e.pointerId); } catch (_) {} arrasta(e); }); svg.addEventListener('pointermove', (e) => pega && arrasta(e)); svg.addEventListener('pointerup', () => { pega = false; }); svg.addEventListener('pointercancel', () => { pega = false; });
      P.setAttribute('tabindex', '0'); P.setAttribute('role', 'slider'); P.setAttribute('aria-label', 'Ângulo');
      // padrão de controle deslizante: → e ↑ aumentam o ângulo, ← e ↓ diminuem
      P.addEventListener('keydown', (e) => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); cancelAnimationFrame(raf); clearTimeout(tm); fila = []; emCurso = null; ang = Math.round(ang / 5) * 5 + d; des(); } }); }
    const api = { cena, toca, angulo: (g, ms) => { clearTimeout(tm); fila = []; emCurso = ms && !reduz() ? [g, ms, performance.now()] : null; anima(g, ms || 0, () => { emCurso = null; }); return api; },
      // o que falta: o movimento em curso (só o tempo que sobrava) e os seguintes
      pendente: () => (emCurso ? [[emCurso[0], Math.max(160, emCurso[1] - (performance.now() - emCurso[2]))]] : []).concat(fila), aoMudar: (fn) => { ouv.push(fn); return api; }, para: () => { cancelAnimationFrame(raf); clearTimeout(tm); }, valor: () => ang, cenaAtual: () => cenaAt, cenas: Object.keys(FLAGS), n, lado, R };
    cena(op.cena || 'livre', op.ang != null ? 'fica' : true); return api;
  }
  window.Ciclo = { cria, exato, emPi, ROT, linhasLeg: (c) => LINHAS_LEG[c] || 1, linhasLado: (c) => LINHAS_LADO[c] || 3 };
})();
