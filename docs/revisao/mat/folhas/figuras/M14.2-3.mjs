import { texto, ret, seg, ponto } from './ferramentas.mjs';
export const desc = 'Histograma do tempo até a escola: 4 alunos de 0 a 10 minutos, 8 de 10 a 20, 6 de 20 a 30 e 2 de 30 a 40. Embaixo, as acumuladas 4, 12, 18 e 20.';
export const alturas = [360, 330, 300];
export const desenho = (H) => {
  const w = 104, x0 = 134, b = H - 95 - (H === 360 ? 0 : 0), y0 = 25 + 30 * Math.round((b - 25) / 30), u = (y0 - 34) / 8, f = [4, 8, 6, 2], ac = [4, 12, 18, 20];
  return f.map((v, i) => ret(x0 + i * w, y0 - v * u, w, v * u, i === 2 ? 'f-b1' : 'f-tri', 0).replace('<rect ', '<rect style="stroke:var(--lv-p);stroke-width:2" ') + texto(x0 + (i + .5) * w, y0 - v * u - 9, v, { c: 'm' + (i === 2 ? ' p' : ''), solto: true })).join('')
    + seg(x0 - 24, y0, x0 + 4 * w + 24, y0, 'f-ax') + [0, 10, 20, 30, 40].map((v, i) => texto(x0 + i * w, y0 + 28, v, { c: 'l' })).join('') + texto(x0 + 4 * w + 18, y0 + 28, 'min', { c: 'l', a: 'start' })
    + texto(x0 - 14, y0 + 88, 'acumulada', { c: 'cos', a: 'end' }) + ac.map((v, i) => texto(x0 + (i + .5) * w, y0 + 88, v, { c: 'm cos' })).join('') + [0, 1, 2].map((i) => texto(x0 + (i + 1) * w, y0 + 88, '+' + f[i + 1], { c: 'l' })).join('');
};
