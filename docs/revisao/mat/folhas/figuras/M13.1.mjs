import { texto, seg, ponto } from './ferramentas.mjs';
export const desc = 'Árvore de escolhas: 3 camisas, cada uma com 2 calças, cada calça com 2 sapatos. No fim há 12 pontas, ou seja, 12 jeitos de se vestir.';
export const alturas = [390, 330, 300];
export const desenho = (H) => {
  const X = [84, 220, 356, 492], topo = 42, e = (H - 60 - topo) / 12, y3 = (i) => topo + e * (i + .5), y2 = (i) => (y3(2 * i) + y3(2 * i + 1)) / 2, y1 = (i) => (y2(2 * i) + y2(2 * i + 1)) / 2, y0 = y1(1);
  // o caminho pintado: 2.ª camisa, 1.ª calça, 2.º sapato
  const sim = [1, 2, 5]; let linhas = '', azul = '', pontos = '';
  const liga = (n, i, xa, ya, xb, yb) => { if (sim[n] === i) azul += seg(xa, ya, xb, yb, 'f-arco'); else linhas += seg(xa, ya, xb, yb, 'f-ax'); };
  for (let i = 0; i < 3; i++) { liga(0, i, X[0], y0, X[1], y1(i)); pontos += ponto(X[1], y1(i), i === sim[0] ? 'f-P' : 'f-A', 6); }
  for (let i = 0; i < 6; i++) { liga(1, i, X[1], y1(i >> 1), X[2], y2(i)); pontos += ponto(X[2], y2(i), i === sim[1] ? 'f-P' : 'f-A', 6); }
  for (let i = 0; i < 12; i++) { liga(2, i, X[2], y2(i >> 1), X[3], y3(i)); pontos += ponto(X[3], y3(i), i === sim[2] ? 'f-P' : 'f-A', 5); }
  const nomes = texto(X[1], 23, '3 camisas', { c: 'm' }) + texto(X[2], 23, '2 calças', { c: 'm' }) + texto(X[3], 23, '2 sapatos', { c: 'm' });
  return linhas + azul + ponto(X[0], y0, 'f-esp', 7) + pontos + nomes + texto(X[3] + 18, y3(5) + 6, '1 jeito', { c: 'p', a: 'start', solto: true }) + texto(320, H - 7, '3 · 2 · 2 = 12 jeitos', { c: 'm p' });
};
