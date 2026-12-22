import { texto, ret, circulo } from './ferramentas.mjs';
export const desc = 'Triângulo de Pascal da linha 0 à linha 6. Na linha 5, o 1 e o 5 somam o 6 logo abaixo do 5. Na coluna 2, 1 + 3 + 6 + 10 dá o 20 da linha 6, coluna 3.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const e = Math.floor((H - 34) / 7), x0 = 150, dx = 70, X = (k) => x0 + k * dx, Y = (n) => 34 + e * (n + .5), h = Math.min(e - 2, 34);
  const C = [[1]]; for (let n = 1; n < 7; n++) C.push(Array.from({ length: n + 1 }, (_, k) => (C[n - 1][k - 1] || 0) + (C[n - 1][k] || 0)));
  let o = ret(X(2) - 24, Y(2) - h / 2, 48, Y(5) - Y(2) + h, 'f-tri', 16) + ret(X(0) - 24, Y(5) - h / 2, dx + 48, h, 'f-tc', 16);
  const br = { '6,3': 'f-b1', '6,1': 'f-b2' };
  C.forEach((l, n) => { o += texto(60, Y(n) + 7, 'linha ' + n, { c: 'l', a: 'middle', solto: true }); l.forEach((v, k) => { const b = br[n + ',' + k]; if (b) o += ret(X(k) - 24, Y(n) - h / 2, 48, h, b, 10); o += `<text class="f-t t-m t-semh"${b ? ' style="fill:var(--folha)"' : ''} x="${X(k)}" y="${Y(n) + 7}" text-anchor="middle">${v}</text>`; }); });
  for (let k = 0; k < 7; k++) o += texto(X(k), 23, k, { c: 'l' });
  o += texto(60, 23, 'coluna', { c: 'l' });
  const ly = Y(1) + 7;
  return o + texto(596, ly, '1 + 3 + 6 + 10 = 20', { c: 'm p', a: 'end', solto: true }) + texto(596, ly + 32, '1 + 5 = 6 (Stifel)', { c: 'm cos', a: 'end', solto: true });
};
