import { texto, seg, ponto, ret } from './ferramentas.mjs';
export const desc = 'Árvore com três moedas: 8 resultados. Os três com exatamente 2 caras, C C K, C K C e K C C, aparecem pintados.';
export const alturas = [390, 330, 300];
export const desenho = (H) => {
  const X = [70, 190, 310, 430], topo = 38, e = (H - 60 - topo) / 8, y3 = (i) => topo + e * (i + .5), y2 = (i) => (y3(2 * i) + y3(2 * i + 1)) / 2, y1 = (i) => (y2(2 * i) + y2(2 * i + 1)) / 2, y0 = (y1(0) + y1(1)) / 2, L = 'CK';
  const no = (x, y, l) => `<circle class="f-esp" cx="${x}" cy="${y}" r="13" style="stroke-width:1.6"/><text class="f-t t-semh" style="font-size:16px" x="${x}" y="${y + 6}" text-anchor="middle">${l}</text>`;
  let o = '', n = '';
  for (let i = 0; i < 2; i++) { o += seg(X[0], y0, X[1], y1(i), 'f-ax'); n += no(X[1], y1(i), L[i]); }
  for (let i = 0; i < 4; i++) { o += seg(X[1], y1(i >> 1), X[2], y2(i), 'f-ax'); n += no(X[2], y2(i), L[i % 2]); }
  for (let i = 0; i < 8; i++) {
    const s = L[i >> 2] + L[(i >> 1) % 2] + L[i % 2], sim = [...s].filter((c) => c === 'C').length === 2;
    o += seg(X[2], y2(i >> 1), X[3], y3(i), 'f-ax'); n += no(X[3], y3(i), L[i % 2]);
    const h = Math.min(30, e - 3);
    n += ret(X[3] + 34, y3(i) - h / 2, 78, h, sim ? 'f-b1' : 'f-b0', 6) + `<text class="f-t t-m t-semh" style="fill:var(${sim ? '--folha' : '--tinta'});letter-spacing:.12em" x="${X[3] + 74}" y="${y3(i) + 7}" text-anchor="middle">${s}</text>`;
  }
  return o + ponto(X[0], y0, 'f-A', 5) + n + ['1.ª moeda', '2.ª moeda', '3.ª moeda'].map((t, i) => texto(X[i + 1], 23, t, { c: 'l' })).join('') + texto(X[3] + 74, 23, 'Ω', { c: 'm' })
    + `<text class="f-t" x="320" y="${H - 7}" text-anchor="middle">C é cara, K é coroa. <tspan style="fill:var(--lv-p);font-weight:700">Em azul: 2 caras, 3 em 8.</tspan></text>`;
};
