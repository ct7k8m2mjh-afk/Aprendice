import { texto, seg, area, ponto, reto, pauta } from './ferramentas.mjs';
export const desc = 'Dois quadros com o mesmo triângulo. Na reflexão em reta, a figura aparece espelhada do outro lado da reta r, que corta o segmento de A até A linha no meio e a 90 graus. Na reflexão em ponto, a figura aparece girada 180 graus, com o ponto O no meio de A e A linha.';
export const alturas = [390, 360, 330, 300, 270, 240];
const T = [[1.7, .7], [4.3, .7], [1.7, 3.1]];
export const desenho = (H) => {
  const u = Math.min(29.5, (H - 90) / 7.4), cy = 50 + (H - 60) / 2, E = [172, cy], D = [470, cy];
  const pol = ([cx, y0], v, c) => { const q = v.map(([a, b]) => [cx + a * u, y0 - b * u]); return area(q, c) + q.map((p, i) => seg(...p, ...q[(i + 1) % 3])).join(''); };
  const pt = ([cx, y0], [a, b]) => [cx + a * u, y0 - b * u];
  // dois tracinhos: os pedaços são iguais
  const igual = (p, q) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; return [-3, 3].map((k) => seg(mx + ux * k - uy * 8, my + uy * k + ux * 8, mx + ux * k + uy * 8, my + uy * k - ux * 8)).join(''); };
  // em reta: A é a ponta de cima, na altura do meio do quadro
  const dy = -1.95, Tr = T.map(([a, b]) => [a, b + dy]), Tr1 = Tr.map(([a, b]) => [-a, b]);
  let o = `<line class="f-sen" style="stroke-width:4" x1="${E[0]}" y1="42" x2="${E[0]}" y2="${H - 18}"/>` + pol(E, Tr, 'f-tri') + pol(E, Tr1, 'f-tc');
  const B = pt(E, Tr[1]), B1 = pt(E, Tr1[1]), A = pt(E, Tr[2]), A1 = pt(E, Tr1[2]), m = [E[0], A[1]], mb = [E[0], B[1]];
  o += seg(...A, ...A1, 'f-pj') + igual(A, m) + igual(m, A1) + seg(...pt(E, Tr[0]), ...pt(E, Tr1[0]), 'f-pj');
  o += ponto(...A, 'f-P', 6) + ponto(...A1, 'f-b2', 6) + texto(A[0] + 12, A[1] - 8, 'A', { c: 'm p', solto: true, a: 'start' }) + texto(A1[0] - 10, A1[1] - 8, "A'", { c: 'm cos', solto: true, a: 'end' }) + texto(E[0] + 12, H - 22, 'r', { c: 'm p', solto: true, a: 'start' });
  o += reto(E[0], A[1], 270, 360, 13);
  // em ponto
  const Tp = T.map(([a, b]) => [a - .5, b - .3]), Tp1 = Tp.map(([a, b]) => [-a, -b]), C = pt(D, Tp[2]), C1 = pt(D, Tp1[2]);
  o += pol(D, Tp, 'f-tri') + pol(D, Tp1, 'f-tc') + [0, 1].map((i) => seg(...pt(D, Tp[i]), ...pt(D, Tp1[i]), 'f-pj')).join('') + seg(...C, ...C1, 'f-pj') + igual(C, D) + igual(D, C1);
  o += ponto(...D, 'f-A', 7) + ponto(...C, 'f-P', 6) + ponto(...C1, 'f-b2', 6) + texto(D[0] - 14, D[1] - 8, 'O', { c: 'm', solto: true, a: 'end' }) + texto(C[0] + 12, C[1] - 8, 'A', { c: 'm p', solto: true, a: 'start' }) + texto(C1[0] - 12, C1[1] + 20, "A'", { c: 'm cos', solto: true, a: 'end' });
  o += texto(E[0], 23, 'em reta', { c: 'm' }) + texto(D[0], 23, 'em ponto', { c: 'm' });
  return o;
};
