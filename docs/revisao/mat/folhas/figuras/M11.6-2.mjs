/** Aquário de 50 cm por 40 cm antes e depois de uma pedra de 10 000 cm³: a água sobe 5 cm, uma camada do tamanho da pedra. */
import { texto, seg, area } from './ferramentas.mjs';
import { cav, caixa, lin, meio } from './M11.1.mjs';
export const desc = 'Um aquário antes e depois de uma pedra afundar. A água sobe uma altura h em toda a base. A camada de água que subiu, pintada da cor da pedra, tem o mesmo volume da pedra.';
export const alturas = [300, 270, 240];
export const desenho = (H) => {
  const s = H >= 300 ? 3.75 : 3.6, yb = H - 65, W = 50, D = 40, T = 34; let o = '';
  const tanque = (P, n, extra = '') => { const q = caixa(P, W, D, T, { cor: '' }), a = caixa(P, W, D, n, { cor: 'f-tri' }); return a.fundo + extra + q.tras + q.frente + lin([P(0, 0, n), P(W, 0, n), P(W, D, n)], 'f-arco') + lin([P(0, 0, n), P(0, D, n), P(W, D, n)], 'f-pj'); };
  const A = cav(48, yb, s), B = cav(600 - s * (W + .383 * D), yb, s);
  o += tanque(A, 20) + texto(A(25, 0, 0)[0], yb + 28, 'antes');
  // depois: a camada que subiu (de 20 a 25 cm) e a pedra, da mesma cor
  const camada = area([B(0, 0, 20), B(W, 0, 20), B(W, D, 20), B(W, D, 25), B(0, D, 25), B(0, 0, 25)], 'f-tc');
  const p0 = B(27, 12, 0), k = s * 1.0, pedra = [[-13, 1], [-15, 9], [-9, 16], [1, 17.5], [10, 14], [14, 6], [11, 0], [-4, -2]].map(([x, y]) => [p0[0] + x * k, p0[1] - y * k]);
  o += tanque(B, 25, camada + area(pedra, 'f-tc') + lin(pedra, 'f-r', true)) + seg(...B(0, 0, 20), ...B(W, 0, 20), 'f-pj') + seg(...B(W, 0, 20), ...B(W, D, 20), 'f-pj');
  o += texto(p0[0], p0[1] - 7 * k + 4, 'pedra', { c: 'cos semh', solto: true }) + texto(B(25, 0, 0)[0], yb + 28, 'depois');
  const m = meio(B(0, 0, 20), B(0, 0, 25)); o += texto(m[0] - 12, m[1] + 6, 'h', { c: 'm cos', a: 'end', solto: true });
  o += texto(324, H - 7, 'a camada que subiu tem o volume da pedra', { c: 'cos' });
  return o;
};
