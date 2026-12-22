import { texto, ret } from './ferramentas.mjs';
export const desc = 'A mesma estrada de 120 km. A ida, a 60 km/h, leva 2 horas. A volta, a 40 km/h, leva 3 horas. No total, 240 km em 5 horas: 48 km/h.';
export const alturas = [360, 300, 270];
export const desenho = (H) => {
  const x0 = 60, L = 520, h = H >= 360 ? 56 : 46, d = H >= 360 ? 135 : H >= 300 ? 110 : 98, y0 = 42;
  const b = (y, nome, tempo, n, km, c, k) => { const w = L / n; return texto(x0, y - 12, nome, { c: 'm ' + k, a: 'start', solto: true }) + texto(x0 + L, y - 12, tempo, { c: 'm ' + k, a: 'end', solto: true })
    + Array.from({ length: n }, (_, i) => ret(x0 + i * w + 1.5, y, w - 3, h, c, 7) + `<text class="f-t t-semh" style="fill:var(--folha)" x="${x0 + (i + .5) * w}" y="${y + h / 2 + 6}" text-anchor="middle">1 h: ${km} km</text>`).join(''); };
  return b(y0, 'ida a 60 km/h', '2 horas', 2, 60, 'f-b1', 'p') + b(y0 + d, 'volta a 40 km/h', '3 horas', 3, 40, 'f-b2', 'cos')
    + texto(320, H - 37, '120 km de ida + 120 km de volta = 240 km em 5 horas', {}) + texto(320, H - 7, '240 dividido por 5: 48 km/h', { c: 'm' });
};
