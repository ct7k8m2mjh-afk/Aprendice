import { texto, seg, area, circulo, ponto, reto, fracao } from './ferramentas.mjs';
export const desc = 'Triângulo, quadrado e hexágono regulares de lado L, cada um dentro de uma circunferência, com o apótema a e o raio R. Triângulo: a é L raiz de 3 sobre 6 e R é L raiz de 3 sobre 3. Quadrado: a é L sobre 2 e R é L raiz de 2 sobre 2. Hexágono, dividido em 6 triângulos equiláteros: a é L raiz de 3 sobre 2 e R é igual a L.';
export const alturas = [390, 360, 330];
export const desenho = (H) => {
  const R = Math.min(86, (H - 174) / 2), cy = R + 8, rad = (g) => g * Math.PI / 180, yt = 23 + 30 * Math.ceil((cy + R + 20 - 23) / 30);
  const med = (cx, y, n, c, a, b) => texto(cx - 26, y + 7, n + ' =', { c: 'm ' + c, a: 'end', solto: true }) + (b ? fracao(cx + 6, y, a, b, { m: a.length > 1 ? 20 : 11 }) : texto(cx - 14, y + 7, a, { c: 'm', a: 'start', solto: true }));
  const um = (cx, n, nome, a, r) => {
    const V = Array.from({ length: n }, (_, i) => { const g = rad(270 - 180 / n + i * 360 / n); return [cx + R * Math.cos(g), cy - R * Math.sin(g)]; }), ap = R * Math.cos(Math.PI / n);
    /* no hexágono, as linhas do centro aos vértices mostram os 6 triângulos equiláteros */
    return circulo(cx, cy, R, 'f-pj').replace('class', 'style="fill:none" class') + area(V) + (n === 6 ? V.map((p) => seg(cx, cy, ...p, 'f-pj')).join('') : '') + V.map((p, i) => seg(...p, ...V[(i + 1) % n])).join('') + reto(cx, cy + ap, 90, 180, 12) + seg(cx, cy, ...V[1], 'f-sen') + seg(cx, cy, cx, cy + ap, 'f-cos') + ponto(cx, cy, 'f-A', 5)
      + texto(cx - (n === 6 ? 9 : 12), cy + (n === 6 ? ap * 0.76 : ap / 2 + (n === 3 ? 3 : 7)), 'a', { c: 'm cos semh', a: 'end', solto: true })
      + texto(...(n === 3 ? [cx + 26, cy - 2] : [cx + (V[1][0] - cx) * 0.55 + 10, cy + (V[1][1] - cy) * 0.55 - 6]), 'R', { c: 'm sen semh', a: 'start', solto: true })
      + texto(cx, yt, nome, { c: 'm' }) + med(cx, yt + 42, 'a', 'cos', ...a) + med(cx, yt + 102, 'R', 'sen', ...r);
  };
  return um(130, 3, 'triângulo', ['L√3', '6'], ['L√3', '3']) + um(320, 4, 'quadrado', ['L', '2'], ['L√2', '2']) + um(510, 6, 'hexágono', ['L√3', '2'], ['L']);
};
