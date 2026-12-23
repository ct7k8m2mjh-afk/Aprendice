import { texto, ret, seta } from './ferramentas.mjs';
export const desc = 'A conta 2 + 3 · (7 − 5)² feita em quatro etapas. Primeiro os parênteses: 7 − 5 = 2. Depois a potência: 2² = 4. Depois a multiplicação: 3 · 4 = 12. Por último a soma: 2 + 12 = 14.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const g = (H - 34) / 4.25, z = 29, h = 42;
  const DX = 34, n = (x, y, t, cor = 'tinta', k = z) => texto(x + DX, y, t, { c: 'm semh', solto: true }).replace('<text ', `<text style="font-size:${k}px;fill:var(--${cor})" `);
  // as peças de cada linha: [centro, texto, tamanho, sobe]; o quadro marca a conta da vez e a seta leva ao resultado
  const soma = [[250, '2'], [286, '+']], vezes = [...soma, [322, '3'], [350, '·']];
  const L = [
    ['1.º parênteses', [...vezes, [420, '(7 − 5)'], [474, '2', 19, 12]], 368, 466, 388],
    ['2.º potência', [...vezes, [388, '2'], [402, '2', 19, 12]], 366, 416, 388],
    ['3.º multiplicação', [...vezes, [388, '4']], 302, 408, 334],
    ['4.º soma', [...soma, [334, '12']], 230, 360, 292],
  ];
  let s = '';
  L.forEach(([nome, ps, a, b, m], i) => {
    const y = 38 + i * g;
    s += ret(a + DX, y - 31, b - a, h, 'f-tc', 8) + texto(60, y - 3, nome, { c: 'm cos', a: 'start', solto: true });
    s += ps.map(([x, t, k = z, so = 0]) => n(x, y - so, t, 'tinta', k)).join('');
    s += seta(m + DX, y + h - 29, m + DX, y + g - 27, 'f-arco').replace('class="f-arco"', 'class="f-arco" style="stroke:var(--lv-cos)"').replace('<polygon ', '<polygon style="fill:var(--lv-cos)" ');
  });
  return s + n(292, 38 + 4 * g, '14', 'lv-p', 34);
};
