import { texto, circulo, seg } from './ferramentas.mjs';
export const desc = 'Triângulo de Pascal da linha 0 à linha 5. O 4 e o 6 da linha 4 somam o 10 da linha 5, logo abaixo deles. A linha 5 é 1, 5, 10, 10, 5, 1.';
export const alturas = [360, 300, 240];
export const desenho = (H) => {
  const e = H >= 360 ? 50 : H >= 300 ? 39 : 36, dx = 74, cx = 330, y0 = H >= 300 ? 52 : 45, C = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]];
  const X = (n, k) => cx + (k - n / 2) * dx, Y = (n) => y0 + n * e;
  let o = `<path style="fill:none;stroke:var(--lv-p);stroke-width:3" d="M${X(4, 1)} ${Y(4)}L${X(5, 2)} ${Y(5)}L${X(4, 2)} ${Y(4)}"/>`;
  C.forEach((l, n) => { o += texto(58, Y(n) + 7, 'linha ' + n, { c: 'l', a: 'start', solto: true }); l.forEach((v, k) => {
    const s = (n === 4 && (k === 1 || k === 2)) ? 1 : (n === 5 && k === 2) ? 2 : 0;
    if (s) o += circulo(X(n, k), Y(n), 18, s === 2 ? 'f-b1' : 'f-tri') ;
    o += `<text class="f-t t-m${s ? ' t-semh' : ''}"${s === 2 ? ' style="fill:var(--folha)"' : ''} x="${X(n, k)}" y="${Y(n) + 7}" text-anchor="middle">${v}</text>`;
  }); });
  return o + (H >= 300 ? texto(320, H - 7, '4 + 6 = 10: cada número soma os dois de cima', { c: 'p' }) : '');
};
