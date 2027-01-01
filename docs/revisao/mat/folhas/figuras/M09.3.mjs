import { texto, seg, area, areaLivre, pauta } from './ferramentas.mjs';
export const desc = 'Dois triângulos de mesma forma. O menor tem lados a, b e c, e o maior, A, B e C, com o dobro do tamanho. Os ângulos iguais estão pintados da mesma cor.';
export const alturas = [300, 270, 240];
/** lados 4, 5 e 6 no menor; o dobro no maior */
export const desenho = (H) => {
  const y0 = pauta(H - 35), hh = Math.sqrt(16 - 2.25 ** 2), u = Math.min(29, (y0 - 22) / (2 * hh)), rad = 180 / Math.PI, gA = Math.atan2(hh, 2.25) * rad, gB = Math.atan2(hh, 3.75) * rad;
  const fatia = (x, y, r, a, b, c) => { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i <= 16; i++) { const g = (a + (b - a) * i / 16) / rad; d += `L${(x + r * Math.cos(g)).toFixed(1)} ${(y - r * Math.sin(g)).toFixed(1)}`; } return areaLivre(d + 'Z', c); };
  const um = (x, k, r, [a, b, c]) => {
    const s = u * k, A = [x, y0], B = [x + 6 * s, y0], C = [x + 2.25 * s, y0 - hh * s];
    return area([A, B, C]) + fatia(...A, r, 0, gA, 'f-b2') + fatia(...B, r * 1.2, 180 - gB, 180, 'f-b1') + seg(...A, ...B) + seg(...B, ...C) + seg(...A, ...C)
      + texto((A[0] + C[0]) / 2 - 12, (A[1] + C[1]) / 2, a, { c: 'm', a: 'end', solto: true }) + texto((B[0] + C[0]) / 2 + 12, (B[1] + C[1]) / 2, b, { c: 'm', a: 'start', solto: true }) + texto((A[0] + B[0]) / 2, y0 + 28, c, { c: 'm' });
  };
  const g = 552 - 18 * u;
  return um(44 + g * 0.2, 1, 24, ['a', 'b', 'c']) + um(44 + g + 6 * u - g * 0.1, 2, 34, ['A', 'B', 'C']);
};
