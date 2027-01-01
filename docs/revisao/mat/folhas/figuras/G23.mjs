import { texto, ret, seta } from './ferramentas.mjs';
export const desc = 'A equação 2x³ − 12x² + 22x − 12 = 0, de raízes 1, 2 e 3. O −12 dividido por 2, com o sinal trocado, dá a soma 6. O 22 dividido por 2 dá 11. O último −12 dividido por 2, com o sinal trocado, dá o produto 6.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const X = [94, 230, 374, 518], w = 104, h = 46, y1 = 8, y2 = H - 78 - (H >= 270 ? 6 : 0), ym = (y1 + h + y2) / 2;
  const cl = ['', 'cos', 'p', 'cos'], op = ['', 'troca o sinal', 'mantém', 'troca o sinal'];
  const sup = (s) => s.replace(/\^(\d)/, '<tspan dy="-9" style="font-size:14px">$1</tspan>');
  let o = '';
  ['2x^3', '− 12x^2', '+ 22x', '− 12'].forEach((s, i) => { o += ret(X[i] - w / 2, y1, w, h, i ? 'f-b0' : 'f-tri', 8) + `<text class="f-t t-m t-semh" x="${X[i]}" y="${y1 + 31}" text-anchor="middle">${sup(s)}</text>`; });
  o += texto(X[0], y1 + h + 26, 'divida tudo', { c: 'l', solto: true }) + texto(X[0], y1 + h + 50, 'por 2', { c: 'l', solto: true });
  ['6', '11', '6'].forEach((s, k) => { const i = k + 1, c = cl[i] === 'cos'; o += seta(X[i], y1 + h + 5, X[i], y2 - 5, c ? 'f-cos' : 'f-arco').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"').replace('f-seta', c ? 'f-b2' : 'f-seta') + `<rect class="f-b0" style="stroke:none" x="${X[i] - 58}" y="${ym - 15}" width="116" height="28"/>` + texto(X[i], ym + 5, op[i], { c: cl[i], solto: true }) + ret(X[i] - 32, y2, 64, 42, c ? 'f-b2' : 'f-b1', 8) + `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${X[i]}" y="${y2 + 29}" text-anchor="middle">${s}</text>`; });
  const y = y2 + 68;
  return o + texto(44, y2 + 29, 'raízes: 1, 2, 3', { c: 'm', a: 'start', solto: true }) + texto(X[1], y, '1 + 2 + 3', { c: 'm', solto: true }) + texto(X[2], y, '2 + 3 + 6', { c: 'm', solto: true }) + texto(X[3], y, '1 · 2 · 3', { c: 'm', solto: true });
};
