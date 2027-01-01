import { texto, seg, ponto, plano } from './ferramentas.mjs';
export const desc = 'Gráfico do preço pelo tempo. Até 2 horas, uma reta deitada em 10 reais. Depois, uma reta que sobe 4 reais por hora e chega a 22 reais em 5 horas.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const y0 = H - 65, ey = (y0 - 34) / 25, p = plano({ x0: 130, y0, ex: 74, ey, de: -0.2, ate: 6, baixo: -0.5, cima: (y0 - 12) / ey, nx: 'horas', ny: 'reais' }), X = p.X, Y = p.Y;
  let o = p.eixos + seg(X(2), Y(0), X(2), Y(10), 'f-pj') + seg(X(5), Y(0), X(5), Y(22), 'f-pj') + seg(X(0), Y(22), X(5), Y(22), 'f-pj');
  o += seg(X(0) + 8, Y(10), X(2), Y(10), 'f-sen') + seg(X(2), Y(10), X(5.5), Y(24), 'f-cos') + ponto(X(0), Y(10), 'f-esp') + ponto(X(2), Y(10), 'f-P', 8) + ponto(X(5), Y(22), 'f-A', 8);
  o += texto(X(0) - 14, Y(10) + 7, '10', { c: 'm sen', a: 'end', solto: true }) + texto(X(0) - 14, Y(22) + 7, '22', { c: 'm', a: 'end', solto: true }) + p.marcaX(2, '2', { c: 'm' }) + p.marcaX(5, '5', { c: 'm' });
  o += texto(X(1), Y(10) - 14, 'sempre 10', { c: 'sen', solto: true }) + texto(X(3.4) - 4, Y(15.6) - 12, 'mais 4 por hora', { c: 'cos', a: 'end', solto: true });
  return o + texto(X(1), Y(0) + 58, '1.º pedaço', { c: 'm sen' }) + texto(X(3.8), Y(0) + 58, '2.º pedaço', { c: 'm cos' });
};
