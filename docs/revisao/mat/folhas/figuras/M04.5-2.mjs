import { texto, ret } from './ferramentas.mjs';
export const desc = 'O número 63 feito de 6 barras de dez e 3 quadradinhos; o número 36, com a ordem trocada, feito de 3 barras de dez e 6 quadradinhos.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const q = Math.min(24, Math.floor((H - 90) / 10)), h = 10 * q, base = 25 + 30 * Math.ceil(h / 30), y0 = base - h;
  const barra = (x) => Array.from({ length: 10 }, (_, i) => ret(x, y0 + i * q, q + 4, q - 1.5, 'f-b1', 2)).join('');
  const solto = (x, i) => ret(x, base - (i + 1) * q, q + 4, q - 1.5, 'f-b2', 2);
  const num = (x0, d, u) => {
    const p = q + 12; let o = '';
    for (let i = 0; i < d; i++) o += barra(x0 + i * p);
    const xu = x0 + d * p + 12; for (let i = 0; i < u; i++) o += solto(xu, i);
    const md = x0 + (d * p - 8) / 2, mu = xu + (q + 4) / 2;
    return o + texto(md, base + 28, `${d} · 10`, { c: 'm p' }) + texto((md + 26 + mu - 8) / 2, base + 28, '+', { c: 'm' }) + texto(mu, base + 28, String(u), { c: 'm cos' });
  };
  const x1 = 56, x2 = 392;
  return num(x1, 6, 3) + num(x2, 3, 6) + texto(x1 + (7 * (q + 12) + 4) / 2, base + 58, 'número: 63', { c: 'm' }) + texto(x2 + (4 * (q + 12) + 4) / 2, base + 58, 'trocado: 36', { c: 'm' });
};
