import { texto, seg, caminho } from './ferramentas.mjs';
export const desc = 'As quatro curvas na mesma escala, cada uma com a equação dela: x² + y² = 4 é uma circunferência, x² + 4y² = 4 é uma elipse deitada, x² − 4y² = 4 é uma hipérbole com um ramo de cada lado, e x² − 4y = 0 é uma parábola que abre para cima.';
export const alturas = [390, 360, 330, 300, 270, 240];
const n = (x) => Math.round(x * 10) / 10;
export const desenho = (H) => {
  // cada quadro: na 1.ª linha, o nome e a equação; embaixo, a curva. u = pixels por unidade, igual nos quatro
  const alt = (H - 26) / 2, u = Math.min(30, (alt - 34) / 4.4), xs = [175, 465];
  const linha = (f, a, b) => { let d = ''; for (let i = 0; i <= 90; i++) { const [x, y] = f(a + (b - a) * i / 90); d += (i ? 'L' : 'M') + n(x) + ' ' + n(y); } return caminho(d, 'f-arco'); };
  const quadro = (i, nome, conta, faz, dy = 0) => {
    const cx = xs[i % 2], y0 = 2 + (alt + 20) * Math.floor(i / 2), cy = y0 + 32 + 2.2 * u, X = (x) => cx + x * u, Y = (y) => cy - (y - dy) * u;
    return seg(X(-4.4), Y(0), X(4.4), Y(0), 'f-ax') + seg(cx, cy - 2.2 * u, cx, cy + 2.2 * u, 'f-ax') + faz(X, Y)
      + texto(cx - 131, y0 + 18, nome, { c: 'm p', a: 'start', solto: true }) + texto(cx + 120, y0 + 18, conta, { a: 'end', solto: true });
  };
  const t = Math.acosh(4.4 / 2), volta = 2 * Math.PI;
  return quadro(0, 'circunferência', 'x² + y² = 4', (X, Y) => linha((k) => [X(2 * Math.cos(k)), Y(2 * Math.sin(k))], 0, volta))
    + quadro(1, 'elipse', 'x² + 4y² = 4', (X, Y) => linha((k) => [X(2 * Math.cos(k)), Y(Math.sin(k))], 0, volta))
    + quadro(2, 'hipérbole', 'x² − 4y² = 4', (X, Y) => [1, -1].map((s) => linha((k) => [X(s * 2 * Math.cosh(k)), Y(Math.sinh(k))], -t, t)).join(''))
    + quadro(3, 'parábola', 'x² − 4y = 0', (X, Y) => linha((x) => [X(x), Y(x * x / 4)], -4, 4), 2);
};
