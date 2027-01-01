import { texto, seg, area, areaLivre, ponto, reto, arco } from './ferramentas.mjs';
export const desc = 'À esquerda, duas retas paralelas r e s, com a distância d medida em ângulo de 90 graus a partir de um ponto. À direita, duas retas que se cruzam, com o menor ângulo alfa entre elas.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const cy = H / 2 - 12, g = Math.atan(0.75) * 180 / Math.PI, u = [0.8, 0.6], v = [-0.6, 0.8], k = Math.min(1, (H - 60) / 250);
  // paralelas: descem com inclinação −3/4
  const L = 125 * k, D = 88 * k, C1 = [178 + 0.6 * D / 2, cy - 0.8 * D / 2], C2 = [178 - 0.6 * D / 2, cy + 0.8 * D / 2];
  const ret = (c) => seg(c[0] - 0.8 * L, c[1] - 0.6 * L, c[0] + 0.8 * L, c[1] + 0.6 * L);
  // concorrentes: inclinações 3 e 1/2, a 45 graus uma da outra
  const O = [448, cy + 62 * k], M = 152 * k, a1 = Math.atan(3), a2 = Math.atan(0.5), pt = (a, t) => [O[0] + t * Math.cos(a), O[1] - t * Math.sin(a)];
  return ret(C1) + ret(C2) + seg(...C1, ...C2, 'f-sen') + reto(...C2, 53.13, 143.13, 15) + ponto(...C1, 'f-A')
    + texto(C1[0] + 12, C1[1] - 12, 'ponto de r', { a: 'start', solto: true }) + texto((C1[0] + C2[0]) / 2 + 14, (C1[1] + C2[1]) / 2 + 16, 'd', { c: 'm sen', a: 'start', solto: true })
    + texto(C1[0] - 0.8 * L - 2, C1[1] - 0.6 * L + 2, 'r', { c: 'm', a: 'end', solto: true }) + texto(C2[0] - 0.8 * L - 2, C2[1] - 0.6 * L + 2, 's', { c: 'm', a: 'end', solto: true })
    + areaLivre(`M${O[0]} ${O[1]}L${pt(a2, 62)[0].toFixed(1)} ${pt(a2, 62)[1].toFixed(1)}A62 62 0 0 0 ${pt(a1, 62)[0].toFixed(1)} ${pt(a1, 62)[1].toFixed(1)}Z`, 'f-tc')
    + seg(...pt(a1, -70 * k), ...pt(a1, M)) + seg(...pt(a2, -90 * k), ...pt(a2, M)) + arco(...O, 62, a2 * 180 / Math.PI, a1 * 180 / Math.PI, 'f-cos').replace('style="', 'style="stroke-width:3;')
    + texto(...pt((a1 + a2) / 2, 86), 'α', { c: 'm cos', solto: true }) + texto(pt(a1, M)[0] + 14, pt(a1, M)[1] + 12, 'r', { c: 'm', a: 'start', solto: true }) + texto(pt(a2, M)[0] + 12, pt(a2, M)[1] + 6, 's', { c: 'm', a: 'start', solto: true });
};
