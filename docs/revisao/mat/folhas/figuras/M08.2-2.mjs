import { texto, seg, area, reto, pauta } from './ferramentas.mjs';
export const desc = 'Em cima, um losango de diagonais D e d dentro de um retângulo tracejado: ele ocupa a metade. Embaixo, um trapézio de bases B e b e altura h ao lado de uma cópia dele virada, em tracejado: juntos formam um paralelogramo de base B mais b.';
export const alturas = [360, 330, 300, 270];
/** losango de diagonais 8 e 6; trapézio de bases 9 e 5 e altura 4, como no exemplo */
export const desenho = (H) => {
  const alt = (H - 120) / 2, uL = alt / 6, uT = alt / 4, w = 8 * uL, xL = 44, yL = 8, cx = xL + w / 2, cy = yL + alt / 2, y0 = pauta(H - 35), y1 = y0 - alt, x0 = 44, X = (n) => x0 + n * uT;
  const L = [[xL, cy], [cx, yL], [xL + w, cy], [cx, yL + alt]];
  return `<rect class="f-pj" style="fill:none" x="${xL}" y="${yL}" width="${w.toFixed(1)}" height="${alt}"/>` + area(L) + L.map((p, i) => seg(...p, ...L[(i + 1) % 4])).join('')
    + seg(xL, cy, xL + w, cy, 'f-cos') + seg(cx, yL, cx, yL + alt, 'f-sen') + reto(cx, cy, 0, 90, 14)
    + texto(xL + w + 12, cy + 7, 'D', { c: 'm cos', a: 'start', solto: true }) + texto(cx, yL + alt + 24, 'd', { c: 'm sen', solto: true })
    + texto(xL + w + 52, cy + 7, 'metade do retângulo', { a: 'start', solto: true })
    + `<path class="f-pj" style="fill:none" d="M${X(9)} ${y0}H${X(14)}L${X(16)} ${y1}H${X(7)}"/>`
    + area([[X(0), y0], [X(9), y0], [X(7), y1], [X(2), y1]]) + seg(X(0), y0, X(2), y1) + seg(X(9), y0, X(7), y1) + seg(X(0), y0, X(9), y0, 'f-cos') + seg(X(2), y1, X(7), y1, 'f-cos') + seg(X(2), y0, X(2), y1, 'f-sen') + reto(X(2), y0, 0, 90, 14)
    + texto(X(4.5), y0 + 28, 'B', { c: 'm cos' }) + texto(X(4.5), y1 - 10, 'b', { c: 'm cos', solto: true }) + texto(X(2) + 14, (y0 + y1) / 2 + 8, 'h', { c: 'm sen semh', a: 'start', solto: true })
    + texto(X(11.5), (y0 + y1) / 2 + 8, 'cópia', { c: 'l', solto: true }) + texto(X(11.5), y0 + 28, 'b', { c: 'm cos' }) + texto(X(11.5), y1 - 10, 'metade do paralelogramo', { solto: true });
};
