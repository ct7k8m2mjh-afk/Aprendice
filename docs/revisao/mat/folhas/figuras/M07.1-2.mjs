import { texto, ret, caminho } from './ferramentas.mjs';
export const desc = 'A PA 2, 5, 8, 11, 14, 17, 20. Arcos ligam 2 a 20, 5 a 17 e 8 a 14: as três somas dão 22. O 11, no meio, é a metade de 22.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const v = [2, 5, 8, 11, 14, 17, 20], X = (i) => 320 + (i - 3) * 82, yb = H - 95, w = 60, h = 50, alto = [yb - 34, (yb - 34) * .66, (yb - 34) * .33];
  let o = '';
  [0, 1, 2].forEach((i) => { const a = X(i), b = X(6 - i), t = yb - alto[i]; o += caminho(`M${a} ${yb - 4}C${a} ${t - alto[i] * .1} ${a + (b - a) * .18} ${t} 320 ${t}C${b - (b - a) * .18} ${t} ${b} ${t - alto[i] * .1} ${b} ${yb - 4}`, i === 1 ? 'f-cos' : 'f-arco').replace('fill:none', 'fill:none;stroke-width:2.6') + `<rect class="f-b0" style="stroke:none" x="258" y="${t - 14}" width="124" height="28"/>` + texto(320, t + 7, `${v[i]} + ${v[6 - i]} = 22`, { c: 'm ' + (i === 1 ? 'cos' : 'p'), solto: true }); });
  v.forEach((n, i) => { o += ret(X(i) - w / 2, yb, w, h, i === 3 ? 'f-b1' : 'f-b0', 8) + (i === 3 ? `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${X(i)}" y="${yb + 32}" text-anchor="middle">${n}</text>` : texto(X(i), yb + 32, n, { c: 'm semh', solto: true })); });
  return o + texto(320, yb + h + 32, 'o do meio é a metade de 22', { c: 'm', solto: true });
};
