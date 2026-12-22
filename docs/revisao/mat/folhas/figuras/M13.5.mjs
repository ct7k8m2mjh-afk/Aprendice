import { texto, ret, seg, seta } from './ferramentas.mjs';
export const desc = 'Tabela de fumantes e não fumantes, doentes e sadios. A linha dos fumantes está destacada: 30 doentes em 200. Só ela entra na conta.';
export const alturas = [330, 270, 240];
const cel = (x, y, s, c = '', cor) => `<text class="f-t ${c}"${cor ? ` style="fill:var(${cor})"` : ''} x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const h = H >= 330 ? 60 : 45, cols = [44, 208, 304, 400, 496], cx = (i) => (cols[i] + cols[i + 1]) / 2, y0 = 40, Y = (i) => y0 + i * h;
  const dados = [['fumantes', 30, 170, 200], ['não fumantes', 15, 285, 300], ['total', 45, 455, 500]];
  let o = ret(cols[0], Y(0), cols[4] - cols[0], h, 'f-b1', 6);
  o += ['', 'doentes', 'sadios', 'total'].map((t, i) => (t ? texto(cx(i), 23, t, { c: 'l' }) : '')).join('');
  for (let i = 1; i <= 3; i++) o += seg(cols[0], Y(i), cols[4], Y(i), 'f-ax');
  dados.forEach((l, i) => { const y = Y(i) + h / 2 + 7; l.forEach((v, j) => { o += j ? cel(cx(j), y, v, i ? '' : 't-m t-semh', i ? '' : '--folha') : `<text class="f-t ${i ? '' : 't-m t-semh'}"${i ? '' : ' style="fill:var(--folha)"'} x="${cols[0] + 14}" y="${y}" text-anchor="start">${v}</text>`; }); });
  const fy = Y(0) + h / 2;
  o += seta(cols[4] + 8, fy, cols[4] + 40, fy) + texto(cols[4] + 72, fy - 9, 30, { c: 'm p', solto: true }) + seg(cols[4] + 48, fy, cols[4] + 96, fy) + texto(cols[4] + 72, fy + 24, 200, { c: 'm p', solto: true });
  return o + texto(270, H - (H >= 330 ? 37 : 7), 'sabendo que fuma, só a linha azul conta', { c: 'm p' });
};
