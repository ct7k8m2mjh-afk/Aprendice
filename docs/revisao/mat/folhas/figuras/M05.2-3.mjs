import { texto, ret, caminho } from './ferramentas.mjs';
export const desc = 'Três cercados com os mesmos 40 metros de contorno: 18 por 2, com área 36; 15 por 5, com área 75; e 10 por 10, com área 100, a maior.';
export const alturas = [360, 330, 300];
export const desenho = (H) => {
  const e = H >= 360 ? 15 : H >= 330 ? 13 : 11, pauta = (y) => 25 + 30 * Math.round((y - 25) / 30), b1 = pauta(5 * e + 12), b2 = H - 35, x2 = 44 + 18 * e + (552 - 33 * e);
  const cerca = (x, base, w, h, c) => ret(x, base - h * e, w * e, h * e, c ? 'f-tri' : 'f-b0', 0) + caminho(`M${x} ${base - h * e}h${w * e}v${h * e}h${-w * e}Z`, c ? 'f-sen' : 'f-r') + texto(x + w * e / 2, base + 28, `${w} m`, { c: c ? 'm p' : 'm' }) + texto(x + 10, base - h * e / 2 + 7, `${h} m`, { c: c ? 'm p semh' : 'm semh', a: 'start', solto: true });
  let o = cerca(44, b1, 18, 2) + texto(44 + 9 * e, b1 + 58, 'área 36 m²') + cerca(x2, b1, 15, 5) + texto(x2 + 7.5 * e, b1 + 58, 'área 75 m²') + cerca(44, b2, 10, 10, 1);
  const xt = 44 + 10 * e + 40, ym = b2 - 5 * e;
  return o + texto(xt, ym - 8, 'área 100 m²: a maior', { c: 'm cos', a: 'start' }) + texto(xt, ym + 24, 'os três usam 40 m de cerca', { a: 'start' });
};
