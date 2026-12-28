import { texto, seg, ret, PA } from './ferramentas.mjs';
export const desc = 'Conta armada na chave. 2x³ + 3x² − x + 5 dividido por x² + x − 1. Primeiro sai 2x; subtraindo, sobra x² + x + 5. Depois sai 1; subtraindo, sobra 6, que é o resto. O quociente é 2x + 1.';
export const alturas = [330, 300, 270, 240];
/** conta à mão; ^2 vira expoente */
const m = (x, y, s, { c = 'var(--cad-tinta)', a = 'end', t = 29, st = '' } = {}) => { const p = s.split(/\^(\d)/); return `<text class="f-t" style="font:600 ${t}px var(--lv-mao);fill:${c}${st}" x="${x}" y="${y}" text-anchor="${a}">${p.map((q, i) => (i % 2 ? `<tspan dy="-9" style="font-size:18px">${q}</tspan>` : i && q ? `<tspan dy="9">${q}</tspan>` : q)).join('')}</text>`; };
export const desenho = (H) => {
  const p = H >= 330 ? 60 : H >= 300 ? 54 : H >= 270 ? 49 : 43, y = [0, 1, 2, 3, 4].map((i) => 33 + p * i), X = [118, 208, 282, 336], cinza = 'var(--lapis)', az = 'var(--lv-p)';
  let o = '';
  [['2x^3', '+ 3x^2', '− x', '+ 5'], ['− 2x^3', '− 2x^2', '+ 2x', ''], ['', 'x^2', '+ x', '+ 5'], ['', '− x^2', '− x', '+ 1'], ['', '', '', '6']].forEach((l, i) => l.forEach((s, j) => {
    if (i === 4 && s) o += ret(X[j] - 30, y[i] - 28, 44, 40, 'f-tc', 8);
    if (s) o += m(X[j] + (i === 4 ? 2 : 0), y[i], s, { c: i === 1 || i === 3 ? cinza : i === 4 ? 'var(--tinta)' : undefined, st: i === 4 ? ';stroke:none' : '' });
  }));
  o += seg(48, y[1] + 14, 344, y[1] + 14, 'f-ax') + seg(150, y[3] + 14, 344, y[3] + 14, 'f-ax');
  o += seg(362, 4, 362, y[1] + 12, 'f-r') + seg(362, 48, 582, 48, 'f-r') + m(376, y[0], 'x^2 + x − 1', { a: 'start' }) + m(376, 33 + Math.max(50, p) + 0, '2x', { a: 'start', c: az }) + m(414, 33 + Math.max(50, p), '+ 1', { a: 'start', c: az });
  o += texto(566, y[0] - 3, 'divisor', { c: 'l', a: 'end', solto: true }) + texto(566, 33 + Math.max(50, p) - 2, 'quociente', { c: 'p', a: 'end', solto: true });
  o += texto(362, y[2] - 4, 'sobra: repita', { c: 'l', a: 'start', solto: true }) + texto(362, y[4] - 3, 'resto', { c: 'm cos', a: 'start', solto: true });
  return o;
};
