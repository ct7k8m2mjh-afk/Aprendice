import { texto, seg, area, areaLivre, reto, pauta } from './ferramentas.mjs';
export const desc = 'Em cima, o triângulo retângulo grande, de catetos 6 e 8 e hipotenusa 10, com a altura h. Embaixo, os dois triângulos menores separados: o médio, de hipotenusa 8, e o pequeno, de hipotenusa 6. Os três têm os mesmos ângulos x, y e 90 graus.';
export const alturas = [420, 390, 360, 330, 300];
export const desenho = (H) => {
  const u = Math.min(36, (H - 88) / 9.6), rad = 180 / Math.PI, gx = Math.atan2(4.8, 3.6) * rad, gy = 90 - gx;
  const fatia = (x, y, r, a, b, c) => { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i <= 16; i++) { const g = (a + (b - a) * i / 16) / rad; d += `L${(x + r * Math.cos(g)).toFixed(1)} ${(y - r * Math.sin(g)).toFixed(1)}`; } return areaLivre(d + 'Z', c); };
  // hipotenusa deitada: x à esquerda, y à direita, 90° em cima; k = hipotenusa em unidades
  const um = (x, y0, k, r) => {
    const s = k / 10 * u, A = [x, y0], B = [x + 10 * s, y0], C = [x + 3.6 * s, y0 - 4.8 * s];
    return { A, B, C, H: [C[0], y0], o: area([A, B, C]) + fatia(...A, r, 0, gx, 'f-b2') + fatia(...B, r * 1.25, 180 - gy, 180, 'f-b1') + reto(...C, 180 + gx, 270 + gx, k < 7 ? 13 : 16) + seg(...A, ...B) + seg(...B, ...C) + seg(...A, ...C), s };
  };
  const m = (p, q, dx, dy, s, c = 'm', a = 'middle') => texto((p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, s, { c, a, solto: true });
  const y1 = pauta(14 + 4.8 * u), x1 = 320 - 5 * u, G = um(x1, y1, 10, 30), y2 = pauta(H - 35), M = um(44, y2, 8, 28), P = um(596 - 6 * u, y2, 6, 24);
  const ang = (T, r) => texto(T.A[0] + r, T.A[1] - r * 0.42 + 5, 'x', { c: 'm cos semh', solto: true }) + texto(T.B[0] - r * 1.45, T.B[1] - r * 0.4 + 5, 'y', { c: 'm sen semh', solto: true });
  const nome = (T, f, s) => texto(T.A[0] + (T.B[0] - T.A[0]) * f, T.A[1] - 14, s, { c: 'l semh', solto: true });
  return G.o + seg(...G.C, ...G.H, 'f-arco') + reto(...G.H, 0, 90, 14) + nome(G, 0.58, 'grande') + ang(G, 42) + m(G.C, G.H, 12, 14, 'h', 'm p semh', 'start') + m(G.A, G.C, -12, 0, '6', 'm', 'end') + m(G.B, G.C, 12, -2, '8', 'm', 'start') + texto(320, y1 + 28, '10', { c: 'm' })
    + M.o + m(M.A, M.C, -10, 0, 'h', 'm p', 'end') + ang(M, 40) + texto(44 + 4 * u, y2 + 28, '8', { c: 'm' }) + P.o + m(P.B, P.C, 10, 0, 'h', 'm p', 'start') + ang(P, 34) + texto(596 - 3 * u, y2 + 28, '6', { c: 'm' }) + nome(M, 0.46, 'médio') + nome(P, 0.46, 'pequeno');
};
