import { texto, seg, areaLivre } from './ferramentas.mjs';
export const desc = 'Duas retas paralelas, r e s, cortadas por uma reta t. Os oito ângulos têm só dois tamanhos: 1, 3, 5 e 7 são iguais (azuis); 2, 4, 6 e 8 são iguais (terracota). Um azul e um terracota somam 180 graus.';
export const alturas = [360, 330, 300, 270, 240];
const G = 70, rad = (g) => g * Math.PI / 180, n = (x) => Math.round(x * 10) / 10;
/** setor de a até b graus, com o contorno do arco na cor */
const setor = (cx, cy, r, a, b, azul) => {
  const p = (g) => `${n(cx + r * Math.cos(rad(g)))} ${n(cy - r * Math.sin(rad(g)))}`;
  const arc = `A${r} ${r} 0 0 0 ${p(b)}`;
  return areaLivre(`M${cx} ${cy}L${p(a)}${arc}Z`, azul ? 'f-tri' : 'f-tc') + `<path class="${azul ? 'f-arco' : 'f-cos'}" style="fill:none;stroke-width:3" d="M${p(a)}${arc}"/>`;
};
export const desenho = (H) => {
  const grande = H >= 300, yr = H >= 330 ? 115 : 85, ys = H >= 360 ? 265 : yr + (H >= 270 ? (H >= 300 ? 150 : 120) : 90), yf = H - 15;
  const R = grande ? 50 : 40, cot = 1 / Math.tan(rad(G)), ym = (yr + ys) / 2, X = (y) => 196 + (ym - y) * cot;
  let o = '';
  [[yr, 1], [ys, 5]].forEach(([y, k]) => {
    const x = X(y), lim = [0, G, 180, 180 + G, 360];
    for (let i = 0; i < 4; i++) {
      const m = rad((lim[i] + lim[i + 1]) / 2), azul = i % 2 === 0, d = R * (azul ? .66 : .56);
      o += setor(n(x), y, R, lim[i], lim[i + 1], azul) + texto(x + d * Math.cos(m), y - d * Math.sin(m) + 7, k + i, { c: (azul ? 'p' : 'cos') + ' m semh', solto: true });
    }
  });
  const topo = Math.max(8, yr - 100);
  o += seg(44, yr, 596, yr) + seg(44, ys, 596, ys) + seg(X(topo), topo, X(Math.min(yf, ys + 95)), Math.min(yf, ys + 95));
  o += texto(588, yr - 10, 'r', { c: 'm', solto: true }) + texto(588, ys - 10, 's', { c: 'm', solto: true }) + texto(X(topo) + 16, topo + 14, 't', { c: 'm', solto: true });
  const b = (yr + ys) / 2 - 30;
  o += texto(310, b + 7, '1, 3, 5 e 7: iguais', { c: 'm p', a: 'start', solto: true }) + texto(310, b + 37, '2, 4, 6 e 8: iguais', { c: 'm cos', a: 'start', solto: true }) + texto(310, b + 67, 'azul + terracota = 180°', { c: 'm', a: 'start', solto: true });
  return o;
};
