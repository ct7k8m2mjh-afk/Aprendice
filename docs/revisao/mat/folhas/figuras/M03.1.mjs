import { texto, fracao } from './ferramentas.mjs';
export const desc = 'Quadro de 100 quadradinhos com 35 pintados: três colunas inteiras e mais cinco. São 35 de cada 100, ou 35 por cento.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const L = H - 60, c = L / 10, x0 = 60, y0 = 25;
  let o = '';
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const cheio = i < 3 || (i === 3 && j >= 5); o += `<rect class="${cheio ? 'f-b1' : 'f-b0'}" x="${(x0 + i * c + 1.5).toFixed(1)}" y="${(y0 + j * c + 1.5).toFixed(1)}" width="${(c - 3).toFixed(1)}" height="${(c - 3).toFixed(1)}" rx="3"/>`; }
  const x = x0 + L + 40, m = y0 + L / 2, t = (y, s, op) => texto(x, y, s, { a: 'start', solto: true, ...op });
  return o + t(m - 62, '35 pintados', { c: 'm p' }) + t(m - 32, 'de 100 quadradinhos') + fracao(x + 22, m + 18, '35', '100', { m: 20 }) + texto(x + 52, m + 25, '= 0,35 = 35%', { c: 'm', a: 'start', solto: true })
    + t(m + 78, '1 coluna é 10%', { c: 'l' }) + t(m + 104, '1 quadradinho é 1%', { c: 'l' });
};
