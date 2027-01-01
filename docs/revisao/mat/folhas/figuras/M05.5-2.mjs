import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'A reta de f(x) = 2x − 4 e a da inversa, espelhadas na reta tracejada y = x. O ponto (3, 2) de f vira o ponto (2, 3) da inversa.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const u = (H - 40) / 7, y0 = 25 + 30 * Math.round((14 + 5.1 * u - 25) / 30), t = (y0 - 12) / u, b = -(H - y0 - 8) / u, p = plano({ x0: 240, y0, ex: u, ey: u, de: -1.6, ate: 5.6, baixo: b, cima: t }), X = p.X, Y = p.Y;
  const inv = `<text class="f-t t-m t-cos" x="${X(4.9) + 14}" y="${Y(4.45) + 34}" text-anchor="start">f<tspan dy="-8" style="font-size:15px">−1</tspan></text>`, topo = Math.min(t, 5);
  let o = p.eixos + seg(X(-1.3), Y(-1.3), X(topo), Y(topo), 'f-pj').replace('/>', ' style="stroke-width:2.2"/>') + seg(X((b + 0.1 + 4) / 2), Y(b + 0.1), X((topo + 4) / 2), Y(topo), 'f-sen') + seg(X(-1.5), Y(1.25), X(5.1), Y(4.55), 'f-cos');
  o += seg(X(3), Y(2), X(2), Y(3), 'f-pj') + ponto(X(3), Y(2), 'f-P', 8) + ponto(X(2), Y(3), 'f-b2', 8);
  o += texto(X(3) + 14, Y(2) + 14, '(3, 2)', { c: 'm sen', a: 'start', solto: true }) + texto(X(2) - 10, Y(3) - 14, '(2, 3)', { c: 'm cos', a: 'end', solto: true });
  return o + texto(X((topo + 4) / 2) + 14, Y(topo) + 12, 'f', { c: 'm sen', a: 'start', solto: true }) + inv + texto(X(-1.3) - 10, Y(-1.3) + 12, 'y = x', { c: 'l', a: 'end', solto: true });
};
