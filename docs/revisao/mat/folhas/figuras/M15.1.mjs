import { texto, seg, ret } from './ferramentas.mjs';
/* Peças de matriz, usadas também nas figuras de M12.1, M12.5, G12, G25, M15.x, G26 e G27. */
/**
 * Matriz (tipo 'm', com colchetes) ou determinante (tipo 'd', com barras). x, y = canto de cima à esquerda; cw, ch = largura
 * e altura de cada casa; cor(i, j) = classes do número; fundo(i, j) = classe da área atrás da casa. Devolve o desenho e as
 * medidas: X(j) e Y(i) são o meio da casa, `dir` é a borda direita e `meio` é a altura do meio.
 */
export const matriz = ({ x, y, lin, cw = 46, ch = 45, tipo = 'm', cor = () => '', fundo = () => '', fs = 21 }) => {
  const n = lin.length, c = lin[0].length, w = c * cw + 20, h = n * ch, X = (j) => x + 10 + cw * (j + 0.5), Y = (i) => y + ch * (i + 0.5);
  let s = '';
  lin.forEach((l, i) => l.forEach((_, j) => { const k = fundo(i, j); if (k) s += ret(X(j) - cw / 2, Y(i) - ch / 2, cw, ch, k, 0); }));
  const g = tipo === 'm' ? 9 : 0, lado = (a, d) => seg(a, y, a, y + h) + (g ? seg(a, y, a + d * g, y) + seg(a, y + h, a + d * g, y + h) : '');
  if (tipo) s += lado(x, 1) + lado(x + w, -1);
  lin.forEach((l, i) => l.forEach((v, j) => { if (v === '') return; const t = texto(X(j), Y(i) + fs * 0.34, v, { c: 'm semh ' + cor(i, j), solto: true }); s += fs === 21 ? t : t.replace('<text ', `<text style="font-size:${fs}px" `); }));
  return { svg: s, X, Y, w, h, dir: x + w, meio: y + h / 2 };
};
/** sinal ou nome no meio da altura `y` ("=", "·", "+") */
export const op = (x, y, s, c = 'm') => texto(x, y + 7, s, { c, solto: true });
/**
 * Regra de Sarrus: as duas primeiras colunas repetidas em cinza, as diagonais que descem em azul e as que sobem em terracota,
 * cada uma apontando para o produto dela. x, y = meio da primeira casa.
 */
export const sarrus = ({ x, y, M, desce, sobe, cw = 46, ch = 60, nomes = [], fs = 21 }) => {
  const X = (j) => x + j * cw, Y = (i) => y + i * ch;
  const diag = (j, up) => { const s = up ? -1 : 1, y0 = up ? Y(2) : Y(0), at = (t) => [X(j) + cw * t, y0 + ch * s * t], [a, b] = [at(-0.24), at(2.42)]; return seg(...a, ...b, up ? 'f-cos' : 'f-sen').replace('<line ', '<line style="stroke-width:2.4" '); };
  const T = (a, b, s, c) => texto(a, b + (fs - 21) / 3, s, { c, solto: true }).replace('<text ', fs === 21 ? '<text ' : `<text style="font-size:${fs}px" `);
  return [0, 1, 2].map((j) => diag(j, true) + diag(j, false)).join('')
    + seg(X(0) - cw * 0.52, Y(0) - ch * 0.44, X(0) - cw * 0.52, Y(2) + ch * 0.44) + seg(X(2) + cw / 2, Y(0) - ch * 0.44, X(2) + cw / 2, Y(2) + ch * 0.44)
    + M.map((l, i) => [...l, l[0], l[1]].map((v, j) => T(X(j), Y(i) + 7, v, j > 2 ? 'm l' : 'm')).join('') + (nomes[i] ? texto(X(0) - 38, Y(i) + 7, nomes[i], { c: 'l', solto: true }) : '')).join('')
    + sobe.map((v, j) => T(X(j) + cw * 2.64, Y(0) - ch * 0.64, v, 'm cos')).join('') + desce.map((v, j) => T(X(j) + cw * 2.64, Y(2) + ch * 0.64 + 14, v, 'm sen')).join('');
};
export const desc = 'Matriz de 2 linhas e 3 colunas. A linha 2 e a coluna 3 estão pintadas e se cruzam no número 3, que é o elemento a, 2, 3.';
export const alturas = [360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const ch = Math.min(96, (H - 60) / 2.6), cw = 104, y = (H - 2 * ch - 42) / 2 + 42, m = matriz({ x: 172, y, lin: [[2, 0, 5], [1, 4, 3]], cw, ch, fs: 32, fundo: (i, j) => (i === 1 && j === 2 ? 'f-b1' : i === 1 ? 'f-tri' : j === 2 ? 'f-tc' : '') });
  return m.svg.replace(/<text style="font-size:32px"( class="[^"]*"[^>]*>3<)/, '<text style="font-size:36px;fill:var(--folha)"$1')
    + [0, 1, 2].map((j) => texto(m.X(j), y - 20, 'coluna ' + (j + 1), { c: j === 2 ? 'm cos' : '', solto: true })).join('') + [0, 1].map((i) => texto(156, m.Y(i) + 7, 'linha ' + (i + 1), { c: i ? 'm sen' : '', a: 'end', solto: true })).join('')
    + texto(m.dir + 18, m.Y(1) + 7, 'a', { c: 'm p', a: 'start', solto: true }).replace('</text>', '<tspan dy="5" style="font-size:.7em">23</tspan><tspan dy="-5"> = 3</tspan></text>');
};
