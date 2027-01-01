import { texto, seg, circulo, PA, pauta } from './ferramentas.mjs';
export const desc = 'Três retas numeradas de 0 a 10. Para existir, x > 1. Pela conta, x < 9. As duas condições juntas: x entre 1 e 9.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const x0 = 60, u = 50, X = (v) => x0 + u * v, passo = H >= 330 ? 90 : H >= 300 ? 90 : 75, y1 = H >= 330 ? 85 : H >= 270 ? 55 : 50;
  const linha = (y, a, b, cor, pinta) => {
    let o = seg(X(-0.3), y, X(10.6), y, 'f-ax');
    for (let v = 0; v <= 10; v++) o += seg(X(v), y - 4, X(v), y + 4, 'f-ax');
    const fa = a === null ? X(-0.3) + 12 : X(a), fb = b === null ? X(10.6) - 12 : X(b);
    o += seg(fa, y, fb, y, cor);
    if (a === null) o += `<polygon class="${pinta}" points="${fa - 14},${y} ${fa + 2},${y - 9} ${fa + 2},${y + 9}"/>`;
    if (b === null) o += `<polygon class="${pinta}" points="${fb + 14},${y} ${fb - 2},${y - 9} ${fb - 2},${y + 9}"/>`;
    for (const v of [a, b]) if (v !== null) o += circulo(X(v), y, 7, 'f-esp') + texto(X(v), y + 28, v, { c: 'm', solto: true });
    return o;
  };
  const ys = [0, 1, 2].map((i) => y1 + i * passo);
  return linha(ys[0], 1, null, 'f-sen', 'f-b1') + texto(320, ys[0] - 17, 'para o logaritmo existir: x > 1', { c: 'm p', solto: true })
    + linha(ys[1], null, 9, 'f-cos', 'f-b2') + texto(320, ys[1] - 17, 'pela conta: x < 9', { c: 'm cos', solto: true })
    + seg(X(1), ys[0] + 34, X(1), ys[2] - 8, 'f-pj') + seg(X(9), ys[1] + 34, X(9), ys[2] - 8, 'f-pj')
    + linha(ys[2], 1, 9, 'f-c', '').replace('class="f-c"', 'class="f-c" style="stroke-width:6"') + texto(320, ys[2] - 17, 'os dois juntos: 1 < x < 9', { c: 'm', solto: true });
};
