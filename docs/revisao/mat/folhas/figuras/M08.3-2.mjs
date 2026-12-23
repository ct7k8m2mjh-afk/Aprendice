import { texto, seg, areaLivre, circulo, ponto, arco, area } from './ferramentas.mjs';
export const desc = 'Dois círculos com um ângulo de 90 graus no centro. À esquerda está pintado o setor, do centro até o arco. À direita está pintado só o segmento, entre a corda e o arco, e o triângulo aparece ao lado dele.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const R = Math.min((H - 62) / 2, 126), y = R + 8, xa = 178, xb = 462, yt = 23 + 30 * Math.ceil((y + R + 18 - 23) / 30), c = R * Math.SQRT1_2;
  const pts = (x) => [[x + c, y - c], [x - c, y - c]], curva = (x, m) => `M${(x + c).toFixed(1)} ${(y - c).toFixed(1)}A${R} ${R} 0 0 0 ${(x - c).toFixed(1)} ${(y - c).toFixed(1)}${m}`;
  return circulo(xa, y, R, 'f-c') + areaLivre(curva(xa, `L${xa} ${y}Z`), 'f-tc') + pts(xa).map((p) => seg(xa, y, ...p)).join('') + arco(xa, y, R, 45, 135, 'f-cos')
    + arco(xa, y, 30, 45, 135) + texto(xa, y - 42, 'θ', { c: 'm p semh', solto: true }) + texto(xa + 52, y - 14, 'r', { c: 'm', solto: true, a: 'start' }) + ponto(xa, y, 'f-A', 5) + texto(xa, yt, 'setor', { c: 'm cos' })
    + circulo(xb, y, R, 'f-c') + area([[xb, y], ...pts(xb)], 'f-tri') + areaLivre(curva(xb, 'Z'), 'f-tc') + pts(xb).map((p) => seg(xb, y, ...p, 'f-pj')).join('') + arco(xb, y, R, 45, 135, 'f-cos') + seg(...pts(xb)[0], ...pts(xb)[1], 'f-arco')
    + texto(xb, y - c + 26, 'corda', { c: 'p semh', solto: true }) + texto(xb, y - R - 0 + (R - c) / 2 + 9, 'arco', { c: 'cos semh', solto: true }) + ponto(xb, y, 'f-A', 5) + texto(xb, yt, 'segmento', { c: 'm cos' });
};
