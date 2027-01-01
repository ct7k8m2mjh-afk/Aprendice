import { texto, ret, seg } from './ferramentas.mjs';
export const desc = 'MCMXCIV separado em quatro blocos: M vale 1 000, CM vale 900, XC vale 90 e IV vale 4. A soma é 1 994.';
export const alturas = [390, 360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const B = [['M', 1, '1 000', ''], ['CM', 2, '900', '1 000 − 100'], ['XC', 2, '90', '100 − 10'], ['IV', 2, '4', '5 − 1']], t = 14, h = H >= 390 ? 176 : H >= 360 ? 152 : H >= 330 ? 128 : H >= 300 ? 106 : H >= 270 ? 90 : H >= 240 ? 76 : 62, g = 14, u = (552 - 3 * g) / 7; let x = 44, s = '';
  B.forEach(([l, n, v, c], i) => {
    const w = i ? u * 2 : u, m = x + w / 2;
    s += ret(x, t, w, h, i ? 'f-tc' : 'f-tri', 10) + texto(m, t + h / 2 + 15, l, { c: 'm semh ' + (i ? 'cos' : 'sen'), solto: true }).replace('<text ', `<text style="font-size:${H >= 300 ? 50 : 42}px" `);
    s += texto(m, t + h + 32, v, { c: 'm', solto: true });
    if (c) s += texto(m, t + h + 60, c, { c: 'l', solto: true });
    if (i < 3) s += texto(x + w + g / 2, t + h + 32, '+', { c: 'm', solto: true });
    x += w + g;
  });
  return s + texto(320, t + h + (H >= 270 ? 118 : H >= 240 ? 104 : 94), 'MCMXCIV = 1 994', { c: 'm p', solto: true });
};
