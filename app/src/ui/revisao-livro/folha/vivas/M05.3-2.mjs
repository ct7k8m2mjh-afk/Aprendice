/**
 * Uma história em gráfico: o vaso enche ao lado do gráfico da altura da água, na MESMA escala em pé, e a história para nos minutos
 * 4, 6 e 8. O nível da água e o ponto do gráfico ficam sempre na mesma linha: a altura no vaso é o y do gráfico.
 * Contas: entram 100 cm³ por minuto. Base de 50 cm²: 100/50 = 2 cm por min. Base de 25 cm²: 100/25 = 4 cm por min.
 * Parte larga: 8 cm em 4 min (400 cm³). Torneira fechada: do minuto 4 ao 6. Parte estreita: 8 cm em 2 min (200 cm³).
 * O 100 sai da torneira e o 50 e o 25 saem da base: todo número da conta vem, à vista, do desenho (dono, 30/12/2026).
 * O DESENHO é ilustração 2D (dono, 30/12/2026: "A agua precisa parecer agua e nao um risco e cor azul subindo"): torneira, cabo, vidro,
 * água, respingo e bolha são peças de ilustracoes/cenas/vaso/; o jato, a superfície com ondas e o lado da água são desenhados aqui, com
 * as mesmas cores, porque mudam de forma a cada quadro. O vaso é uma CAIXA de vidro com a mesma profundidade em cima e embaixo: por isso
 * o dobro da largura é o dobro da base.
 */
import { texto, mao, some, seg, ponto, plano, viaja, caixinha, deixa } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, noAlto, noPapel } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M05.3-2';
export const desc = 'À esquerda, uma torneira em cima de um vaso de vidro com a parte de baixo larga, de base 50 centímetros quadrados, e a de cima estreita, de base 25. Entram 100 centímetros cúbicos de água por minuto. À direita, na mesma altura, o gráfico da altura da água pelo tempo: sobe devagar, 100 sobre 50, 2 centímetros por minuto, até 8 centímetros no minuto 4; fica parada até o minuto 6, com a torneira fechada; e sobe rápido, 100 sobre 25, 4 centímetros por minuto, até 16 centímetros no minuto 8.';
export const alturas = [360, 330, 300, 270];
export const pecas = ['fundo', 'agua', 'frente', 'torneira', 'cabo', 'respingo-1', 'respingo-3', 'respingo-4', 'bolha'].map((x) => 'vaso/' + x);
export const numeros = () => ({ v: 100, b1: 50, b2: 25, r1: 100 / 50, r2: 100 / 25, t1: 4, t2: 6, t3: 8, h1: 8, h2: 16 });
export const dados = ['v', 'b1', 'b2', 't1', 't2', 't3', 'h1', 'h2'];
const N = numeros(), FIM = 8, lim = (x) => Math.max(0, Math.min(1, x)), n1 = (x) => (Math.round(x * 10) / 10).toString();
/** altura da água, em cm, no minuto t */
export const altura = (t) => (t <= 4 ? N.r1 * t : t <= 6 ? 8 : 8 + N.r2 * (t - 6));
/** o jato: 0 a 1 a torneira abre e a água cai até bater; 1 a 2 ela fecha e o fim do jato cai; 2 a 3 e 3 a 4, a segunda vez */
export const jorro = (j) => { const a = j % 2, abre = j >= 4 ? 0 : Math.min(1, a), solta = j >= 4 ? 0 : lim(2 - a); return { abre, solta, q: Math.min(abre, solta) }; };
export const X0 = 350, EX = 30;
/** y0 = o fundo do vaso e o zero do gráfico; ey = px por cm; k = o tamanho das peças (1 = 14 px por cm) */
export const medidas = (H) => { const ey = Math.min(14, Math.floor((H - 38) / 312 * 56) / 4); return { y0: H - 35, ey, k: ey / 14, baixa: H < 360 }; };

const VAI = { ate: 1, reto: true }, ENCHE = 3.4, SOBE = 1.7, CAI = 0.5;
export const roteiro = {
  comeco: { aV: 0, a1: 0, a2: 0, m4: 0, t: 0, j: 0, calma: 1, v1: 0, d1: 0, r1: 0, v2: 0, d2: 0, r2: 0 },
  momentos: [
    { fala: ['Entram {v} cm³', ' por minuto.'], luz: { aV: 1 } },
    // a torneira abre, a água cai, e só quando bate no fundo o nível começa a subir; depois que fecha, a superfície se acalma
    { fala: ['Parte larga:', { com: 't', t: ' sobe devagar.' }], luz: { a1: 1 }, move: { j: [{ ate: 1, em: CAI, reto: true }, { ate: 2, em: 0.4, reto: true, apos: ENCHE }], t: { ate: 4, em: ENCHE, reto: true, conta: 0.6, apos: CAI }, calma: [{ ate: 0, em: 0.3, apos: CAI }, { ate: 1, em: 0.7, apos: ENCHE - 0.2 }] } },
    { fala: ['A cada minuto,', { com: 'r1', t: ' sobe {r1} cm.' }], luz: { aV: 1, a1: 1 }, move: { v1: { ...VAI, em: 1.8, conta: 0.3 }, d1: { ...VAI, em: 1.4, conta: 0.5, depois: 'v1' }, r1: { ate: 1, em: 0.4, depois: 'd1', conta: true } } },
    { fala: ['Torneira fechada:', { com: 't', t: ' linha deitada.' }], luz: { m4: 1 }, move: { t: { ate: 6, em: SOBE, reto: true, conta: 0.8 } } },
    { fala: ['Parte estreita:', { com: 't', t: ' sobe rápido.' }], luz: { a2: 1 }, move: { j: [{ ate: 3, em: CAI, reto: true }, { ate: 4, em: 0.4, reto: true, apos: SOBE }], t: { ate: FIM, em: SOBE, reto: true, conta: 0.8, apos: CAI }, calma: [{ ate: 0, em: 0.3, apos: CAI }, { ate: 1, em: 0.7, apos: SOBE - 0.2 }] } },
    { fala: ['A cada minuto,', { com: 'r2', t: ' sobe {r2} cm.' }], luz: { aV: 1, a2: 1 }, move: { v2: { ...VAI, em: 1.4, conta: 0.3 }, d2: { ...VAI, em: 1, conta: 0.5, depois: 'v2' }, r2: { ate: 1, em: 0.4, depois: 'd2', conta: true } } },
  ],
};
export const linha = monta(roteiro, numeros);

/** o vaso com a torneira, em px do desenho: cx = o meio da frente, y0 = o fundo por dentro, k = tamanho, ey = px por cm. Serve só a esta cena */
const CX = 108, L = 56.2, E = 28, VIDRO = 5.2, DX = 11.4, DY = 9.5, BOCA = -252, CHEIA = 224.3;
export const vaso = ({ cx, y0, k, ey }, { t, j, calma }) => {
  const h = altura(t), { q, abre, solta } = jorro(j), nivel = h * ey, balanca = (1 - calma) * lim(nivel / 8), fase = t * 7 + calma * 5 + j * 2, U = (u) => cx + u * k, V = (v) => y0 + v * k, Y = (cm) => y0 - cm * ey, yn = y0 - nivel;
  const p = (nome, o) => ilustra('vaso/' + nome, { px: 0, py: 0, ...o, x: U(o.x), y: V(o.y), w: o.w * k, h: o.h * k }), vidro = { x: -63.73, y: -241.12, w: 139.1, h: 248.37 };
  const P = (a, c) => `<polygon class="${c}" points="${a.map((v) => v.map(n1).join(',')).join(' ')}"/>`, xj = U(DX / 2);
  // a torneira; o cabo gira meia volta para abrir (visto de lado, ele encurta e alonga)
  const giro = Math.abs(Math.cos(q * 0.8 * Math.PI));
  let o = p('torneira', { x: DX / 2, y: BOCA, w: 86, h: 52.67, px: 0.8704, py: 0.9074 }) + p('cabo', { x: DX / 2 - 27.1, y: BOCA - 44.5, w: 60, h: 27, px: 0.4994, py: 0.9201, sx: Math.max(0.3, giro) }) + p('fundo', vidro);
  const seco = o; o = '';
  if (nivel > 0.2) {
    const e = h > 8 ? E : L, onda = (x) => balanca * k * (1.1 * Math.sin((x - cx) / k * 0.15 - fase) + 0.5 * Math.sin((x - cx) / k * 0.09 + fase * 1.7)), xs = Array.from({ length: 15 }, (_, i) => U(-e + 2 * e * i / 14)), frente = xs.map((x) => [x, yn + onda(x)]), pe = Math.min(3 * k, nivel);
    // o lado da água vai da parede da frente até o canto de trás do vidro e encontra a superfície no mesmo canto
    const F = e + 15.4, lado = (u, a, b, c) => P([[U(u), a], [U(u + 15.4), a - DY * k], [U(u + 15.4), Math.max(c, a - DY * k)], [U(u + 5), b], [U(u), b]], 'f-ag2');
    o += lado(L, h > 8 ? Y(8) : yn, y0 + 4 * k, V(-14)) + (h > 8 ? lado(E, yn, Y(8), Y(8) - DY * k) + P([[U(-L), Y(8)], [U(L), Y(8)], [U(L + 15.4), Y(8) - DY * k], [U(-L + DX), Y(8) - DY * k]], 'f-ag3') : '');
    // a superfície, clara, vista um pouco de cima, e a água da frente, com a borda em onda
    o += P([...frente, [U(e + 5), yn], ...xs.map((x, i) => [U(-e + DX + (F + e - DX) * i / 14), yn - DY * k + (i % 14 ? onda(x + 9 * k) : 0)]).reverse()], 'f-ag3 f-agc');
    if (nivel > pe) o += p('agua', { x: -56.39, y: -CHEIA, w: 112.9, h: 224.49, corte: { y0: 1 - (nivel - pe) / k / 224.49 } });
    o += P([...frente, [U(e), yn + pe + 0.6], [U(-e), yn + pe + 0.6]], 'f-ag1')
      // a faixa clara embaixo da borda, que balança em outro ritmo
      + P([...frente, ...xs.map((x) => [x, yn + Math.min(9 * k, nivel) + (nivel > 14 * k ? onda(x * 1.3 + 40) * 1.6 : 0)]).reverse()], 'f-ag4') + `<polyline class="f-agl" points="${frente.map((v) => v.map(n1).join(',')).join(' ')}"/>`;
    // bolhas que sobem de onde o jato bate
    if (nivel > 20 * k) [[-10, 0, 1.15], [13, 0.4, 0.85], [2, 0.72, 0.95]].forEach(([u, f, g]) => { const c = (t * 1.1 + f) % 1, fundo = Math.min(nivel / k - 9, 58); o += p('bolha', { x: DX / 2 + u + 1.6 * Math.sin(c * 9 + f * 7), y: -(nivel / k) + 7 + fundo * (1 - c), w: 12 * g, h: 12 * g, px: 0.5, py: 0.5, op: balanca * lim(c * 5) * lim((1 - c) * 6) * lim((nivel / k - 20) / 10) }); });
  }
  o = seco + some(o, lim(nivel / 3));
  if (q > 0) {
    // o jato: sai da boca, engrossa quando abre, afina e se solta quando fecha; as listras e os brilhos descem
    const a = V(BOCA), b = yn - DY / 2 * k, y1 = a + (b - a) * (1 - solta), y2 = a + (b - a) * abre, m = 5.4 * k * (0.35 + 0.65 * q);
    if (y2 - y1 > 2) {
      const M = 14, borda = (s, f = 1) => Array.from({ length: M + 1 }, (_, i) => { const y = y1 + (y2 - y1) * i / M; const z = (y - a) / (b - a); return [xj + s * m * f * (1 - 0.18 * z) + 0.5 * k * (1 - z) * Math.sin(y / k * 0.05 - fase * 2.4 + s * 0.4), y]; }), ps = (a) => a.map((v) => v.map(n1).join(',')).join(' ');
      let jato = P([...borda(-1), ...borda(1).reverse()], 'f-agj') + P([...borda(0.45), ...borda(1).reverse()], 'f-ag2') + `<polyline class="f-agl" points="${ps(borda(-1))}"/><polyline class="f-agl" points="${ps(borda(1))}"/>`;
      for (let i = 0; i < 3; i++) { const C = 58 * k, y0 = a - C + ((i / 3 + t * 1.5 + j * 0.6) % 1) * (b - a + C), y = Math.max(y1, y0), z = Math.min(y2, y0 + C); if (z - y > 1) jato += `<line class="f-agb" style="opacity:${lim((z - y - 1) / 12).toFixed(2)}" x1="${n1(xj - m * 0.42)}" y1="${n1(y)}" x2="${n1(xj - m * 0.42)}" y2="${n1(z)}"/>`; }
      o += some(jato, Math.min(lim(abre * 7), lim(solta * 6)));
    }
    // o respingo, quadro a quadro, onde o jato bate
    if (abre >= 1) { const nasce = lim((t <= 4 ? t : t - 6) * 10), i = solta < 1 ? 4 : [1, 4, 1, 3][Math.floor(t * 7) % 4], R = [[57.33, 32, 0.5066, 0.9375], [57.33, 35.67, 0.5066, 0.9439], [71, 33.33, 0.5051, 0.94], [57.33, 27.67, 0.5066, 0.9277]][i - 1], g = 0.55 + 0.35 * nasce, corta = h > 8 && i === 3 ? { x0: 0.14, x1: 0.86 } : {}; o += p('respingo-' + i, { x: DX / 2, y: -(nivel / k) - DY / 2 + 2.5, w: R[0] * g, h: R[1] * g, px: R[2], py: R[3], op: Math.min(solta, nasce), corte: corta }); }
  }
  return o + p('frente', vidro);
};

export const desenho = (H, E = linha.fim) => {
  const { t } = E, { y0, ey, k, baixa } = medidas(H), topo = y0 - 16 * ey, p = plano({ x0: X0, y0, ex: EX, ey, de: -0.3, ate: 8.7, baixo: -0.6, cima: 16 + (baixa ? 24 : 40) / ey, nx: '', ny: '' }), X = p.X, Y = p.Y, cx = CX, h = altura(t), yn = Y(h), fora = (u) => cx + (u + VIDRO) * k;
  let f = '', o = vaso({ cx, y0, k, ey }, E);
  // as alturas 8 e 16 atravessam do vaso para o gráfico
  o += seg(fora(L + DX) + 4, Y(8), X(4), Y(8), 'f-pj') + seg(fora(28 + DX) + 4, Y(16), X(8), Y(16), 'f-pj') + p.eixos + (baixa ? texto(X0 + 12, topo - 9, 'altura (cm)', { c: 'l', a: 'start', solto: true }) : texto(X0 - 10, topo - 45, 'altura (cm)', { c: 'l', a: 'end', solto: true }));
  o += p.marcaY(8) + p.marcaY(16) + [4, 6, 8].map((x) => some(p.marcaX(x, String(x), { c: 'm semh' }), lim((t - x) * 3 + 1.01))).join('') + texto(X(8) + 12, y0 + 28, 'min', { c: 'l', a: 'start' });
  // o nível da água e o ponto estão na mesma altura (de 4 a 6 min, é a própria linha do 8)
  if (t < FIM && (t < 4 || t > 6)) o += some(seg(fora(h > 8 ? 28 : L) + 2, yn, X(t), yn, 'f-pj'), lim((Math.min(Math.abs(h - 8), 16 - h, h * 2) * ey - 6) / 6));
  // a linha, até o minuto t
  const ate = (a, b) => Math.min(Math.max(t, a), b);
  if (t > 6) o += seg(X(6), Y(8), X(t), yn, 'f-cos');
  if (t > 4) o += seg(X(4), Y(8), X(ate(4, 6)), Y(8), 'f-r').replace('/>', ' style="stroke-width:6"/>');
  if (t > 0) o += seg(X(0), Y(0), X(ate(0, 4)), Y(altura(ate(0, 4))), 'f-sen');
  let n = some(texto(X0 + (baixa ? 44 : 9), baixa ? y0 - 5 : Y(6.75), 'devagar', { c: 'm sen', a: 'start', solto: true }), (baixa ? lim(t - 1.8) * (1 - lim(E.v1 * 4)) : lim((t - 3.5) * 2.5))) + some(texto(X(5) - 15, Y(8) - 14, 'parada', { c: 'm', solto: true }), lim(t * 1.4 - 6.2)) + some(texto(X(7) + 9, Y(10.5) + 7, 'rápido', { c: 'm cos', a: 'start', solto: true }), lim(t * 1.4 - 9.4));
  f += some(caixinha(X(4), y0 + 28, 4), E.m4); // a torneira fecha no minuto 4
  // as três medidas do desenho que entram na conta
  const medida = (x, y, antes, s, depois, luz, v, op = 1) => { const w = 10.2 * String(s).length, x0 = x + (antes ? 47 : 0); f += some(caixinha(x0 + w / 2, y, s), luz); n += some((antes ? texto(x, y, antes, { c: 'semh', a: 'start', solto: true }) : '') + some(texto(x0 + w / 2, y, s, { c: 'semh', solto: true }), deixa(v)) + texto(x0 + w + 7, y, depois, { c: 'semh', a: 'start', solto: true }), op); return { x: x0 + w / 2, y, l: 'n' }; };
  const dV = medida(cx + 20 * k + 6, y0 + (BOCA + 2) * k, '', N.v, 'cm³ por min', E.aV * (1 - E.r2), E.v1 < 1 ? E.v1 : E.v2, 1 - E.m4), d1 = medida(cx - 48, y0 + 28, 'base', N.b1, 'cm²', E.a1, E.d1), d2 = medida(fora(28 + DX) + 23, Y(8) - 10 * k - 6, 'base', N.b2, 'cm²', E.a2 * (1 - E.r2), E.d2);
  // as duas contas, cada uma ao lado do pedaço da linha que ela explica
  let v = '';
  [[X0 + (baixa ? 118 : 107), y0 - (baixa ? 24 : 35), E.v1, E.d1, E.r1, N.b1, N.r1, d1, { sai: [4, 116 * k], chega: [223, -121 * k] }, { sai: [0, -52], chega: [-220, 0] }, 'sen'], [X0 + 34, Y(baixa ? 12.2 : 12.8) + 1, E.v2, E.d2, E.r2, N.b2, N.r2, d2, { sai: [-34, 106 * k], chega: [-42, 56 * k] }, { sai: [0, -38], chega: [-90, 0] }, 'cos']].forEach(([x, y, a, b, r, base, dá, de, c1, c2, cor]) => {
    if (a <= 0) return; const m = (u, w, s, k = {}) => mao(u, w, s, { c: 'semh', ...k }), na = (w) => ({ x, y: w, l: 'mao', dx: 2.9 });
    n += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${x - 25}" y1="${y - 7}" x2="${x + 25}" y2="${y - 7}"/>`, lim(a * 5 - 1)) + (a >= 1 ? m(x, y - 17, N.v) : '') + (b >= 1 ? m(x, y + 13, base) : '');
    f += (a >= 1 ? some(caixinha(x + 2.9, y - 17, N.v), 1 - lim(b * 6)) : '') + (b >= 1 ? some(caixinha(x + 2.9, y + 13, base), 1 - lim(r * 6)) : '');
    n += some(m(x + 28, y, '=', { a: 'start' }) + (mao(x + 48, y, dá, { c: 'f semh' }) + mao(x + 59, y, 'cm por min', { c: 'f semh', a: 'start' })).replace(/<text /g, `<text style="fill:var(--lv-${cor})" `), r);
    v += viaja(a, dV, na(y - 17), N.v, c1) + viaja(b, de, na(y + 13), base, c2);
  });
  return f + (o + ponto(X(t), yn, t <= 4 ? 'f-P' : t <= 6 ? 'f-A' : 'f-b2', 8)).replace(/<text[^>]*><\/text>/g, '') + n + v;
};

/** a frase dentro do desenho (nota.mjs), no lugar da linha do pé */
export const frase = 'lado';
const LARG = { alto: [[210, 145], [153, 180], [201, 136], [234, 170], [188, 156], [201, 138]], papel: [[183, 131], [137, 163], [173, 120], [206, 158], [164, 141], [173, 120]] };
export const nota = (H, { k: m, pedacos, E }, estilo = frase) => {
  const { y0, ey, k, baixa } = medidas(H), Y = (v) => y0 - v * ey, cor = ['', 'sen', 'sen', '', 'cos', 'cos'][m], h = altura(E.t), larga = CX + (L + DX + VIDRO) * k, estreita = CX + (28 + DX + VIDRO) * k;
  if (estilo === 'alto') return noAlto(pedacos, { x: 150, y: baixa ? 27 : 33, w1: LARG.alto[m][0], w2: LARG.alto[m][1], cor });
  if (estilo === 'papel') return noPapel(pedacos, baixa ? { x: 464, y: 4, w: 404, h: 45, cor, fino: LARG.papel[m] } : { x: 514, y: 10, w: 236, h: 90, cor });
  const [x, y] = m === 1 || m === 2 ? [larga + 14, Y(8) + 40 * k + 4] : [estreita + (baixa ? 14 : 20), Y(16) + (H < 300 ? 20 : baixa ? 27 : 32)];
  const alvo = m === 0 || m === 3 ? null : [[x - 4, y + 20], [x - 16, y + 22], [m < 3 ? larga - 6 : estreita - 4, Math.max(Y(h) + 6, m < 3 ? Y(7.6) : Y(15.6))]];
  return aoLado(pedacos, { x, y, cor, seta: alvo, ...(baixa ? { t1: 26, t2: 29, salta: H < 300 ? 27 : 29 } : {}) });
};
