import { texto, elipse, ponto, seg } from './ferramentas.mjs';
export const desc = 'O conjunto dos paulistas (P) dentro do conjunto dos brasileiros (Q). Ana está em P e, por isso, em Q. Rui está em Q, mas não em P. Eva está fora de Q e, por isso, fora de P.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const cy = H / 2, ry = Math.min(130, H / 2 - 14), rx = 172, cx = 220, n = (x, y, v, c = '') => texto(x, y, v, { c: 'm semh ' + c, solto: true });
  const pr = ry * .5, px = cx - 52, py = cy + ry * .2;
  let s = elipse(cx, cy, rx, ry) + elipse(px, py, 88, pr, 'f-tri') + elipse(px, py, 88, pr);
  s += n(cx + 6, cy - ry * .58, 'Q: brasileiros') + n(px, py - pr * .34, 'P: paulistas', 'sen');
  const pontos = [[px + 4, py + pr * .34, 'Ana', 'p'], [cx + 98, cy + ry * .18, 'Rui', 'cos'], [cx + 154, cy + ry * .9, 'Eva', '']];
  pontos.forEach(([x, y, v, c]) => { s += ponto(x, y, c === '' ? 'f-A' : 'f-P', 7).replace('<circle ', c === 'cos' ? '<circle style="fill:var(--lv-cos)" ' : '<circle ') + texto(x + 13, y + 6, v, { c: 'semh ' + (c === 'p' ? 'sen' : c), a: 'start', solto: true }); });
  const x = 418, y0 = cy - 76;
  [['Ana está em P:', 'está em Q também.', 'sen'], ['Rui está em Q,', 'mas não em P.', 'cos'], ['Eva está fora de Q:', 'também fora de P.', '']].forEach(([a, b, c], i) => { s += texto(x, y0 + i * 62, a, { c: 'semh ' + c, a: 'start', solto: true }) + texto(x, y0 + i * 62 + 23, b, { c: 'semh ' + c, a: 'start', solto: true }); });
  return s;
};
