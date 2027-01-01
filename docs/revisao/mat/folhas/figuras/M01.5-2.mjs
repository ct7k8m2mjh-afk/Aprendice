import { texto, seg, ponto, ponta, pauta } from './ferramentas.mjs';
export const desc = 'Na reta, A vai de menos 1, que entra, até 3, que não entra. B vai de 1, que não entra, até 5, que entra. A interseção vai de 1 a 3, sem as pontas. A união vai de menos 1 a 5, com as pontas.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const g = H >= 390 ? 80 : H >= 360 ? 70 : H >= 330 ? 60 : H >= 270 ? 50 : 45, X = (v) => 176 + (v + 1) * 62, ys = [0, 1, 2, 3].map((i) => 34 + i * g), eixo = pauta(ys[3] + 38);
  let s = [-1, 1, 3, 5].map((v) => seg(X(v), ys[0], X(v), eixo, 'f-pj')).join('');
  const bola = (x, y, cheia, cor) => ponto(x, y, cheia ? 'f-P' : 'f-esp', 8).replace('<circle ', `<circle style="${cheia ? 'fill' : 'stroke-width:3;stroke'}:var(--lv-${cor})" `);
  [['A', -1, 1, 3, 0, 'sen'], ['B', 1, 0, 5, 1, 'sen'], ['A ∩ B', 1, 0, 3, 0, 'cos'], ['A ∪ B', -1, 1, 5, 1, 'cos']].forEach(([n, a, ca, b, cb, cor], i) => {
    s += texto(60, ys[i] + 7, n, { c: 'm ' + cor, a: 'start', solto: true }) + seg(X(a), ys[i], X(b), ys[i], 'f-' + cor) + bola(X(a), ys[i], ca, cor) + bola(X(b), ys[i], cb, cor);
  });
  s += seg(X(-1) - 34, eixo, X(5) + 34, eixo, 'f-ax') + ponta(X(5) + 34, eixo, 0, 'f-setax');
  for (let v = -1; v <= 5; v++) s += seg(X(v), eixo - 5, X(v), eixo + 5, 'f-ax') + texto(X(v), eixo + 28, String(v).replace('-', '−'), { c: v % 2 ? 'm' : 'l' });
  return s;
};
