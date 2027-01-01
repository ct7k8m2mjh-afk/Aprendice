import { texto, ret, seg, ponta, caminho } from './ferramentas.mjs';
export const desc = 'Duas frases ligadas à conta. Um número mais o seguinte é igual a 15: x + (x + 1) = 15, na mesma ordem da frase. Ana tem 5 a mais que Bia: A = B + 5. Aqui as linhas se cruzam: na frase, o 5 vem antes de Bia; na conta, ele vem depois do B.';
export const alturas = [330, 300, 270];
const FAIXA = ['f-tri', 'f-tc', 'f-b0'], COR = ['p', 'cos', ''];
const caixinha = (x, y, w, frase, cor) => ret(x, y + 1, w, 28, FAIXA[cor], 7) + texto(x + w / 2, y + 22, frase, { c: 'semh', solto: true });
/** frase que se traduz na ordem em que se lê */
const linha = (y, ps, vao) => {
  let x = 44, o = '';
  ps.forEach(([frase, conta, w, cor = 0]) => {
    const m = x + w / 2;
    o += caixinha(x, y, w, frase, cor) + seg(m, y + 32, m, y + 30 + vao - 12, 'f-ax') + ponta(m, y + 30 + vao - 12, -90, 'f-setax') + texto(m, y + 30 + vao + 28, conta, { c: 'm ' + COR[cor] });
    x += w + 12;
  });
  return o;
};
/** comparação: a ordem da conta não é a da frase, e as duas linhas que trocam de lugar se cruzam (como na figura do logaritmo) */
const cruzada = (y, vao) => {
  const c = [[44, 60, 'Ana', 0], [116, 60, 'tem', 2], [188, 142, '5 a mais que', 1], [342, 60, 'Bia', 0]], yb = y + 30 + vao, meio = (i) => c[i][0] + c[i][1] / 2;
  const desce = (x) => seg(x, y + 32, x, yb - 2, 'f-ax') + ponta(x, yb - 2, -90, 'f-setax');
  const curva = (a, b, k) => caminho(`M${a} ${y + 32}C${a} ${y + 32 + vao * .62} ${b} ${yb - vao * .62} ${b} ${yb + 2}`, k).replace('style="fill:none"', 'style="fill:none;stroke-width:3"');
  const xB = 214, x5 = 292;
  return c.map(([x, w, f, k]) => caixinha(x, y, w, f, k)).join('') + desce(meio(0)) + desce(meio(1)) + curva(meio(3), xB, 'f-arco') + curva(meio(2), x5, 'f-cos')
    + texto(meio(0), yb + 28, 'A', { c: 'm p' }) + texto(meio(1), yb + 28, '=', { c: 'm' }) + texto(xB, yb + 28, 'B', { c: 'm p' }) + texto(x5, yb + 28, '+ 5', { c: 'm cos' })
    + texto(424, y + 52, 'O + 5 vai com quem', { a: 'start' }) + texto(424, y + 82, 'vem depois do “que”.', { a: 'start' });
};
export const desenho = (H) => linha(25, [['um número', 'x', 112], ['mais', '+', 64, 1], ['o seguinte', '(x + 1)', 116], ['é igual a', '=', 96, 2], ['15', '15', 60]], 30) + cruzada(H >= 330 ? 175 : H >= 300 ? 175 : 145, H >= 330 ? 60 : 30);
