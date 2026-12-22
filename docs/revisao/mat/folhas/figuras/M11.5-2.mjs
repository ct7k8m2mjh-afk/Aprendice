/** Cubo de aresta 1 e cubo de aresta 2: cada face tem 4 quadrados e cabem 8 cubinhos. */
import { texto, area } from './ferramentas.mjs';
import { cav, caixa, lig } from './M11.1.mjs';
export const desc = 'Um cubinho de aresta 1 e um cubo de aresta 2. Cada face do cubo maior tem 4 quadradinhos, e nele cabem 8 cubinhos.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const s = Math.min((H - 96) / 2.643, 112), yb = H - 65, P = cav(70, yb, s), Q = cav(596 - 2 * s * 1.383, yb, s); let o = '';
  const c = caixa(P, 1, 1, 1, { cor: 'f-tc' }), g = caixa(Q, 2, 2, 2, { cor: 'f-tri' });
  o += c.fundo + c.tras + c.frente + g.fundo;
  // um cubinho pintado no canto da frente
  const q = (...v) => v.map((x) => Q(...x)); o += area(q([0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]), 'f-tc');
  const L = (a, b) => lig(Q(...a), Q(...b), 'f-ax'); o += L([1, 0, 0], [1, 0, 2]) + L([0, 0, 1], [2, 0, 1]) + L([1, 0, 2], [1, 2, 2]) + L([0, 1, 2], [2, 1, 2]) + L([2, 1, 0], [2, 1, 2]) + L([2, 0, 1], [2, 2, 1]) + g.frente;
  o += texto(P(.5, 0, 0)[0], yb + 28, 'aresta 1') + texto(P(.5, 0, 0)[0], yb + 58, '1 cubinho', { c: 'm cos' }) + texto(Q(1, 0, 0)[0], yb + 28, 'aresta 2') + texto(Q(1, 0, 0)[0], yb + 58, '8 cubinhos', { c: 'm p' });
  return o;
};
