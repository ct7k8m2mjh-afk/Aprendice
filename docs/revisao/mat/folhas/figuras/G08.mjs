import { texto, seg, ponto, reto, caminho, ponta, pauta } from './ferramentas.mjs';
export const desc = 'Parábola com o foco F acima do vértice V e a diretriz d, uma reta deitada, abaixo dele. V fica no meio entre F e a diretriz. Do ponto P até F são 5, e de P até a diretriz também são 5.';
export const alturas = [390, 360, 330, 300, 270, 240];
const n = (x) => Math.round(x * 10) / 10;
const grosso = (a, b, c) => `<line class="${c}" style="stroke-width:5" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}"/>`;
export const desenho = (H) => {
  // p = 2, V na origem: y = x²/4. P = (4, 4), a 5 do foco (0, 1) e a 5 da reta y = −1
  const yd = pauta(H - 32), u = Math.min(56, (yd - 30) / 6.1), cx = 300, X = (x) => cx + x * u, Y = (y) => yd - (y + 1) * u, q = (x, y) => [X(x), Y(y)];
  let d = ''; const lim = Math.sqrt(4 * 4.9);
  for (let i = 0; i <= 80; i++) { const x = -lim + 2 * lim * i / 80; d += (i ? 'L' : 'M') + n(X(x)) + ' ' + n(Y(x * x / 4)); }
  const F = q(0, 1), V = q(0, 0), P = q(4, 4), Q = q(4, -1), D = q(0, -1), xp = cx - 1.15 * u;
  return seg(cx, Y(4.9), cx, yd + 14, 'f-pj') + seg(52, yd, 592, yd, 'f-r') + caminho(d) + grosso(P, F, 'f-sen') + grosso(P, Q, 'f-cos') + reto(Q[0], Q[1], 90, 180, 15)
    + seg(xp, Y(1), cx, Y(1), 'f-pj') + seg(xp, Y(1) + 9, xp, yd - 9, 'f-r') + ponta(xp, Y(1) + 8, 90, 'f-A') + ponta(xp, yd - 8, 270, 'f-A') + texto(xp - 12, (Y(1) + yd) / 2 + 7, 'p', { c: 'm', a: 'end', solto: true })
    + ponto(...F, 'f-P', 8) + ponto(...V, 'f-A', 6) + ponto(...P, 'f-P', 7)
    + texto(F[0] - 14, F[1] - 10, 'F', { c: 'm p', a: 'end', solto: true }) + texto(V[0] + 12, V[1] + 24, 'V', { c: 'm', a: 'start', solto: true }) + texto(P[0] + 14, P[1] + 4, 'P', { c: 'm', a: 'start', solto: true })
    + texto((P[0] + F[0]) / 2 - 12, (P[1] + F[1]) / 2 - 10, '5', { c: 'm sen', a: 'end', solto: true }) + texto(P[0] + 14, (P[1] + Q[1]) / 2 + 7, '5', { c: 'm cos', a: 'start', solto: true })
    + texto(64, yd + 28, 'diretriz d', { c: 'm', a: 'start' });
};
