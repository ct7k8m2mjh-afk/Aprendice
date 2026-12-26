import { texto, ret } from './ferramentas.mjs';
export const desc = 'A mesma barra de tamanho 12, inteira e dividida em 2, 3 e 4 partes iguais. As partes medem 12, 6, 4 e 3: uma progressão harmônica.';
export const alturas = [300, 270, 240, 210];
export const desenho = (H) => {
  const u = 33, x0 = 48, p = (H - 30) / 4, h = Math.min(52, p - 12);
  const claro = (x, y, s) => `<text class="f-t t-m t-semh" style="fill:var(--folha)" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  let o = '';
  [1, 2, 3, 4].forEach((k, j) => { const w = 12 * u / k, y = 8 + j * p; for (let i = 0; i < k; i++) o += ret(x0 + i * w, y, w - 3, h, i ? 'f-b0' : 'f-b1', 5); o += claro(x0 + w / 2 - 1.5, y + h / 2 + 8, 12 / k) + texto(x0 + 12 * u + 14, y + h / 2 + 7, k === 1 ? 'inteira' : `em ${k} partes`, { a: 'start', solto: true }); });
  return o + texto(x0 + 6 * u, 8 + 4 * p + 12, 'a parte pintada: 12, 6, 4, 3', { c: 'm p', solto: true });
};
