import { texto, ret } from './ferramentas.mjs';
export const desc = 'Abrindo a + b ao cubo. Há 3 jeitos de pegar um b só: no 3.º, no 2.º ou no 1.º parêntese. Por isso o termo é 3a²b.';
export const alturas = [390, 330, 300];
export const desenho = (H) => {
  const X = [150, 270, 390], w = 70, h = 42, passo = H >= 390 ? 68 : H >= 330 ? 56 : 50, y0 = 45, rows = ['aab', 'aba', 'baa'];
  const it = (s) => `<tspan style="font-style:italic">${s}</tspan>`;
  let o = X.map((x) => texto(x, 23, '(a + b)', { c: 'm' })).join('');
  rows.forEach((r, j) => { const y = y0 + j * passo; [...r].forEach((l, i) => { o += ret(X[i] - w / 2, y, w, h, l === 'b' ? 'f-b2' : 'f-b1', 8) + `<text class="f-t t-m t-semh" style="font-size:25px;fill:var(--folha)" x="${X[i]}" y="${y + 29}" text-anchor="middle">${l}</text>` + (i < 2 ? texto(X[i] + 60, y + 28, '·', { c: 'm', solto: true }) : ''); }); o += texto(X[2] + 62, y + 28, '=', { c: 'm', solto: true }) + texto(X[2] + 84, y + 28, 'a²b', { c: 'm', a: 'start', solto: true }); });
  return o + texto(320, H - 67, 'um b só: 3 jeitos, 3a²b', { c: 'm' }).replace('um b só', '<tspan style="fill:var(--lv-cos)">um b só</tspan>') + texto(320, H - 7, '(a + b)³ = a³ + 3a²b + 3ab² + b³', { c: 'm' }) + texto(320, H - 37, 'todos os termos juntos:', { c: 'l' });
};
