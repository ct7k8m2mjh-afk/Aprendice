/** Tronco de pirâmide e tronco de cone (raios 10 e 20, altura 30), com a ponta que saiu em linha tracejada. */
import { texto, seg, area, areaLivre, ponto } from './ferramentas.mjs';
import { cav, poliedro, lig, roda, rodaCheia, encosta, EL } from './M11.1.mjs';
export const desc = 'Uma pirâmide e um cone cortados em paralelo à base. A ponta que saiu está tracejada. Embaixo fica o tronco, com altura h, base maior e base menor.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const yb = H - 35, h = (H - 88) / 2, R = h * .74; let o = '';
  // pirâmide de base quadrada, cortada na metade da altura
  { const b = h * 1.12, P = cav(48, yb, b), z = h / b, V = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [.25, .25, z], [.75, .25, z], [.75, .75, z], [.25, .75, z]], q = poliedro(P, V, [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], { cor: 'f-q' }), p = q.p, A = P(.5, .5, 2 * z), O = P(.5, .5, 0), O2 = P(.5, .5, z);
    o += [4, 5, 6, 7].map((i) => lig(p[i], A, 'f-pj')).join('') + q.fundo + area(p.slice(0, 4), 'f-tc') + q.tras + lig(O, O2, 'f-arco') + area(p.slice(4), 'f-tc') + q.frente + ponto(...O, 'f-P', 4);
    o += texto(O[0] + 10, (O[1] + O2[1]) / 2 + 16, 'h', { c: 'm p semh', a: 'start', solto: true }) + texto(O[0] - 24, O[1] + 12, 'S', { c: 'm cos semh', solto: true }) + texto(O2[0], O2[1] + 7, 's', { c: 'm cos semh', solto: true }) + texto(P(.5, 0, 0)[0], yb + 28, 'tronco de pirâmide'); }
  // cone de mesma altura
  { const X = 588 - R, ry = R * EL, y = yb - ry, r = R / 2, y2 = y - h, [tx0, ty] = encosta(R, 2 * h), t2 = tx0 / 2, u2 = ty / 2, a = (x, w) => `${x.toFixed(1)} ${w.toFixed(1)}`;
    o += seg(X - t2, y2 - u2, X, y - 2 * h, 'f-pj') + seg(X + t2, y2 - u2, X, y - 2 * h, 'f-pj');
    o += areaLivre(`M${a(X - t2, y2 - u2)}L${a(X - tx0, y - ty)}A${R} ${ry} 0 1 0 ${a(X + tx0, y - ty)}L${a(X + t2, y2 - u2)}Z`, 'f-tri') + rodaCheia(X, y, R, 'f-tc') + roda(X, y, R) + seg(X, y, X, y2, 'f-arco') + rodaCheia(X, y2, r, 'f-tc') + roda(X, y2, r, { inteiro: true }) + seg(X - tx0, y - ty, X - t2, y2 - u2) + seg(X + tx0, y - ty, X + t2, y2 - u2);
    o += seg(X, y, X + R, y, 'f-cos') + seg(X, y2, X + r, y2, 'f-cos') + ponto(X, y, 'f-P', 4) + ponto(X, y2, 'f-P', 4) + texto(X - 10, (y + y2) / 2 + 16, 'h', { c: 'm p semh', a: 'end', solto: true }) + texto(X + R + 12, y + 7, 'R', { c: 'm cos', a: 'start', solto: true }) + texto(X + r + 12, y2 + 4, 'r', { c: 'm cos', a: 'start', solto: true }) + texto(X, yb + 28, 'tronco de cone'); }
  return o;
};
