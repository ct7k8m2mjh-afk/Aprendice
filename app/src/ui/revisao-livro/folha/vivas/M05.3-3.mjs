/**
 * Mover e virar x²: quem ensina é a equação (dono, 30/12/2026: "Eu quero que ensine a equeacao e a resolucao"). Um gráfico só, grande, e a
 * conta ao lado, linha por linha, como no quadro: troca o x, resolve, marca o ponto, e a curva vai junto. O número sai do gráfico para a
 * conta e o resultado volta para o eixo, onde vira o ponto novo. Dentro do parêntese, o termo atravessa o igual e troca de sinal.
 */
import { texto, mao, some, seg, seta, ponta, ponto, viaja, caixinha, deixa, caminho, ret } from './ferramentas.mjs';
import { aoLado, largura } from './nota.mjs';
import { letras, TELA } from './letras.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M05.3-3';
export const desc = 'O gráfico de x² e, ao lado, quatro contas. x² + 2: em x = 1, 1² + 2 dá 3, e a curva sobe 2. (x − 2)²: o parêntese dá 0 em x = 2, e a curva anda 2 para a direita. (x + 2)²: o parêntese dá 0 em x = −2, e ela anda 2 para a esquerda. −x²: em x = 1 a altura é −1, e a curva vira para baixo.';
export const alturas = [300, 270];
export const letra = TELA.nota[0];
const K = 2;
export const numeros = () => ({ um: 1, k: K, menosK: -K, zero: 0, y1: 1 ** 2, y2: 1 ** 2 + K, x3: 0 + K, x4: 0 - K, y5: -(1 ** 2), expoente: 2 });
export const dados = ['um', 'k', 'zero']; // o que a frase dá de saída
const L = (em, depois, conta = 0.15) => ({ ate: 1, em, reto: true, conta, ...(depois ? { depois } : {}) });
const parentese = (i, fala) => ({ fala, luz: { ['l' + i]: 1 }, move: { ['e' + i]: L(0.5, null, 0.9), ['t' + i]: L(1.9, 'e' + i, 0.9), ['n' + i]: L(1.75, 't' + i), ['s' + i]: L(1.3, 'n' + i, 0.6) } });
export const roteiro = {
  comeco: { l1: 0, l2: 0, l3: 0, l4: 0, l5: 0, x1: 0, r1: 0, y1: 0, p1: 0, c1: 0, x2: 0, k2: 0, r2: 0, y2: 0, s2: 0, e3: 0, t3: 0, n3: 0, s3: 0, e4: 0, t4: 0, n4: 0, s4: 0, x5: 0, r5: 0, y5: 0, s5: 0, eixoX: 0, fim: 0 },
  momentos: [
    { fala: ['Troque x por {um}:', { com: 'r1', t: ' dá {y1}.' }], luz: { l1: 1 }, move: { x1: L(1.2), r1: L(0.5, 'x1', 0.7), y1: L(1.3, 'r1'), p1: L(0.6, 'y1'), c1: L(1.2, 'p1', 0.5) } },
    { fala: ['Soma fora:', { com: 'r2', t: ' a altura sobe {k}.' }], luz: { l2: 1 }, move: { x2: L(1.1), k2: L(0.8, 'x2'), r2: L(0.5, 'k2', 0.9), y2: L(1.4, 'r2'), s2: L(1.3, 'y2', 0.6) } },
    parentese(3, ['O parêntese dá {zero} em', { com: 'n3', t: ' x = {x3}.' }]),
    parentese(4, ['O parêntese dá {zero} em', { com: 'n4', t: ' x = {x4}.' }]),
    { fala: ['Menos na frente:', { com: 'r5', t: ' troca o sinal.' }], luz: { l5: 1 }, move: { x5: L(1.1), r5: L(0.5, 'x5', 0.9), y5: L(1.35, 'r5'), s5: L(1.7, 'y5'), eixoX: L(0.3, 's5', 0.6) } },
    { fala: ['Fora: altura.', { com: 'fim', t: ' Dentro: lado contrário.' }], move: { fim: L(1, null, 2.2) } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), suave = (p) => p * p * (3 - 2 * p), mix = (a, b, p) => a + (b - a) * p, sin = (v) => String(v).replace('-', '−');
const ALTO = 6.2, BAIXO = -3.7, TN = 2.9;
/** o palco: o gráfico à esquerda (ex, ey = px por unidade), a conta à direita (x0; yl = a base de cada linha) e a frase embaixo dela */
export const medidas = (H, extra = 0, z = 1) => {
  const LT = letras(z), esq = 50 - extra / 2, w = 286 + extra * 0.4, ey = (H - 18) / (ALTO - BAIXO), y0 = 8 + ALTO * ey, nota = H - 12 - LT.salta, y1 = 14 + LT.conta * 0.7, passo = (nota - LT.t1 * 2.35 - y1) / 4;
  return { ex: w / 9, ey, cx: esq + w / 2, y0, x0: esq + w + 26, nota, linhas: [0, 1, 2, 3, 4].map((i) => y1 + passo * i), passo, LT };
};
/** as peças de uma conta escrita à mão a partir de x: [texto, começo, meio, fim] de cada uma */
const pecas = (x, tam, l) => { let a = x, r0 = 0; return l.map((s) => { const colado = s.startsWith('~'), t = s.replace('~', ''); if (a > x) a += (colado ? (t === '²' ? 0.05 : /[()1]/.test(t) ? 0.15 : 0) : 0.242) * tam; if (l[r0++ - 1] === '~²' && !colado) a += 0.12 * tam; const w = largura(t, tam), r = { t, a, m: a + w / 2, b: a + w }; a += w; return r; }); };

export const desenho = (H, E = linha.fim, extra = 0, z = 1) => {
  const M = medidas(H, extra, z), { ex, ey, cx, y0, x0, linhas, LT } = M, N = numeros(), X = (x) => cx + x * ex, Y = (y) => y0 - y * ey, U = LT.u;
  let o = '', cur = '', nomes = '', voo = '', pts = '';
  const risca = (fn, a, b, cls, w) => { const P = []; for (let j = 0; j <= 72; j++) { const x = a + (b - a) * j / 72, y = fn(x); if (y <= ALTO + 0.02 && y >= BAIXO - 0.02) P.push(`${X(x).toFixed(1)} ${Y(y).toFixed(1)}`); } return P.length > 1 ? caminho('M' + P.join('L'), cls).replace('fill:none', `fill:none;stroke-width:${w}`) : ''; };
  // os eixos, com os números de que a conta precisa
  o += seg(X(-4.4), y0, X(4.4), y0, 'f-ax') + ponta(X(4.4), y0, 0, 'f-setax') + seg(cx, Y(BAIXO), cx, Y(ALTO), 'f-ax') + ponta(cx, Y(ALTO), 90, 'f-setax');
  const eixo = (s, x, y, op = 1, luz = 0) => some(texto(x, y, sin(s), { c: luz > 0 ? 'semh' : '', solto: true, t: LT.rot }), op), xe = (v) => ({ x: X(v) + (v < 0 ? -2 : 0), y: y0 + LT.rot * 1.25, l: 'n', t: LT.rot }), ye = (v) => ({ x: cx - LT.rot * 0.85, y: Y(v) + LT.rot * 0.36, l: 'n', t: LT.rot });
  for (const v of [-2, -1, 1, 2]) o += seg(X(v), y0 - 3.5, X(v), y0 + 3.5, 'f-ax'); for (const v of [-1, 1, 3]) o += seg(cx - 3.5, Y(v), cx + 3.5, Y(v), 'f-ax');
  const saindo = (...p) => Math.min(...p.map(deixa));
  const vira = suave(E.s5), F = suave(fase(E.fim, 0.2, 1)), antes = 1 - fase(vira, 0, 0.12), livre = antes + E.eixoX; // na virada a curva varre os números do eixo x: eles saem e voltam (o 1 e o −1, do outro lado do eixo)
  nomes += eixo(1, xe(1).x, xe(1).y, saindo(E.x1, E.x2, E.x5) * antes, E.l1 + E.l2 + E.l5) + eixo(-1, xe(-1).x, xe(-1).y, antes * (1 - fase(E.n4, 0.4, 0.55) + fase(E.s4, 0, 0.2)), E.l5) + eixo(1, X(1), y0 - 7, E.eixoX * (1 - fase(E.fim, 0, 0.18))) + eixo(-1, X(-1) - 2, y0 - 7, E.eixoX * (1 - fase(E.fim, 0, 0.18))) + eixo(2, xe(2).x, xe(2).y, livre, E.l3) + eixo(-2, xe(-2).x, xe(-2).y, livre, E.l4) + eixo(1, ye(1).x, ye(1).y, 1 - fase(E.s2, 0, 0.1), E.l1) + eixo(3, ye(3).x, ye(3).y, fase(E.r2, 0, 1) * (1 - fase(E.e3, 0, 0.6)), E.l2) + eixo(-1, ye(-1).x, ye(-1).y, fase(E.r5, 0, 1), E.l5); // o número da altura só fica enquanto a conta fala dele: a curva passa por ali
  const acesa = (l, s, op) => some(caixinha(l.x, l.y, s, l.t / 18), op); // de onde o número sai e onde ele chega
  o += acesa(xe(1), 1, E.l1 * (1 - fase(E.r1, 0, 1)) + E.l2 * (1 - fase(E.k2, 0, 1)) + E.l5 * (1 - fase(E.r5, 0, 1))) + acesa(ye(1), 1, E.l1 * fase(E.y1, 0.7, 0.95)) + acesa(ye(3), 3, E.l2 * fase(E.y2, 0.7, 0.95)) + acesa(xe(K), K, E.l3 * fase(E.n3, 0.7, 0.95)) + acesa(xe(-K), '00', E.l4 * fase(E.n4, 0.7, 0.95)) + acesa(ye(-1), '00', E.l5 * fase(E.y5, 0.7, 0.95));
  // x²: três pontos e a curva; depois ela fica tracejada, para comparar
  const S2 = suave(E.s2), S3 = suave(E.s3), S4 = suave(E.s4), S5 = suave(E.s5);
  const base = (x) => x * x, R = Math.sqrt(ALTO), fundo = fase(E.s2, 0, 0.15);
  if (E.c1 > 0) cur += some(risca(base, -R * E.c1, R * E.c1, 'f-arco', 3.2), 1 - fundo) + some(risca(base, -R, R, 'f-pj', 2), fundo);
  /** a curva da vez e os pontos dela; a de antes sai quando a próxima começa, e no fim voltam todas */
  const vez = [null, [E.s2, (x) => x * x + K * S2, 0, K * S2, Math.sqrt(ALTO - K * S2)], [E.s3, (x) => (x - K * S3) ** 2, K * S3, 0, R], [E.s4, (x) => (x + K * S4) ** 2, -K * S4, 0, R], [E.s5, (x) => (1 - 2 * S5) * x * x, 0, 0, null]];
  const sai = [0, E.e3, E.e4, E.x5, 0], entra = [0, 1, fase(E.e3, 0.2, 1), fase(E.e4, 0.2, 1), fase(E.x5, 0.1, 0.5)];
  for (let i = 1; i < 5; i++) {
    const [p, fn, vx, vy, r] = vez[i]; if (i === 1 ? p <= 0 : entra[i] <= 0) continue;
    const vivo = i === 4 ? 1 : 1 - fase(sai[i], 0, 0.7), chega = i === 1 ? lim(p * 12) : entra[i], op = i === 4 ? mix(1, 0.45, F) : Math.max(vivo, F * 0.45), largo = r ?? Math.min(R, Math.sqrt(-BAIXO / Math.max(0.12, 2 * S5 - 1)));
    cur += some(risca(fn, vx - Math.min(3.9, largo), vx + Math.min(3.9, largo), 'f-arco', 3.2), op * chega);
    const marcas = i === 1 ? [-1, 0, 1] : i === 4 ? [-1, 0, 1] : [0]; for (const m of marcas) pts += some(ponto(X(vx + m), Y(fn(vx + m)), 'f-P', i === 1 && m === 1 || i === 4 && m === 1 || marcas.length === 1 ? 5.5 : 4), (m === 0 ? Math.max(vivo, F) : vivo * (1 - F)) * chega);
    // quanto o ponto andou
    if (i === 1) pts += some(seta(X(1) + 9, Y(1), X(1) + 9, Math.min(Y(1) - 14, Y(1 + K * S2)), 'f-arco'), fase(p, 0.3, 0.6) * vivo); if (i === 2 || i === 3) pts += some(seta(X(0), y0 - 9, i === 2 ? Math.max(X(0) + 14, X(vx) - 7) : Math.min(X(0) - 14, X(vx) + 7), y0 - 9, 'f-arco'), fase(p, 0.3, 0.6) * Math.max(vivo, F));
  }
  // os pontos de x²
  const p0 = 1 - Math.max(fase(E.s2, 0, 0.1)); [0, -1, 1].forEach((m, j) => { pts += some(ponto(X(m), Y(m * m), 'f-P', m === 1 ? 5.5 : 4), (m === 1 ? fase(E.p1, 0, 0.35) : fase(E.p1, 0.35 + 0.2 * j, 0.7 + 0.15 * j)) * p0); });
  const guia = (v, q, fimG, desce = q) => some(seg(X(1), Y(v), cx, Y(v), 'f-pj'), q * fimG) + some(seg(X(1), y0, X(1), Y(v), 'f-pj'), desce * fimG);
  o += guia(1, fase(E.y1, 0.85, 1), 1 - fase(E.x2, 0, 0.25)) + guia(3, fase(E.y2, 0.85, 1), 1 - fase(E.e3, 0, 0.6)) + guia(-1, fase(E.y5, 0.85, 1), 1 - F, fase(vira, 0.12, 0.3));

  // no fim, o nome de cada curva ao lado dela
  const yn = Math.max(Y(-1.35), y0 + LT.rot * 2.75); // abaixo do −2 e do 2 do eixo, também na folha baixa, em que a letra cresce
  const nomeDe = (v, x, y, a = 'middle') => some(texto(x, y, v, { c: 'p', a, solto: true, t: LT.rot }), F);
  nomes += nomeDe('x² + 2', X(0), Y(1.42) + LT.rot * 0.5) + nomeDe('(x − 2)²', X(3), yn) + nomeDe('(x + 2)²', X(-3), yn) + nomeDe('−x²', X(1.95), Y(-3.1), 'start');

  // ---- a conta, linha por linha
  const tl = LT.num, t = LT.conta, xb = x0 + Math.max(...['(x − 2)²', '(x + 2)²'].map((s) => s.length)) * tl * 0.475 + 12, W = (i, l) => pecas(xb, t, l).map((q) => ({ ...q, y: linhas[i] })), pos = (q) => ({ x: q.m, y: q.y, l: 'mao', dx: TN * U, t }), esc = (q, op = 1) => some(mao(q.a, q.y, q.t, { c: 'semh', a: 'start', t }), op), cx1 = (q, op) => some(caixinha(q.m + TN * U, q.y, sin(q.t), U), op);
  const rot = (i, s, op) => some(texto(x0, linhas[i], s, { c: 'p semh', a: 'start', solto: true, t: tl }), op), visto = (l, p) => Math.max(l, p > 0 ? 1 : 0), brilho = (v, luz) => Math.min(1, v * 12) * luz;
  // x²: 1² = 1
  { const [a, , b, d] = W(0, ['1', '~²', '=', '1']), v = visto(E.l1, E.x1);
    nomes += rot(0, 'x²', v) + (E.x1 >= 1 ? esc(a) : '') + some(mao(a.b + 0.05 * t, a.y, '²', { c: 'semh', a: 'start', t }), fase(E.x1, 0.85, 1)) + esc(b, fase(E.r1, 0, 0.4)) + esc(d, fase(E.r1, 0.4, 1) * deixa(E.y1)); o += cx1(a, brilho(E.x1, E.l1)) + cx1(d, fase(E.r1, 0.4, 1) * E.l1);
    voo += viaja(E.x1, xe(1), pos(a), 1, { sai: [-4, 90], chega: [-90, 60] }) + viaja(E.y1, pos(d), ye(1), 1, { sai: [-10, 40], chega: [70, -30] }); }
  // x² + 2: 1² + 2 = 3
  { const [a, , m, k, b, d] = W(1, ['1', '~²', '+', '2', '=', '3']), v = visto(E.l2, E.x2), kr = { x: x0 + tl * 2.16, y: linhas[1], l: 'n', t: tl };
    nomes += rot(1, 'x² +', v) + some(texto(kr.x, kr.y, K, { c: E.l2 > 0 ? 'semh' : 'p semh', solto: true, t: tl }), v * deixa(E.k2)) + (E.x2 >= 1 ? esc(a) : '') + some(mao(a.b + 0.05 * t, a.y, '²', { c: 'semh', a: 'start', t }), fase(E.x2, 0.85, 1)) + esc(m, fase(E.k2, 0, 0.3)) + (E.k2 >= 1 ? esc(k) : '') + esc(b, fase(E.r2, 0, 0.4)) + esc(d, fase(E.r2, 0.4, 1) * deixa(E.y2)); o += acesa(kr, K, E.l2 * (1 - fase(E.r2, 0, 1))) + cx1(a, brilho(E.x2, E.l2)) + cx1(k, brilho(E.k2, E.l2)) + cx1(d, fase(E.r2, 0.4, 1) * E.l2);
    voo += viaja(E.x2, xe(1), pos(a), 1, { sai: [2, 70], chega: [-40, 60] }) + viaja(E.k2, kr, pos(k), K, { sai: [10, 34], chega: [0, 34] }) + viaja(E.y2, pos(d), ye(3), 3, { sai: [-10, 44], chega: [80, 4] }); }
  // o parêntese dá 0: o termo passa por baixo do igual e troca de sinal
  [[2, 3, '−', '+', K], [3, 4, '+', '−', -K]].forEach(([i, n, de, para, res]) => {
    const e = E['e' + n], tr = E['t' + n], nx = E['n' + n], luz = E['l' + n], v = visto(luz, e), [x, sg, k, ig, ze] = W(i, ['x', de, '2', '=', '0']), xc = ze.b + t * 0.95, f = pecas(xc, t, ['x', '=', ...(res < 0 ? ['−', '~2'] : ['2'])]).map((q) => ({ ...q, y: linhas[i] })), d = f.at(-1), ld = d.m, q = suave(tr), meio = tr > 0 && tr < 1;
    const de0 = pos(k), pa = pos(d), px = mix(de0.x, ld, q), py = linhas[i] + Math.min(1, 1.9 * Math.sin(Math.PI * q)) * t, caixa = (x, y, so, op) => { const w = mix(30.5, 19, so) * U; return some(ret(x + TN * U + 9.5 * U - w, y - 20 * U, w, 25 * U, 'f-vez', 5 * U), op); }, sinal = (s, op) => some(mao(px - t * 0.5, py, s, { c: 'semh t', t }), op);
    nomes += rot(i, `(x ${de} 2)²`, v) + [x, ig, ze].map((p) => esc(p, e)).join('') + esc(sg, e * deixa(tr)) + esc(k, e * deixa(tr)) + esc(f[0], fase(tr, 0.3, 0.5)) + esc(f[1], fase(tr, 0.4, 0.6)) + (tr >= 1 ? (res < 0 ? esc(f[2], deixa(nx)) : '') + esc(d, deixa(nx)) : '');
    if (meio) voo += caixa(px, py, res > 0 ? fase(tr, 0.76, 1) : 0, 1) + sinal(de, 1 - fase(tr, 0.4, 0.5)) + sinal(para, fase(tr, 0.5, 0.6) * (res > 0 ? 1 - fase(tr, 0.76, 0.84) : 1)) + `<text class="f-mao t-semh t-viaja" style="font-size:${t.toFixed(1)}px" x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle">2</text>`;
    o += caixa(k.m, linhas[i], 0, fase(e, 0.5, 1) * luz * (1 - fase(tr, 0, 0.25))) + caixa(d.m, d.y, res > 0 ? 1 : 0, (tr >= 1 ? 1 : 0) * luz);
    voo += viaja(nx, { ...pa, x: res < 0 ? (f[2].a + d.b) / 2 : pa.x }, xe(res), sin(res), res > 0 ? { sai: [-2, 60], chega: [110, 6] } : { sai: [-2, 60], chega: [120, 50] });
  });
  // −x²: −(1²) = −1
  { const [s, a, , f, b, m, d] = W(4, ['−(', '~1', '~²', '~)', '=', '−', '~1']), v = visto(E.l5, E.x5), r = { x: (m.a + d.b) / 2, y: linhas[4], l: 'mao', dx: TN * U, t };
    nomes += rot(4, '−x²', v) + esc(s, fase(E.r5, 0, 0.3)) + (E.x5 >= 1 ? esc(a) : '') + some(mao(a.b + 0.05 * t, a.y, '²', { c: 'semh', a: 'start', t }), fase(E.x5, 0.85, 1)) + esc(f, fase(E.r5, 0, 0.3)) + esc(b, fase(E.r5, 0, 0.4)) + esc({ ...m, t: '−1' }, fase(E.r5, 0.4, 1) * deixa(E.y5)); o += some(caixinha(a.m + TN * U, a.y, 1, U * 0.82), brilho(E.x5, E.l5)) + some(caixinha(r.x + TN * U, r.y, '00', U), fase(E.r5, 0.4, 1) * E.l5);
    voo += viaja(E.x5, xe(1), pos(a), 1, { sai: [2, 62], chega: [-26, 28] }) + viaja(E.y5, r, ye(-1), '−1', { sai: [-1, 43], chega: [90, 24] }); }
  return o + cur + pts + nomes + voo;
};

/** a frase, embaixo da conta; a seta vai até o ponto que ela explica, e só aparece quando ele existe */
export const nota = (H, { k: m, pedacos, E }, { z = 1, extra = 0 } = {}) => {
  const { x0, nota: y, LT, ex, ey, cx, y0 } = medidas(H, extra, z), P = [[1, 1], [1, 1 + K * suave(E.s2)], [K, 0], [-K, 0], [1, 1 - 2 * suave(E.s5)], null][m], noEixo = m === 2 || m === 3;
  const op = [fase(E.p1, 0, 0.6), 1, fase(E.n3, 0.8, 1), fase(E.n4, 0.8, 1), fase(E.x5, 0.85, 1), 0][m];
  if (noEixo) { // embaixo do número que ela explica, com a seta curta; ela só entra quando ele pousa no eixo (antes apontaria para o 0)
    const X = m === 2 ? cx + 0.45 * ex : Math.max(41 - extra / 2, cx - 0.35 * ex - Math.max(largura(pedacos[0].t, LT.t1), 3.4 * ex)), y1 = y0 + Math.max(2.15 * ey, LT.rot * 1.25 + LT.t1 * 0.85 + 25), ponta = [cx + P[0] * ex + (m === 2 ? 14 : -2), y0 + LT.rot * 1.25 + 9], de = [m === 2 ? X + 30 : X + 26, y1 - LT.t1 * 0.85];
    return aoLado([{ t: '', op: op * pedacos[0].op }, { t: '', op: 0 }], { x: X, y: y1, seta: [de, [(de[0] + ponta[0]) / 2 + 6, (de[1] + ponta[1]) / 2 + 2], ponta], t1: LT.t1 }) + aoLado(pedacos, { x: X, y: y1, cor: 'sen', t1: LT.t1, t2: LT.t2, salta: LT.salta });
  }
  const alvo = P && [cx + P[0] * ex + (m === 1 ? 20 : 12), y0 - P[1] * ey + 2], de = [x0 - 7, y - LT.t1 * 0.28];
  const flecha = P ? aoLado([{ t: '', op: op * pedacos[0].op }, { t: '', op: 0 }], { x: x0, y, seta: [de, [de[0] - 22, alvo[1] + 6], alvo], t1: LT.t1 }) : '';
  return flecha + aoLado(pedacos, { x: x0, y, cor: 'sen', t1: LT.t1, t2: LT.t2, salta: LT.salta });
};
