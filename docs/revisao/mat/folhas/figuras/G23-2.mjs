import { texto, ponto, circulo, plano } from './ferramentas.mjs';
export const desc = 'Curva de x menos 1 ao quadrado vezes x menos 4. Em 1, raiz dupla, ela encosta no eixo x e volta. Em 4, raiz simples, ela atravessa o eixo.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const f = (x) => (x - 1) ** 2 * (x - 4), ey = (H - 70) / 10.4, y0 = 25 + 30 * Math.round((5 * ey + 8 - 25) / 30);
  const p = plano({ x0: 128, y0, ex: 76, ey, de: -0.9, ate: 5.1, baixo: -4.9, cima: (y0 - 8) / ey });
  let o = p.eixos + p.curva(f, -0.2, 4.7, 'f-c', 300) + circulo(p.X(1), p.Y(0), 8, 'f-b2') + ponto(p.X(4), p.Y(0), 'f-P', 8);
  o += texto(p.X(1), p.Y(0) - 48, 'raiz dupla: 1 e 1', { c: 'm cos', a: 'start', solto: true }).replace(`x="${p.X(1)}"`, `x="${p.X(0.4)}"`) + texto(p.X(0.4), p.Y(0) - 22, 'encosta e volta', { c: 'cos', a: 'start', solto: true });
  o += texto(p.X(4) + 16, p.Y(0) + 32, 'raiz simples: 4', { c: 'm p', a: 'start', solto: true }) + texto(p.X(4) + 16, p.Y(0) + 58, 'atravessa', { c: 'p', a: 'start', solto: true });
  return o + texto(320, Math.min(H - 6, p.Y(-4.9) + 38), '(x − 1)² · (x − 4) = 0', { c: 'm', solto: true });
};
