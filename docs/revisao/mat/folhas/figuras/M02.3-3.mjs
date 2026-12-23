import { texto, ponto, fracao } from './ferramentas.mjs';
export const desc = 'Duas caixas de 4 centímetros cúbicos. Uma tem 16 gramas, a outra tem 36: a segunda é mais densa.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const L = H >= 330 ? 180 : H >= 300 ? 150 : 120, y0 = 55, y1 = y0 + L;
  const cx = (x, n, m, d, c, cor, tom) => { let o = `<rect class="${tom}" style="stroke:var(${cor});stroke-width:2" x="${x - L / 2}" y="${y0}" width="${L}" height="${L}" rx="6"/>`;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o += ponto(x - L / 2 + (i + .5) * L / n, y0 + (j + .5) * L / n, c === 'p' ? 'f-P' : 'f-b2', 6);
    return o + texto(x, 43, m + ' g em 4 cm³', { c: 'm', solto: true }) + texto(x - 62, y1 + 49, 'd =', { c: 'm', a: 'end', solto: true }) + fracao(x - 38, y1 + 42, m, '4', { m: 14 }) + texto(x - 14, y1 + 49, '= ' + d + ' g/cm³', { c: 'm ' + c, a: 'start', solto: true }); };
  return cx(166, 4, '16', '4', 'p', '--lv-p', 'f-tri') + cx(474, 6, '36', '9', 'cos', '--lv-cos', 'f-tc') + texto(320, y0 + L / 2 - 8, 'mesmo', { c: 'l', solto: true }) + texto(320, y0 + L / 2 + 16, 'volume', { c: 'l', solto: true })
    + (H >= 300 ? texto(166, y1 + 88, 'menos denso', { c: 'l' }) + texto(474, y1 + 88, 'mais denso', { c: 'l' }) + texto(320, y1 + 88, '1 ponto = 1 g') : '');
};
