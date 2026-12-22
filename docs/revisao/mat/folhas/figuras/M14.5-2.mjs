import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'Tabela de vacinados e não vacinados. Risco dos vacinados: 10 em 500, 2%. Risco dos não vacinados: 50 em 500, 10%. O risco relativo é 2 sobre 10, ou 0,2.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const h = H >= 330 ? 68 : H >= 300 ? 60 : H >= 270 ? 54 : 48, c = [44, 206, 296, 380, 466, 596], cx = (i) => (c[i] + c[i + 1]) / 2, y0 = 36, Y = (i) => y0 + i * h;
  const l = [['vacinados', 10, 490, 500, '2%'], ['não vacinados', 50, 450, 500, '10%']];
  let o = ['', 'doentes', 'sadios', 'total', 'risco'].map((s, i) => (s ? texto(cx(i), 23, s, { c: i === 4 ? 'm' : 'l' }) : '')).join('') + [0, 1, 2].map((i) => seg(c[0], Y(i), c[5], Y(i), 'f-ax')).join('');
  l.forEach((r, j) => { const y = Y(j) + h / 2 + 7; o += ret(c[4] + 12, Y(j) + 8, c[5] - c[4] - 18, h - 16, j ? 'f-b2' : 'f-b1', 8); r.forEach((v, i) => { o += i ? `<text class="f-t t-semh${i === 4 || i === 1 || i === 3 ? ' t-m' : ''}"${i === 4 ? ' style="fill:var(--folha)"' : ''} x="${i === 4 ? c[4] + 65 : cx(i)}" y="${y}" text-anchor="middle">${v}</text>` : texto(c[0] + 6, y, v, { c: 'm ' + (j ? 'cos' : 'p'), a: 'start', solto: true }); }); });
  const yf = (Y(2) + H) / 2 + 2;
  return o + texto(196, yf + 7, 'RR =', { c: 'm', solto: true }) + texto(258, yf - 10, '2%', { c: 'm p', solto: true }) + seg(230, yf, 286, yf) + texto(258, yf + 24, '10%', { c: 'm cos', solto: true }) + texto(306, yf + 7, '=', { c: 'm', solto: true }) + texto(346, yf + 7, '0,2', { c: 'm', solto: true }) + texto(386, yf + 7, 'um quinto do risco', { a: 'start', solto: true });
};
