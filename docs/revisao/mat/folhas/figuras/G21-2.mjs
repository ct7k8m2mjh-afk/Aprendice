import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'Tabela de faltas de 10 alunos: para 0, 1, 2 e 3 faltas, as colunas f, f relativa, acumulada e relativa acumulada. A linha do 2 está destacada: 3, 30%, 9 e 90%.';
export const alturas = [390, 330, 270, 240];
export const desenho = (H) => {
  const h = H >= 390 ? 56 : H >= 330 ? 45 : H >= 270 ? 38 : 33, c = [44, 152, 248, 356, 464, 596], cx = (i) => (c[i] + c[i + 1]) / 2, y0 = 40, Y = (i) => y0 + i * h, sub = (a, b) => `${a}<tspan style="font-size:.72em" dy="4">${b}</tspan>`;
  const lin = [['0', 2, '20%', 2, '20%'], ['1', 4, '40%', 6, '60%'], ['2', 3, '30%', 9, '90%'], ['3', 1, '10%', 10, '100%']];
  const t = (x, y, s, cor, m) => `<text class="f-t ${m ? 't-m ' : ''}t-semh" style="fill:var(${cor})" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  let o = ret(c[0], Y(2), c[5] - c[0], h, 'f-b1', 6) + [0, 1, 2, 3, 4].map((i) => (i === 2 || i === 3 ? '' : seg(c[0], Y(i), c[5], Y(i), 'f-ax'))).join('');
  o += ['faltas', 'f', sub('f', 'r'), sub('F', 'ac'), sub('F', 'rac')].map((s, i) => `<text class="f-t t-l" x="${cx(i)}" y="23" text-anchor="middle">${s}</text>`).join('');
  lin.forEach((l, j) => l.forEach((v, i) => { o += t(cx(i), Y(j) + h / 2 + 7, v, j === 2 ? '--folha' : '--tinta', j === 2 || i === 0); }));
  const yf = Y(4) + (H >= 270 ? 28 : 28);
  o += t(cx(0), yf + 0, 'total', '--lapis') + t(cx(1), yf, '10', '--tinta', 1) + t(cx(2), yf, '100%', '--tinta', 1);
  return o + texto(cx(3) + 30, yf + 34, 'acumulada do 2: 2 + 4 + 3 = 9', { c: 'm p' });
};
