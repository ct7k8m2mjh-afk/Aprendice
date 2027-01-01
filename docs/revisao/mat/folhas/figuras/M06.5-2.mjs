import { texto, seg, ponto, plano, circulo } from './ferramentas.mjs';
export const desc = 'Curva que dobra a cada hora: 1, 2, 4, 8 e 16 mil bactérias. A altura de 10 mil é alcançada um pouco depois de 3 horas.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = H - 65, ey = (y0 - 26) / 16, p = plano({ x0: 104, y0, ex: 112, ey, de: -0.15, ate: 4.35, baixo: -0.2, cima: 17, nx: '', ny: '' }), tt = Math.log2(10);
  let o = p.eixos.replace(/<text[^>]*><\/text>/g, '') + p.curva((x) => 2 ** x, 0, 4.06, 'f-arco', 200);
  for (const t of [0, 1, 2, 3, 4]) { const y = p.Y(2 ** t); o += ponto(p.X(t), y, 'f-P', 6) + texto(p.X(t) - 12, y - 10, 2 ** t + ' mil', { c: t ? '' : 'semh', a: t ? 'end' : 'end', solto: true }) + p.marcaX(t, t + ' h'); }
  o = o.replace(/<text class="f-t t-semh"[^>]*>1 mil<\/text>/, texto(p.X(0) - 12, p.Y(1) - 2, '1 mil', { a: 'end', solto: true }));
  o += seg(p.X(0), p.Y(10), p.X(tt), p.Y(10), 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"') + seg(p.X(tt), p.Y(10), p.X(tt), p.Y(0), 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"') + circulo(p.X(tt), p.Y(10), 7, 'f-b2');
  o += texto(p.X(0) - 12, p.Y(10) + 7, '10 mil', { c: 'm cos', a: 'end', solto: true }) + texto(p.X(tt), y0 + 58, '3,3 h', { c: 'm cos' });
  return o;
};
