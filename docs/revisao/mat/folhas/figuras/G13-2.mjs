import { texto, seg, ponto, reto } from './ferramentas.mjs';
export const desc = 'As retas r e s se cruzam. As duas bissetrizes, em azul, cortam os ângulos ao meio e formam 90 graus entre si. Um ponto P da bissetriz está à mesma distância das duas retas.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const cy = H / 2, R = H / 2 - 14, O = [320, cy], g = (x) => x * Math.PI / 180, pt = (a, t) => [O[0] + t * Math.cos(g(a)), O[1] - t * Math.sin(g(a))];
  const A = 26.565, B = 63.435, tr = (a, t1, t2, c) => seg(...pt(a, -t1), ...pt(a, t2), c);
  const p = R * 1.02, P = pt(45, p), k = p * Math.cos(g(45 - A)), F1 = pt(B, k), F2 = pt(A, k), W = Math.min(1.32 * R, 250);
  return tr(45, W * 0.95, W, 'f-arco') + tr(135, R * 1.15, R * 1.15, 'f-arco') + tr(B, R * 1.08, R * 1.1) + tr(A, W * 1.05, W * 1.1)
    + reto(...O, 135, 225, 17) + seg(...P, ...F1, 'f-cos') + seg(...P, ...F2, 'f-cos') + reto(...F1, B - 90, B + 180, 13) + reto(...F2, A + 90, A + 180, 13) + ponto(...P) + ponto(...O, 'f-A', 6)
    + texto(P[0] + 14, P[1] + 13, 'P', { c: 'm p', a: 'start', solto: true })
    + texto(pt(B, R * 1.1)[0] - 14, pt(B, R * 1.1)[1] + 12, 'r', { c: 'm', a: 'end', solto: true }) + texto(pt(A, W * 1.1)[0] + 12, pt(A, W * 1.1)[1] + 8, 's', { c: 'm', a: 'start', solto: true })
    + texto(pt(135, R * 1.15)[0] - 12, pt(135, R * 1.15)[1] + 14, 'bissetriz', { c: 'p', a: 'end', solto: true }) + texto(pt(225, W * 0.95)[0] - 12, pt(225, W * 0.95)[1] + 2, 'bissetriz', { c: 'p', a: 'end', solto: true });
};
