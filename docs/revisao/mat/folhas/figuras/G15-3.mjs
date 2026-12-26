import { texto, seg, area, areaLivre, arco, ponto, pauta, reto } from './ferramentas.mjs';
export const desc = 'Semicircunferência de diâmetro AB e centro O. O ponto P está na curva. O raio OP divide o triângulo em dois triângulos isósceles, com ângulos x em A e em P e ângulos y em B e em P.';
export const alturas = [360, 330, 300, 270];
const rad = (g) => g * Math.PI / 180;
const fatia = (x, y, r, a, b, c) => { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i <= 20; i++) { const g = rad(a + (b - a) * i / 20); d += `L${(x + r * Math.cos(g)).toFixed(1)} ${(y - r * Math.sin(g)).toFixed(1)}`; } return areaLivre(d + 'Z', c); };
const em = (x, y, r, g, s, c) => texto(x + r * Math.cos(rad(g)), y - r * Math.sin(rad(g)) + 7, s, { c: 'm semh ' + c, solto: true });
export const desenho = (H) => {
  const y0 = pauta(H - 35), R = Math.min(y0 - 44, 246), g = 106, P = [320 + R * Math.cos(rad(g)), y0 - R * Math.sin(rad(g))], A = [320 - R, y0], B = [320 + R, y0], ax = (180 - (180 - g)) / 2, x = g > 90 ? 90 - (180 - g) / 2 : 0, y = 90 - x;
  return area([A, B, P], 'f-q') + fatia(...A, 52, 0, x, 'f-b2') + fatia(...B, 60, 180 - y, 180, 'f-b1') + fatia(...P, 48, 180 + x, 360 - (180 - g), 'f-b2') + fatia(...P, 48, 360 - (180 - g), 360 - y, 'f-b1')
    + arco(320, y0, R, 0, 180, 'f-c') + seg(...A, ...B) + seg(...A, ...P) + seg(...B, ...P) + seg(320, y0, ...P, 'f-arco') + ponto(320, y0, 'f-A', 6) + ponto(...P, 'f-A', 6)
    + em(...A, 72, x / 2, 'x', 'cos') + em(...B, 82, 180 - y / 2, 'y', 'sen') + em(...P, 68, (180 + x + 180 + g) / 2, 'x', 'cos') + em(...P, 68, (180 + g + 360 - y) / 2, 'y', 'sen')
    + texto(A[0], y0 + 28, 'A', { c: 'm' }) + texto(B[0], y0 + 28, 'B', { c: 'm' }) + texto(320, y0 + 28, 'O', { c: 'm' }) + texto(P[0] - 4, P[1] - 14, 'P (90°)', { c: 'm', solto: true })
    + texto(320 + (P[0] - 320) * 0.36 + 12, y0 + (P[1] - y0) * 0.36, 'raio', { c: 'p semh', a: 'start' });
};
