import { texto, ret, seg, ponta } from './ferramentas.mjs';
export const desc = 'Duas frases ligadas à conta. O triplo de um número, menos 4, é igual a 20: 3x − 4 = 20. A soma de um número com o seguinte é 15: x + (x + 1) = 15.';
export const alturas = [300, 270];
const linha = (y, ps, vao) => {
  let x = 44, o = '';
  ps.forEach(([frase, conta, w, cor]) => {
    const m = x + w / 2, c = ['f-tri', 'f-tc', 'f-b0'][cor || 0], t = ['p', 'cos', ''][cor || 0];
    o += ret(x, y + 1, w, 28, c, 7) + texto(m, y + 22, frase, { c: 'semh', solto: true }) + seg(m, y + 32, m, y + 30 + vao - 12, 'f-ax') + ponta(m, y + 30 + vao - 12, -90, 'f-setax') + texto(m, y + 30 + vao + 28, conta, { c: 'm ' + t });
    x += w + 12;
  });
  return o;
};
export const desenho = (H) => {
  const vao = 30, y2 = H >= 300 ? 175 : 145;
  return linha(25, [['o triplo de um número', '3x', 212], ['menos 4', '− 4', 92, 1], ['é igual a', '=', 96, 2], ['20', '20', 60]], vao)
    + linha(y2, [['um número', 'x', 112], ['mais', '+', 64, 1], ['o seguinte', '(x + 1)', 116], ['é igual a', '=', 96, 2], ['15', '15', 60]], vao);
};
