import { texto, seg, caminho } from './ferramentas.mjs';
export const desc = 'Quatro gráficos. O primeiro sobe sempre: crescente. O segundo desce sempre: decrescente. O terceiro sobe, para um trecho e sobe de novo: não decrescente. O quarto é uma reta deitada: constante.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const y0 = H - 95, t = 14, h = y0 - t, w = 112, L = 143;
  const X = (k, u) => 52 + k * L + u * w, Y = (v) => y0 - v * h, casos = [['sobe sempre', 'crescente'], ['desce sempre', 'decrescente'], ['sobe e para', 'não decrescente'], ['fica igual', 'constante']];
  return casos.map(([a, b], k) => {
    let o = seg(X(k, -0.06), y0, X(k, 1.02), y0, 'f-ax') + seg(X(k, 0), y0 + 8, X(k, 0), t - 4, 'f-ax');
    if (k === 0) { let d = ''; for (let i = 0; i <= 30; i++) { const u = i / 30; d += (i ? 'L' : 'M') + X(k, 0.08 + 0.86 * u).toFixed(1) + ' ' + Y(0.08 + 0.35 * u + 0.5 * u * u).toFixed(1); } o += caminho(d, 'f-sen'); }
    if (k === 1) o += seg(X(k, 0.08), Y(0.92), X(k, 0.94), Y(0.1), 'f-sen');
    if (k === 2) o += seg(X(k, 0.08), Y(0.1), X(k, 0.36), Y(0.46), 'f-sen') + seg(X(k, 0.36), Y(0.46), X(k, 0.68), Y(0.46), 'f-cos') + seg(X(k, 0.68), Y(0.46), X(k, 0.95), Y(0.92), 'f-sen') + texto(X(k, 0.66), Y(0.46) + 28, 'parado', { c: 'cos', solto: true });
    if (k === 3) o += seg(X(k, 0.08), Y(0.5), X(k, 0.95), Y(0.5), 'f-cos');
    return o + texto(X(k, 0.48), y0 + 28, a) + texto(X(k, 0.48), y0 + 58, b, { c: 'p' });
  }).join('');
};
