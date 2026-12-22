import { texto, seg, ret, seta } from './ferramentas.mjs';
export const desc = 'Dispositivo de Briot-Ruffini. À esquerda, a raiz −2. Em cima, os coeficientes 2, 3, 0 e −4. Embaixo, 2, −1, 2 e, separado, o resto −8. As setas multiplicam por −2 e somam ao próximo coeficiente.';
export const alturas = [390, 360, 330, 300, 270];
const g = (x, y, s, c = '', t = 32) => `<text class="f-t t-m t-semh${c}" style="font-size:${t}px" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="font-size:32px;fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const X = [210, 316, 422, 536], y1 = 80, y2 = H - 85, w = 64, h = 48, ym = (y1 + y2) / 2 - 6;
  let o = g(100, y1, '−2', ' t-cos') + seg(142, y1 - 38, 142, y2 + 20, 'f-r') + seg(142, ym, 582, ym, 'f-ax');
  o += texto(100, y1 + 34, 'raiz de', { c: 'cos', solto: true }) + texto(100, y1 + 56, 'x + 2', { c: 'cos', solto: true });
  ['2', '3', '0', '−4'].forEach((n, i) => { o += g(X[i], y1, n) + texto(X[i], y1 - 42, ['x³', 'x²', 'x', 'sem x'][i], { c: 'l', solto: true }); });
  ['2', '−1', '2'].forEach((n, i) => { o += ret(X[i] - w / 2, y2 - 35, w, h, 'f-tri', 8) + g(X[i], y2, n); });
  o += ret(X[3] - w / 2, y2 - 35, w, h, 'f-b2', 8) + claro(X[3], y2, '−8');
  for (let i = 0; i < 3; i++) o += seta(X[i] + 24, y2 - 42, X[i + 1] - 22, y1 + 14, 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:2.6"').replace('f-seta', 'f-b2') + `<rect class="f-b0" style="stroke:none" x="${(X[i] + X[i + 1]) / 2 - 28}" y="${ym - 14}" width="58" height="28"/>` + texto((X[i] + X[i + 1]) / 2 + 1, ym + 6, '× (−2)', { c: 'cos semh', solto: true });
  return o + seg(X[3] - w / 2 - 21, y2 - 42, X[3] - w / 2 - 21, y2 + 20, 'f-r') + texto(X[1], y2 + 46, 'quociente: 2x² − x + 2', { c: 'm p', solto: true }) + texto(X[3], y2 + 46, 'resto', { c: 'm cos', solto: true });
};
