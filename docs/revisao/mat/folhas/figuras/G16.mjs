import { texto, seg, area, areaLivre } from './ferramentas.mjs';
export const desc = 'O mesmo triângulo quatro vezes, com as três medidas de cada caso marcadas. LLL: os três lados. LAL: dois lados e o ângulo entre eles. ALA: dois ângulos e o lado entre eles. LAAo: um lado, um ângulo encostado nele e o ângulo oposto a ele.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const passo = Math.floor(H / 60) * 30, h = Math.min(passo - 46, 104), u = h / (5 * Math.sin(Math.PI / 3)), rad = (g) => g * Math.PI / 180;
  // lados 5 e 8 com 60 graus entre eles: o terceiro mede 7, como no exemplo
  const angB = Math.atan2(5 * Math.sin(Math.PI / 3), 5.5) * 180 / Math.PI, angC = 120 - angB;
  const fatia = (x, y, r, a, b) => { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i <= 16; i++) { const g = rad(a + (b - a) * i / 16); d += `L${(x + r * Math.cos(g)).toFixed(1)} ${(y - r * Math.sin(g)).toFixed(1)}`; } return areaLivre(d + 'Z', 'f-b1'); };
  const um = (x, y0, nome, L, A) => {
    const V = [[x, y0], [x + 8 * u, y0], [x + 2.5 * u, y0 - h]], lado = [[0, 1], [1, 2], [2, 0]], ang = [[0, 60], [180 - angB, 180], [240, 240 + angC]];
    return area(V) + A.map((i) => fatia(...V[i], i === 1 ? 44 : 32, ...ang[i])).join('') + lado.map(([a, b], i) => (L.includes(i) ? '' : seg(...V[a], ...V[b]))).join('') + lado.map(([a, b], i) => (L.includes(i) ? seg(...V[a], ...V[b], 'f-cos') : '')).join('') + texto(x + 8 * u + 14, y0 - 32, nome, { c: 'm', a: 'start' });
  };
  const y1 = 25 + 30 * Math.ceil((h + 6 - 25) / 30), y2 = y1 + passo, xa = 44, xb = 330;
  return um(xa, y1, 'LLL', [0, 1, 2], []) + um(xb, y1, 'LAL', [0, 2], [0]) + um(xa, y2, 'ALA', [0], [0, 1]) + um(xb, y2, 'LAAo', [0], [0, 2]);
};
