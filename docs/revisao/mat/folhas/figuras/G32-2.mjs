import { texto, seg, ret, ponto } from './ferramentas.mjs';
export const desc = 'Três barras alinhadas à esquerda: o todo, a parte maior e a parte menor. O todo é cerca de 1,618 vez a maior, e a maior, cerca de 1,618 vez a menor.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const f = (1 + Math.sqrt(5)) / 2, x = 52, T = 520, M = T / f, m = M / f, p = H >= 330 ? 90 : 60 + (H >= 300 ? 30 : 0), h = 34, y = H >= 300 ? 30 : 22;
  const barra = (w, i, cl) => ret(x, y + i * p, w, h, cl, 4);
  return ret(x, y, M, h, 'f-b1', 4) + ret(x + M, y, m, h, 'f-b2', 4) + ponto(x + M, y + h / 2, 'f-esp', 8) + texto(x - 2, y - 8, 'A', { c: 'm', solto: true }) + texto(x + M, y - 8, 'S', { c: 'm', solto: true }) + texto(x + T, y - 8, 'B', { c: 'm', solto: true })
    + barra(M, 1, 'f-b1') + barra(m, 2, 'f-b2')
    + texto(x + 4, y + h + 24, 'todo', { c: 'm', a: 'start', solto: true }) + texto(x + 4, y + p + h + 24, 'maior', { c: 'm sen', a: 'start', solto: true }) + texto(x + 4, y + 2 * p + h + 24, 'menor', { c: 'm cos', a: 'start', solto: true })
    + texto(x + M + 24, y + p + h / 2 + 7, 'todo ≈ 1,618 · §', { a: 'start', solto: true }).replace('§', '<tspan style="fill:var(--lv-sen)">maior</tspan>') + texto(x + m + 24, y + 2 * p + h / 2 + 7, '§', { a: 'start', solto: true }).replace('§', '<tspan style="fill:var(--lv-sen)">maior</tspan> ≈ 1,618 · <tspan style="fill:var(--lv-cos)">menor</tspan>')
    + seg(x + M, y + h, x + M, y + p, 'f-pj') + seg(x + m, y + p + h, x + m, y + 2 * p, 'f-pj');
};
