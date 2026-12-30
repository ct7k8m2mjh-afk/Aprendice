/**
 * O CAMALEÃO DO APRENDICE EM 2D (dono, 30/12/2026: "Coloque um mascote camaleao fazendo isso. Pode fazer ele de forma simples"). É o mascote
 * oficial (docs/mascote), redesenhado no traço dos flashcards e cortado em peças: cauda, corpo, pés, mandíbula e cabeça. O olho, a pálpebra,
 * a língua e o galho são riscados aqui, porque mudam de forma. Os quatro pés ficam sempre presos no galho.
 * Medidas em "unidades" da folha de origem (pecas/camaleao/camaleao.py); U = px do desenho por unidade. Virado para a direita.
 */
import { ilustra } from './ilustra.mjs';
const U = 0.156, RAD = Math.PI / 180, TINTA = '#301c16', FIO = 'rgba(252,250,245,.62)';
const PECA = {
  cauda: { w: 47.25, h: 81.75, px: 0.7012, py: 0.2099, em: [318, 462] }, corpo: { w: 104.25, h: 82.25, px: 0.5049, py: 0.9, em: [600, 645] }, pes: { w: 67.75, h: 21.5, px: 0.542, py: 0.6206, em: [600, 645] },
  'corpo-fala': { w: 104.25, h: 82.25, px: 0.5049, py: 0.9, em: [600, 645] },
  cabeca: { w: 56, h: 80.25, px: 0.1799, py: 0.8161, em: [800, 440] }, mandibula: { w: 39.75, h: 20.25, px: 0.0417, py: 0.051, em: [846, 398] },
};
export const pecas = ['cauda', 'corpo', 'cabeca', 'mandibula'].flatMap((x) => [x, x + '-fio']).concat('pes').map((x) => 'camaleao/' + x);
const n1 = (v) => (Math.round(v * 10) / 10).toString(), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), PESCOCO = PECA.cabeca.em, CANTO = PECA.mandibula.em;
const gira = ([x, y], [a, b], g) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [a + (x - a) * c - (y - b) * s, b + (x - a) * s + (y - b) * c]; };
/** onde está, no desenho, um ponto da cabeça: `cabeca` = graus (para baixo é mais), (x, y) = o meio do bicho e a linha do galho */
export const naCabeca = (p, { x, y, cabeca = 0 }) => { const q = gira(p, PESCOCO, cabeca); return [x + (q[0] - 600) * U, y + (q[1] - 645) * U]; };
const OLHO = [917.5, 323.5];
export const ABRE = 17;
/** a ponta da boca aberta, de onde a língua sai */
export const boca = (o) => naCabeca([1046, 424], o);
export const olho = (o) => naCabeca(OLHO, o);
const T = (cor, w, cheio = 'none') => `style="fill:${cheio};stroke:${cor};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round"`, liga = (P) => 'M' + P.map((p) => p.map(n1).join(' ')).join('L');
/** a língua: fina, com a ponta gorda que gruda. De `a` (a boca) até `b`; `verga` = quanto ela verga com o peso, em fração do comprimento */
export const lingua = (a, b, verga = 0) => {
  const D = Math.hypot(b[0] - a[0], b[1] - a[1]); if (D < 1.5) return '';
  const N = 14, arco = 2 * verga * D, dx = (b[0] - a[0]) / D, dy = (b[1] - a[1]) / D, m = [(a[0] + b[0]) / 2 - dy * arco, (a[1] + b[1]) / 2 + dx * arco], q = (t) => [0, 1].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i]), E = [], F = [];
  for (let i = 0; i <= N; i++) { const t = i / N, p = q(t), k = q(Math.min(1, t + 0.02)), j = q(Math.max(0, t - 0.02)), L = Math.hypot(k[0] - j[0], k[1] - j[1]) || 1, nx = -(k[1] - j[1]) / L, ny = (k[0] - j[0]) / L, r = 1.9 - 0.5 * Math.min(1, D / 120) * Math.sin(Math.PI * t); E.push([p[0] + nx * r, p[1] + ny * r]); F.unshift([p[0] - nx * r, p[1] - ny * r]); }
  const cx = n1(b[0]), cy = n1(b[1]), R = 1.6 + 2.9 * lim(D / 12), corpo = liga([...E, ...F]) + 'Z';
  return `<path d="${corpo}" ${T(TINTA, 2.2, TINTA)}/><circle cx="${cx}" cy="${cy}" r="${n1(R + 1.1)}" style="fill:${TINTA}"/><path d="${corpo}" ${T('none', 0, '#ee8f93')}/><circle cx="${cx}" cy="${cy}" r="${n1(R)}" style="fill:#ee8f93"/><circle cx="${n1(b[0] - 0.9)}" cy="${n1(b[1] - 1.1)}" r="${n1(R * 0.36)}" style="fill:#fbc9c9"/>`;
};
/**
 * o bicho inteiro. o = { x, y, cabeca, boca: 0 a 1, olhar: [x, y] de -1 a 1, fecha: 0 a 1 (a pálpebra), cauda: graus }; `galho` = o SVG do galho,
 * que passa por trás dos pés de cá; `naBoca` = o que fica entre a mandíbula e a cabeça (a língua);
 * `braco` = { fio, svg } do braço de trás que aponta (fala.mjs): com ele, o corpo é o que não tem esse braço
 */
export const camaleao = (o, galho = '', naBoca = '', braco = null) => {
  const { x, y, cabeca = 0, boca: ab = 0, olhar = [0, 0], fecha = 0, cauda = 0 } = o;
  const p = (nome, g, em, fio = '') => { const k = PECA[nome]; return ilustra('camaleao/' + nome + fio, { x: em[0], y: em[1], w: k.w, h: k.h, px: k.px, py: k.py, gira: g }); };
  const solto = (nome) => [x + (PECA[nome].em[0] - 600) * U, y + (PECA[nome].em[1] - 645) * U], H = (u) => naCabeca(u, o), canto = H(CANTO), mand = cabeca + ABRE * ab;
  const corpo = braco ? 'corpo-fala' : 'corpo', bicho = (fio) => p('cauda', cauda, solto('cauda'), fio) + (braco ? (fio ? braco.fio : braco.svg) : '') + p(corpo, 0, solto(corpo), fio), rosto = (fio) => p('mandibula', mand, canto, fio), cara = (fio) => p('cabeca', cabeca, solto('cabeca'), fio);
  // o vão da boca: entre a linha de cima e a mandíbula aberta
  let vao = ''; if (ab > 0.02) { const L = [[850, 398], [900, 420], [945, 420], [1000, 412], [1072, 402]], b = L.map((u) => H(gira([u[0] - 6, u[1] + 6], CANTO, ABRE * ab))); vao = `<path d="${liga([...L.map(H), ...b.reverse()])}Z" ${T('#8a3038', 1, '#8a3038')}/>`; }
  // o olho em torre: um anel verde, a íris âmbar e a pupila; a pálpebra fecha de cima e de baixo
  const R = 66 * U, r = 46 * U, c = H(OLHO), g = cabeca * RAD, v = [olhar[0] * 15 * U, olhar[1] * 15 * U], i = [c[0] + v[0], c[1] + v[1]], pu = [i[0] + olhar[0] * 12 * U, i[1] + olhar[1] * 12 * U], C = (q, raio, cor, ex = '') => `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="${n1(raio)}" style="fill:${cor}${ex}"/>`;
  let ol = C(c, R, '#549a49', `;stroke:${TINTA};stroke-width:1.1`) + C(i, r, '#efa21f', `;stroke:${TINTA};stroke-width:1.1`) + C(pu, r * 0.58, '#1c1411') + C([pu[0] - 1, pu[1] - 1.2], 0.9, '#fdf6e6');
  { const h = lim(fecha, 0.02), // de olho aberto, a de cima some e a de baixo sobe um pouco: é o olho sorrindo
    Q = R - 0.6, meio = (s, k) => { const P = []; const y0 = s * Q * (1 - k), lx = Math.sqrt(Math.max(0, Q * Q - y0 * y0)), a0 = Math.atan2(y0, -lx), a1 = Math.atan2(y0, lx); for (let j = 0; j <= 12; j++) { const w = s < 0 ? a0 + ((a1 - a0 + 2 * Math.PI) % (2 * Math.PI)) * j / 12 : a0 - ((a0 - a1 + 2 * Math.PI) % (2 * Math.PI)) * j / 12, X = Math.cos(w) * Q, Y = Math.sin(w) * Q; P.push([c[0] + X * Math.cos(g) - Y * Math.sin(g), c[1] + X * Math.sin(g) + Y * Math.cos(g)]); } return P; };
    const arco = (a, b, v) => Array.from({ length: 9 }, (_, j) => { const t = j / 8, k = 4 * t * (1 - t) * v; return [a[0] + (b[0] - a[0]) * t - Math.sin(g) * k, a[1] + (b[1] - a[1]) * t + Math.cos(g) * k]; }), cima = meio(-1, h * 1.1), baixo = meio(1, Math.max(0.3, h * 0.9)), risco = arco(cima[0], cima[12], 3.4 * h); ol += `<path d="${liga(baixo)}Z" style="fill:#63a755"/><path d="${liga([...cima, ...[...risco].reverse()])}Z" style="fill:#6cb35c"/><path d="${liga(risco)}" ${T(TINTA, 1.3)}/>`;
  }
  return bicho('-fio') + rosto('-fio') + cara('-fio') + galho.fio + bicho('') + galho.svg + p('pes', 0, solto('pes')) + vao + rosto('') + naBoca + cara('') + ol;
};
/** o galho em que ele se segura: um pé de árvore que nasce do chão, abre em dois e segura o ramo deitado. (x, y) = o mesmo do bicho; `chao` = a linha do chão */
export const galho = ({ x, y }, chao) => {
  const P = (t) => t.replace(/(-?[\d.]+),([yc])(-?[\d.]+)/g, (_, a, q, b) => `${n1(x + +a)} ${n1((q === 'y' ? y : chao) + +b)}`), CASCA = '#a8703f', SOMBRA = '#8a5930', LUZ = '#c89460';
  const ramo = (s) => P(`M-44,y${3 - s}C-28,y${-1 - s} -10,y${4 - s} 12,y${0 - s}C28,y${-2 - s} 40,y${2 - s} 50,y${-1 - s}`), tronco = P('M-21,c0C-12,c-3 -11,c-12 -11,c-24C-11,c-40 -15,y26 -20,y2L-10,y2C-7,y14 -4,y22 -2,y25C2,y18 7,y10 14,y0L22,y2C14,y14 4,y24 1,y36C-1,y48 0,c-20 1,c-12C2,c-4 5,c-2 11,c0Z'), dobra = P('M-3,y34C-5,y48 -4,c-22 -3,c-10'), folha = P('M-9,y44C-16,y34 -26,y34 -31,y39C-26,y47 -16,y49 -9,y44Z'), veia = P('M-10,y44C-17,y40 -22,y39 -27,y39.5');
  return { fio: `<path d="${tronco}" ${T(FIO, 3.6)}/><path d="${ramo(0)}" ${T(FIO, 11.4)}/><path d="${folha}" ${T(FIO, 3.6)}/>`, svg: `<path d="${folha}" ${T(TINTA, 1.3, '#63a755')}/><path d="${veia}" ${T('#3c7e46', 1)}/><path d="${tronco}" ${T(TINTA, 1.4, CASCA)}/><path d="${dobra}" ${T(SOMBRA, 1.6)}/><path d="${ramo(0)}" ${T(TINTA, 9.2)}/><path d="${ramo(0)}" ${T(CASCA, 6.5)}/><path d="${ramo(1.6)}" ${T(LUZ, 1.4)}/>` };
};
