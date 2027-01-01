import { texto, seg, ret, seta } from './ferramentas.mjs';
export const desc = 'Dispositivo de Briot-Ruffini. À esquerda, a raiz 2. Em cima, os coeficientes 1, −2, −5 e 6. Embaixo, 1, 0, −5 e, separado, o resto −4. As setas multiplicam por 2 e somam ao próximo coeficiente.';
export const alturas = [360, 330, 300, 270];
const g = (x, y, s, c = '', t = 32) => `<text class="f-t t-m t-semh${c}" style="font-size:${t}px" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="font-size:32px;fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const X = [210, 316, 422, 536], y1 = 75, y2 = H - 85, w = 64, h = 48, ym = (y1 + y2) / 2 + 8;
  let o = g(100, y1, '2') + seg(142, y1 - 38, 142, y2 + 20, 'f-r') + seg(142, ym - 14, 582, ym - 14, 'f-pj').replace('f-pj', 'f-ax');
  o += texto(100, y1 + 34, 'raiz de', { c: 'l', solto: true }) + texto(100, y1 + 56, 'x − 2', { c: 'l', solto: true }) + texto(366, y1 - 48, 'coeficientes de x³ − 2x² − 5x + 6', { c: 'l', solto: true });
  ['1', '−2', '−5', '6'].forEach((n, i) => { o += g(X[i], y1, n); });
  ['1', '0', '−5'].forEach((n, i) => { o += ret(X[i] - w / 2, y2 - 35, w, h, 'f-tri', 8) + g(X[i], y2, n); });
  o += ret(X[3] - w / 2, y2 - 35, w, h, 'f-b2', 8) + claro(X[3], y2, '−4');
  for (let i = 0; i < 3; i++) o += seta(X[i] + 24, y2 - 42, X[i + 1] - 22, y1 + 14, 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:2.6;stroke:var(--lapis)"').replace('class="f-seta"', 'class="f-seta" style="fill:var(--lapis)"') + `<rect class="f-b0" style="stroke:none" x="${(X[i] + X[i + 1]) / 2 - 20}" y="${ym - 26}" width="42" height="26"/>` + texto((X[i] + X[i + 1]) / 2 + 1, ym - 7, '× 2', { c: 'semh', solto: true });
  return o + seg(X[3] - w / 2 - 21, y2 - 42, X[3] - w / 2 - 21, y2 + 20, 'f-r') + texto(X[1], y2 + 46, 'quociente: x² + 0x − 5', { c: 'm p', solto: true }) + texto(X[3], y2 + 46, 'resto', { c: 'm cos', solto: true });
};
