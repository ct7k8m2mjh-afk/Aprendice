import { texto, ret, caminho } from './ferramentas.mjs';
export const desc = 'A PG 2, 6, 18, 54, 162. Arcos ligam 2 a 162 e 6 a 54: os dois produtos dão 324. O 18, no meio, ao quadrado também dá 324.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const v = [2, 6, 18, 54, 162], X = (i) => 320 + (i - 2) * 112, yb = H - 95, w = 72, h = 50, alto = [yb - 34, (yb - 34) * .5];
  let o = '';
  [0, 1].forEach((i) => { const a = X(i), b = X(4 - i), t = yb - alto[i]; o += caminho(`M${a} ${yb - 4}C${a} ${t - alto[i] * .1} ${a + (b - a) * .18} ${t} 320 ${t}C${b - (b - a) * .18} ${t} ${b} ${t - alto[i] * .1} ${b} ${yb - 4}`, i === 1 ? 'f-cos' : 'f-arco').replace('fill:none', 'fill:none;stroke-width:2.6') + `<rect class="f-b0" style="stroke:none" x="250" y="${t - 14}" width="140" height="28"/>` + texto(320, t + 7, `${v[i]} · ${v[4 - i]} = 324`, { c: 'm ' + (i === 1 ? 'cos' : 'p'), solto: true }); });
  v.forEach((n, i) => { o += ret(X(i) - w / 2, yb, w, h, i === 2 ? 'f-b1' : 'f-b0', 8) + (i === 2 ? `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${X(i)}" y="${yb + 32}" text-anchor="middle">${n}</text>` : texto(X(i), yb + 32, n, { c: 'm semh', solto: true })); });
  return o + texto(320, yb + h + 32, 'o do meio ao quadrado: 18 · 18 = 324', { c: 'm', solto: true });
};
