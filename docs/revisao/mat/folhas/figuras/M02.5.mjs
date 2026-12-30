import { texto, caminho } from './ferramentas.mjs';
export const desc = 'Barra de 1 200 reais cortada em 10 partes iguais de 120: 2 partes dão 240, 3 partes dão 360 e 5 partes dão 600.';
export const alturas = [360, 330, 300, 270, 240];
const chave = (x1, x2, y, s) => { const m = (x1 + x2) / 2; return caminho(`M${x1} ${y}v${8 * s}H${m - 8}l8 ${8 * s}l8 ${-8 * s}H${x2}v${-8 * s}`, 'f-ax'); };
export const desenho = (H) => {
  const cw = 55, x0 = 45, y = H >= 330 ? 115 : H >= 300 ? 85 : 85, h = H >= 360 ? 90 : H >= 330 ? 60 : 45, x = (k) => x0 + k * cw, fim = y + h;
  const g = [[0, 2, 'f-tri', '--lv-p', 'p', '240'], [2, 5, 'f-tc', '--lv-cos', 'cos', '360'], [5, 10, 'f-b0', '--tinta', '', '600']];
  let o = '';
  for (const [a, b, tom, cor, c, v] of g) {
    for (let k = a; k < b; k++) o += `<rect class="${tom}" style="stroke:var(${cor});stroke-width:1.8" x="${x(k)}" y="${y}" width="${cw}" height="${h}" rx="4"/>` + texto(x(k) + cw / 2, y + h / 2 + 6, '120', { c: 'semh', solto: true });
    o += chave(x(a) + 4, x(b) - 4, y - 8, -1) + texto((x(a) + x(b)) / 2, y - 32, `${b - a} partes`, { c }) + texto((x(a) + x(b)) / 2, y - 62 + 0, v, { c: 'm ' + c });
  }
  return o + chave(x(0) + 4, x(10) - 4, fim + 8, 1) + texto(320, fim + (h === 45 ? 57 : 58), '10 partes = 1 200 reais', { c: 'm' }) + (H >= 270 ? texto(320, fim + (H >= 360 ? 88 : h === 45 ? 87 : 88), '1 parte = 120 reais', { c: 'l' }) : '');
};
