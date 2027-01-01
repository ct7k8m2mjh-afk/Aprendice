import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'De 1 000 pessoas, 100 são doentes e 900 são sadias. Dão positivo 90 doentes e 180 sadios. Dos 270 positivos, só 90 são doentes.';
export const alturas = [360, 300, 270];
export const desenho = (H) => {
  const g = H >= 360 ? 115 : H >= 300 ? 92 : 84, hb = H >= 360 ? 62 : 56, y = [10, 10 + g, 10 + 2 * g];
  const cx = (x, yy, w, n, t, c) => ret(x - w / 2, yy, w, hb, c, 8) + `<text class="f-t t-m t-semh" style="font-size:23px;fill:var(${c === 'f-b0' || c === 'f-tri' ? '--tinta' : '--folha'})" x="${x}" y="${yy + 26}" text-anchor="middle">${n}</text><text class="f-t t-semh" style="font-size:16.5px;fill:var(${c === 'f-b0' || c === 'f-tri' ? '--tinta' : '--folha'})" x="${x}" y="${yy + 48}" text-anchor="middle">${t}</text>`;
  const X1 = [180, 460], X2 = [112, 248, 392, 528], w = 126;
  let l = X1.map((x) => seg(320, y[0] + hb, x, y[1], 'f-ax')).join('') + X2.map((x, i) => seg(X1[i >> 1], y[1] + hb, x, y[2], 'f-ax')).join('');
  return l + cx(320, y[0], 150, '1 000', 'pessoas', 'f-tri') + cx(X1[0], y[1], 140, 100, 'doentes', 'f-tri') + cx(X1[1], y[1], 140, 900, 'sadios', 'f-tri')
    + cx(X2[0], y[2], w, 90, 'positivo', 'f-b1') + cx(X2[1], y[2], w, 10, 'negativo', 'f-b0') + cx(X2[2], y[2], w, 180, 'positivo', 'f-b2') + cx(X2[3], y[2], w, 720, 'negativo', 'f-b0')
    + `<text class="f-t t-m" x="320" y="${H - 7}" text-anchor="middle">270 positivos: <tspan style="fill:var(--lv-p)">90 doentes</tspan> e <tspan style="fill:var(--lv-cos)">180 sadios</tspan></text>`;
};
