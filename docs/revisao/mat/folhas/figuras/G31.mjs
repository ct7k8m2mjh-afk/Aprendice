import { texto, seg, area, ponto, ponta, pauta } from './ferramentas.mjs';
export const desc = 'Dois quadros com o mesmo triângulo. Na translação, ele desliza 2 para a esquerda e 4 para cima, e o ponto A (3, 1) vai para A linha (1, 5). Na rotação, ele gira 90 graus no sentido anti-horário em torno do ponto (0, 0), e A vai para (−1, 3).';
export const alturas = [330, 300, 270, 240];
const T = [[3, 1], [5, 1], [3, 2]], n = (x) => Math.round(x * 10) / 10;
export const desenho = (H) => {
  const u = Math.min(39.5, (H - 66) / 6.1), y0 = pauta(H - 32);
  const quadro = (x0, de, ate) => {
    const X = (x) => x0 + x * u, Y = (y) => y0 - y * u;
    return { X, Y, eixos: seg(X(de), y0, X(ate), y0, 'f-ax') + ponta(X(ate), y0, 0, 'f-setax') + seg(x0, y0 + 14, x0, Y(6.1), 'f-ax') + ponta(x0, Y(6.1), 90, 'f-setax'), pol: (v, c) => area(v.map(([a, b]) => [X(a), Y(b)]), c) + v.map(([a, b], i) => { const [p, q] = v[(i + 1) % 3]; return seg(X(a), Y(b), X(p), Y(q), 'f-r'); }).join('') };
  };
  const E = quadro(64, -.35, 5.15), D = quadro(596 - 5.4 * u, -2.15, 5.3);
  let o = E.eixos + D.eixos;
  // translação
  const T1 = T.map(([x, y]) => [x - 2, y + 4]);
  o += T.map(([x, y], i) => { const [a, b] = T1[i], L = Math.hypot(2, 4), k = 1 - .3 / L; return seg(E.X(x), E.Y(y), E.X(x + (a - x) * k), E.Y(y + (b - y) * k), 'f-pj') + ponta(E.X(x + (a - x) * k), E.Y(y + (b - y) * k), Math.atan2(4, -2) * 180 / Math.PI); }).join('');
  o += E.pol(T, 'f-tri') + E.pol(T1, 'f-tc') + ponto(E.X(3), E.Y(1), 'f-P', 6) + ponto(E.X(1), E.Y(5), 'f-b2', 6);
  o += texto(E.X(3) - 14, E.Y(1) + 8, 'A', { c: 'm p', solto: true, a: 'end' }) + texto(E.X(1) - 12, E.Y(5) + 8, "A'", { c: 'm cos', solto: true, a: 'end' });
  // rotação de 90 graus
  const gira = ([x, y], g) => { const a = g * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
  const T2 = T.map((p) => gira(p, 90));
  [T[0], T[1]].forEach((p) => { let d = ''; const f = 90 - 13 / Math.hypot(...p); for (let g = 0; g <= f; g += 3) { const [x, y] = gira(p, g); d += (g ? 'L' : 'M') + n(D.X(x)) + ' ' + n(D.Y(y)); } const [x, y] = gira(p, f), dir = Math.atan2(y, x) * 180 / Math.PI + 90; o += `<path class="f-pj" style="fill:none" d="${d}"/>` + ponta(D.X(x), D.Y(y), dir); });
  o += seg(D.X(0), D.Y(0), D.X(3), D.Y(1), 'f-pj') + seg(D.X(0), D.Y(0), D.X(-1), D.Y(3), 'f-pj');
  o += D.pol(T, 'f-tri') + D.pol(T2, 'f-tc') + ponto(D.X(3), D.Y(1), 'f-P', 6) + ponto(D.X(-1), D.Y(3), 'f-b2', 6) + ponto(D.X(0), D.Y(0), 'f-A', 6);
  o += texto(D.X(3) + 2, D.Y(1) + 27, 'A', { c: 'm p', solto: true, a: 'start' }) + texto(D.X(-1) - 10, D.Y(3) + 26, "A'", { c: 'm cos', solto: true, a: 'end' }) + texto(D.X(0) + 13, D.Y(0) + 26, 'O', { c: 'm', solto: true });
  const mx = (Q, x) => seg(Q.X(x), y0 - 5, Q.X(x), y0 + 5, 'f-ax') + texto(Q.X(x), y0 + 28, String(x).replace('-', '−'), { c: 'l' });
  const my = (Q, y, dir, dy = 7) => seg(Q.X(0) - 5, Q.Y(y), Q.X(0) + 5, Q.Y(y), 'f-ax') + texto(Q.X(0) + 12 * dir, Q.Y(y) + dy, y, { c: 'l', solto: true, a: dir > 0 ? 'start' : 'end' });
  o += mx(E, 1) + mx(E, 3) + my(E, 1, -1) + my(E, 5, -1) + mx(D, -1) + mx(D, 3) + my(D, 1, 1) + my(D, 3, 1, 14);
  o += texto(E.X(2.6), 23, 'translação', { c: 'm' }) + texto(D.X(1.8), 23, 'rotação de 90°', { c: 'm' });
  return o;
};
