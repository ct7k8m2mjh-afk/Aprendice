import { texto, ret, circulo, seg, seta, ponta, caminho } from './ferramentas.mjs';
export const desc = 'Treze gavetas, cada uma com um pombo azul. O décimo quarto pombo, em terracota, não acha gaveta livre e entra em uma que já tem um.';
export const alturas = [360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const g = 42.5, w = 37, h = H >= 360 ? 150 : H >= 330 ? 128 : H >= 300 ? 104 : H >= 270 ? 92 : 78, r = h >= 92 ? 15 : 13, t = H >= 330 ? 128 : H >= 300 ? 110 : H >= 270 ? 90 : H >= 240 ? 78 : 60, x0 = 44, q = 8; let s = '';
  for (let i = 0; i < 13; i++) {
    const x = x0 + i * g, c = x + w / 2;
    s += ret(x, t, w, h, i === q ? 'f-tc' : 'f-b0', 5) + circulo(c, t + h - r - 7, r, 'f-b1');
    if (i === q) s += circulo(c, t + h - 3 * r - 11, r, 'f-b2');
  }
  const c = x0 + q * g + w / 2;
  s += seta(c, t - (t > 100 ? 62 : 34), c, t + h - 4 * r - 16, 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"').replace('<polygon ', '<polygon style="fill:var(--lv-cos)" ');
  s += texto(c, t - (t > 100 ? 73 : 45), 'o 14.º aluno tem de repetir', { c: 'm cos', solto: true });
  const y = 23 + 30 * Math.ceil((t + h + 26 - 23) / 30);
  return s + texto(320, y, '13 cursos, com 1 aluno em cada', { c: 'm sen', solto: true });
};
