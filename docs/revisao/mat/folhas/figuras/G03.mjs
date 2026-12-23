import { texto, seg, ponto, ponta } from './ferramentas.mjs';
export const desc = 'Três retas numéricas. Em x + 2 = 5, só o ponto 3 serve. Em 2 vezes (x + 3) = 2x + 6, a reta inteira serve. Em x + 5 = x, nenhum ponto serve.';
export const alturas = [360, 330, 300, 270, 240];
export const desenho = (H) => {
  const p = H >= 330 ? 105 : H >= 300 ? 90 : 75, y0 = H >= 360 ? 85 : 55, x0 = 60, e = 46, X = (k) => x0 + 24 + (k + 1) * e, x1 = X(6) + 26;
  const reta = (j, tit, tag, c, cheia, pt) => { const y = y0 + j * p; let o = seg(x0, y, x1, y, 'f-ax') + ponta(x1, y, 0, 'f-setax');
    if (cheia) o += seg(x0, y, x1 - 4, y, 'f-sen');
    for (let k = -1; k <= 6; k++) o += seg(X(k), y - 5, X(k), y + 5, 'f-ax') + texto(X(k), y + 27, String(k).replace('-', '−'), { c: pt === k ? 'm p' : 'l', solto: true });
    if (pt !== undefined) o += ponto(X(pt), y, 'f-P', 9);
    return o + texto(x0, y - 17, tit, { c: 'm', a: 'start', solto: true }) + texto(x1 + 22, y + 7, tag, { c: 'm ' + c, a: 'start', solto: true }); };
  return reta(0, 'x + 2 = 5', 'só x = 3', 'p', false, 3) + reta(1, '2 · (x + 3) = 2x + 6', 'qualquer x', 'p', true) + reta(2, 'x + 5 = x', 'nenhum x', 'l', false);
};
