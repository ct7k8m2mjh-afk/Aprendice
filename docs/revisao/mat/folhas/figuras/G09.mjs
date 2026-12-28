import { texto, seg, area, elipse, ponto, reto, ponta } from './ferramentas.mjs';
export const desc = 'Elipse com o centro C, os focos F1 e F2, as pontas A1 e A2 do eixo maior e B1 e B2 do eixo menor. De B1 até cada foco a distância é a. O triângulo retângulo de C, F2 e B1 tem catetos b e c e hipotenusa a. No ponto B1, a soma das distâncias aos focos é a + a = 2a.';
export const alturas = [390, 360, 330, 300, 270];
/** nome com o número pequeno embaixo: 'F§1' */
const nome = (x, y, s, op) => texto(x, y, s, { c: 'm', solto: true, ...op }).replace(/§(\d)/g, '<tspan dx="1" dy="5" font-size="14" stroke="none">$1</tspan>');
export const desenho = (H) => {
  // a = 5, b = 3, c = 4: as medidas do exemplo
  const u = Math.min(48, (H - 96) / 6), cx = 320, cy = 38 + 3 * u, X = (x) => cx + x * u, Y = (y) => cy - y * u, C = [cx, cy], F1 = [X(-4), cy], F2 = [X(4), cy], B1 = [cx, Y(3)], B2 = [cx, Y(-3)], A1 = [X(-5), cy], A2 = [X(5), cy];
  const g = (a, b, c) => `<line class="${c}" style="stroke-width:4.5" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
  const cota = (x1, x2, y, s) => { const m = (x1 + x2) / 2; return seg(x1 + 8, y, m - 24, y, 'f-ax') + seg(m + 24, y, x2 - 8, y, 'f-ax') + ponta(x1 + 7, y, 180, 'f-setax') + ponta(x2 - 7, y, 0, 'f-setax') + texto(m, y + 7, s, { c: 'm sen', solto: true }); };
  const yc = Y(-3) + 34;
  return seg(...A1, ...A2, 'f-ax') + seg(cx, cy, ...B2, 'f-ax') + area([C, F2, B1], 'f-tri') + reto(cx, cy, 0, 90, 15) + elipse(cx, cy, 5 * u, 3 * u)
    + seg(A1[0], cy + 10, A1[0], yc + 8, 'f-pj') + seg(A2[0], cy + 10, A2[0], yc + 8, 'f-pj') + cota(A1[0], A2[0], yc, '2a')
    + g(B1, F1, 'f-sen') + g(B1, F2, 'f-sen') + g(C, B1, 'f-cos') + g(C, F2, 'f-cos')
    + [A1, A2, B2, C].map((p) => ponto(...p, 'f-A', 5)).join('') + ponto(...F1, 'f-P', 7) + ponto(...F2, 'f-P', 7) + ponto(...B1, 'f-A', 6)
    + texto(X(4), 30, 'a + a = 2a', { c: 'm', solto: true }).replace('a + a = 2a', '<tspan style="fill:var(--lv-sen)">a</tspan> + <tspan style="fill:var(--lv-sen)">a</tspan> = <tspan style="fill:var(--lv-sen)">2a</tspan>') + nome(B1[0], B1[1] - 14, 'B§1') + nome(cx + 14, B2[1] - 12, 'B§2', { a: 'start' }) + nome(A1[0] - 12, cy + 7, 'A§1', { a: 'end' }) + nome(A2[0] + 12, cy + 7, 'A§2', { a: 'start' })
    + nome(F1[0] + 4, cy + 28, 'F§1', { c: 'm p' }) + nome(F2[0] - 4, cy + 28, 'F§2', { c: 'm p' }) + nome(cx - 12, cy + 25, 'C', { a: 'end' })
    + texto((B1[0] + F1[0]) / 2 - 8, (B1[1] + cy) / 2 - 10, 'a', { c: 'm sen', a: 'end', solto: true }) + texto((B1[0] + F2[0]) / 2 + 8, (B1[1] + cy) / 2 - 10, 'a', { c: 'm sen', a: 'start', solto: true })
    + texto(cx - 12, (B1[1] + cy) / 2 + 12, 'b', { c: 'm cos', a: 'end', solto: true }) + texto((cx + F2[0]) / 2, cy + 25, 'c', { c: 'm cos', solto: true });
};
