import { texto, seg, area, areaLivre, pauta } from './ferramentas.mjs';
export const desc = 'À esquerda, o triângulo ABC e a reta DE, paralela ao lado BC: AD mede 4, DB mede 2 e BC mede 9. O ângulo A é dos dois triângulos, e os ângulos em D e B são iguais. À direita, duas retas se cruzam em P entre as paralelas RS e TU: os ângulos em P são iguais, e os de R e U também.';
export const alturas = [330, 300, 270, 240];
const rad = Math.PI / 180;
const fatia = (x, y, r, a, b, c) => { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i <= 16; i++) { const g = (a + (b - a) * i / 16) * rad; d += `L${(x + r * Math.cos(g)).toFixed(1)} ${(y - r * Math.sin(g)).toFixed(1)}`; } return areaLivre(d + 'Z', c); };
/** direção de p para q, em graus de 0 a 360 */
const dir = (p, q) => (Math.atan2(p[1] - q[1], q[0] - p[0]) / rad + 360) % 360;
const em = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** ABC: AB = 6, BC = 9 e AC = 7,5; D e E a dois terços de A, como no exemplo. No X, TU é o dobro de RS */
export const desenho = (H) => {
  const y0 = pauta(H - 65), xc = (36 + 81 - 56.25) / 18, h = Math.sqrt(36 - xc * xc), u = Math.min(26, (y0 - 34) / h);
  const xb = 60, A = [xb + xc * u, y0 - h * u], B = [xb, y0], C = [xb + 9 * u, y0], D = em(A, B, 2 / 3), E = em(A, C, 2 / 3);
  const alt = Math.min(190, y0 - 34), y1 = y0 - alt, R = [420, y1], S = [522, y1], T = [388, y0], U = [592, y0], P = em(R, U, 1 / 3);
  const n = (p, dx, dy, s, c = 'm', a = 'middle') => texto(p[0] + dx, p[1] + dy, s, { c, a, solto: true });
  return area([A, B, C]) + fatia(...A, 30, dir(A, B), dir(A, C), 'f-b2') + fatia(...D, 24, 0, dir(D, A), 'f-b1') + fatia(...B, 24, 0, dir(B, A), 'f-b1')
    + seg(...B, ...C) + seg(...A, ...B) + seg(...A, ...C) + seg(...D, ...E)
    + n(A, 0, -12, 'A') + n(D, -12, 0, 'D', 'm', 'end') + n(E, 12, 0, 'E', 'm', 'start') + n(B, -2, 28, 'B') + n(C, 0, 28, 'C')
    + n(em(A, B, 1 / 3), -14, 4, '4', 'm', 'end') + n(em(D, B, 0.5), -14, 8, '2', 'm', 'end') + n(em(B, C, 0.5), 0, 28, '9')
    + texto((B[0] + C[0]) / 2, y0 + 58, 'DE e BC: paralelas')
    + area([P, R, S]) + area([P, T, U]) + fatia(...P, 26, dir(P, S), dir(P, R), 'f-b2') + fatia(...P, 26, dir(P, T), dir(P, U), 'f-b2') + fatia(...R, 30, dir(R, U), 360, 'f-b1') + fatia(...U, 38, dir(U, R), 180, 'f-b1')
    + seg(...R, ...S) + seg(...T, ...U) + seg(...R, ...U) + seg(...S, ...T)
    + n(R, -4, -12, 'R') + n(S, 4, -12, 'S') + n(T, 0, 28, 'T') + n(U, 0, 28, 'U') + n(P, -30, 7, 'P', 'm', 'end')
    + texto((T[0] + U[0]) / 2, y0 + 58, 'RS e TU: paralelas');
};
