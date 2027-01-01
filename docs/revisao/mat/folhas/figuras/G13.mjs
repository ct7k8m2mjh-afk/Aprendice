import { texto, seg, areaLivre, arco, ponto, fracao } from './ferramentas.mjs';
export const desc = 'Duas retas que se cruzam, uma de inclinação 3 e outra de inclinação um meio. O menor ângulo entre elas é alfa, de 45 graus; o maior é o que falta para 180 graus.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const k = (H - 40) / 300, O = [272, H - 20 - 92 * k], a1 = Math.atan(3), a2 = Math.atan(0.5), gr = 180 / Math.PI, pt = (a, t) => [O[0] + t * Math.cos(a), O[1] - t * Math.sin(a)];
  const R = 84, S = 52, f = (n) => n.toFixed(1), leque = (r, a, b, c) => areaLivre(`M${O[0]} ${f(O[1])}L${pt(a, r).map(f).join(' ')}A${r} ${r} 0 0 0 ${pt(b, r).map(f).join(' ')}Z`, c);
  const r1 = pt(a1, 215 * k), r2 = pt(a2, 244);
  return leque(S, a1, a2 + Math.PI, 'f-tc') + leque(R, a2, a1, 'f-tri')
    + seg(...pt(a1, -90 * k), ...r1) + seg(...pt(a2, -200 * Math.min(1, k)), ...r2)
    + arco(...O, R, a2 * gr, a1 * gr) + arco(...O, S, a1 * gr, a2 * gr + 180, 'f-r') + ponto(...O, 'f-A', 6)
    + texto(...pt((a1 + a2) / 2, R + 30), 'α = 45°', { c: 'm p', a: 'start', solto: true })
    + texto(pt((a1 + a2 + Math.PI) / 2, S + 14)[0], pt((a1 + a2 + Math.PI) / 2, S + 14)[1], '180° − α', { c: 'm cos', a: 'end', solto: true })
    + texto(r1[0] + 14, r1[1] + 14, 'r: m = 3', { c: 'm', a: 'start', solto: true })
    + texto(r2[0] + 12, r2[1] + 8, 's: m =', { c: 'm', a: 'start', solto: true }) + fracao(r2[0] + 92, r2[1] + 1, 1, 2);
};
