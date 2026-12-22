/** O gomo da esfera (fuso e cunha) e o raio de um paralelo: r = R · cos φ, com φ = 60°. */
import { texto, seg, area, caminho, reto, arco, ponto } from './ferramentas.mjs';
import { roda, esfera, lig, EL } from './M11.1.mjs';
export const desc = 'À esquerda, uma esfera com um gomo pintado, de polo a polo; o ângulo do gomo, medido no centro, é theta. À direita, uma esfera com um paralelo de latitude phi: o raio R da esfera, o raio r do paralelo e o eixo formam um triângulo retângulo.';
export const alturas = [300, 270];
export const desenho = (H) => {
  const R = (H - 74) / 2, cy = 27 + R, X1 = 54 + R, X2 = 590 - R, e = Math.asin(EL), g = Math.PI / 180; let o = '';
  const P = (lat, lon, k = 1) => { const x = Math.cos(lat * g) * Math.sin(lon * g), z = Math.cos(lat * g) * Math.cos(lon * g), y = Math.sin(lat * g); return [X1 + R * k * x, cy - R * k * (y * Math.cos(e) - z * Math.sin(e)), y * Math.sin(e) + z * Math.cos(e)]; };
  const L1 = -28, L2 = 32, lin = (lon) => { let f = '', pf = 0; for (let a = -90; a <= 90; a += 2) { const p = P(a, lon), s = p[0].toFixed(1) + ' ' + p[1].toFixed(1); if (p[2] >= 0) { f += (pf ? 'L' : 'M') + s; pf = 1; } } return caminho(f, 'f-cos'); };
  const borda = []; for (let a = -90; a <= 90; a += 3) borda.push(P(a, L1)); for (let a = 90; a >= -90; a -= 3) borda.push(P(a, L2));
  o += esfera(X1, cy, R, { cor: 'f-q', roda: false }) + area(borda, 'f-tc') + roda(X1, cy, R) + lin(L1) + lin(L2);
  const O = [X1, cy], A = P(0, L1), B = P(0, L2); o += lig(O, A, 'f-r') + lig(O, B, 'f-r');
  let d = ''; for (let l = L1; l <= L2; l += 4) { const p = P(0, l, .5); d += (d ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); } o += caminho(d, 'f-arco') + ponto(X1, cy, 'f-A', 4) + texto(X1 + 3, cy - 10, 'θ', { c: 'm p semh', solto: true });
  o += texto(X1 + 2, cy + R * .62, 'fuso', { c: 'm cos semh', solto: true }) + texto(X1, H - 7, 'o gomo de ângulo θ');
  // o paralelo de 60 graus
  const r = R / 2, h = R * Math.sin(60 * g), yp = cy - h; o += esfera(X2, cy, R, { cor: 'f-q' }) + area([[X2, cy], [X2 + r, yp], [X2, yp]], 'f-tri') + roda(X2, yp, r) + seg(X2, cy, X2 + R, cy) + seg(X2, cy, X2, yp, 'f-pj') + seg(X2, yp, X2 + r, yp, 'f-cos') + seg(X2, cy, X2 + r, yp, 'f-sen') + reto(X2, yp, 270, 360, 12) + arco(X2, cy, R * .3, 0, 60) + ponto(X2, cy, 'f-A', 4);
  o += texto(X2 + R * .3 + 12, cy - 10, 'φ', { c: 'm p semh', a: 'start', solto: true }) + texto(X2 + r * .72 + 12, cy - h * .55, 'R', { c: 'm sen semh', a: 'start', solto: true }) + texto(X2 + r + 14, yp - 2, 'r', { c: 'm cos', a: 'start', solto: true }) + texto(X2, H - 7, 'o paralelo de latitude φ');
  return o;
};
