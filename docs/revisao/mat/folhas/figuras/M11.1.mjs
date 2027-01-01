/**
 * Prismas: o prisma de base triangular (3, 4, 5) e altura 6, fechado e aberto.
 * Este arquivo também guarda as peças de sólidos usadas pelos outros tópicos de geometria espacial (M11.x, G17 e G18):
 * todos na mesma perspectiva cavaleira (fundo a 40°, com metade do tamanho) e com a mesma abertura de elipse.
 */
import { texto, seg, area, areaLivre, caminho, circulo } from './ferramentas.mjs';

const n1 = (x) => (Math.round(x * 10) / 10).toString();
const G = 40 * Math.PI / 180;
export const KX = 0.5 * Math.cos(G), KY = 0.5 * Math.sin(G);
/** perspectiva cavaleira: x para a direita, y para o fundo, z para cima; (ox, oy) é a origem na tela e s, os px por unidade */
export const cav = (ox, oy, s) => (x, y, z = 0) => [ox + s * (x + KX * y), oy - s * (z + KY * y)];
/** linha quebrada pelos pontos (fecha = volta ao começo) */
export const lin = (pts, c = 'f-r', fecha = false) => caminho('M' + pts.map(([x, y]) => n1(x) + ' ' + n1(y)).join('L') + (fecha ? 'Z' : ''), c);
/** segmento entre dois pontos já projetados */
export const lig = (a, b, c = 'f-r') => seg(a[0], a[1], b[0], b[1], c);
/** ponto no meio (ou na fração t) entre dois pontos */
export const meio = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** ângulo de 90° em perspectiva: vértice v e direções u, w (vetores 3D unitários), lado l na unidade do desenho */
export const reto3 = (P, v, u, w, l) => { const s = (k, m) => P(v[0] + l * (k * u[0] + m * w[0]), v[1] + l * (k * u[1] + m * w[1]), v[2] + l * (k * u[2] + m * w[2])); return `<g style="stroke-width:1.8">${lin([s(1, 0), s(1, 1), s(0, 1)]).replace('fill:none', 'fill:none;stroke-width:1.8')}</g>`; };
/** texto com raiz: tx(x, y, ['a√', '2']) põe a barra em cima do que está dentro da raiz; índice embaixo com {sub:'base'} */
export const tx = (x, y, partes, op = {}) => {
  let i = 0;
  const marca = partes.map(() => '\u0001' + (i++) + '\u0002').join('');
  return texto(x, y, marca, op).replace(/\u0001(\d+)\u0002/g, (_, k) => {
    const p = partes[+k];
    if (typeof p === 'string') return p;
    if (p.r) return `<tspan style="font-size:1.32em">√</tspan><tspan dx="-1.6" text-decoration="overline">${p.r}</tspan>`; // a perna do √ sobe até a barra e encosta nela
    if (p.sub) return `<tspan dy="5" style="font-size:.7em">${p.sub}</tspan><tspan dy="-5">\u200a</tspan>`;
    return '';
  });
};
/** poliedro convexo: vértices 3D, faces (índices, em qualquer sentido); as arestas de trás saem tracejadas */
export const poliedro = (P, V, F, { cor = 'f-tri', visao = [KX, -1, KY], traco = 'f-r' } = {}) => {
  const c = V.reduce((a, v) => a.map((x, i) => x + v[i] / V.length), [0, 0, 0]), dif = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const vis = F.map((f) => { let n = cruz(dif(V[f[1]], V[f[0]]), dif(V[f[2]], V[f[0]])); if (dot(n, dif(V[f[0]], c)) < 0) n = n.map((x) => -x); return dot(n, visao) > 1e-9; });
  const ar = new Map();
  F.forEach((f, k) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], q = a < b ? a + '-' + b : b + '-' + a; ar.set(q, (ar.get(q) || false) || vis[k]); }));
  const p = V.map((v) => P(...v)); let fundo = '', tras = '', frente = '';
  F.forEach((f, k) => { if (vis[k] && cor) fundo += area(f.map((i) => p[i]), cor); });
  for (const [q, v] of ar) { const [a, b] = q.split('-').map(Number); if (v) frente += lig(p[a], p[b], traco); else tras += lig(p[a], p[b], 'f-pj'); }
  return { fundo, tras, frente, tudo: fundo + tras + frente, p };
};
/** caixa a × b × c com o canto da frente, embaixo, à esquerda em (0, 0, 0) */
export const caixa = (P, a, b, c, op) => poliedro(P, [[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0], [0, 0, c], [a, 0, c], [a, b, c], [0, b, c]], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], op);
/** abertura das elipses (círculo deitado visto de lado): altura dividida pela largura */
export const EL = 0.27;
const meiaEl = (x, y, rx, ry, cima, c) => caminho(`M${n1(x - rx)} ${n1(y)}A${n1(rx)} ${n1(ry)} 0 0 ${cima ? 1 : 0} ${n1(x + rx)} ${n1(y)}`, c);
/** círculo deitado: a metade da frente cheia e a de trás tracejada (inteiro = as duas cheias) */
export const roda = (x, y, rx, { inteiro = false, c = 'f-c', ry = rx * EL } = {}) => meiaEl(x, y, rx, ry, true, inteiro ? c : 'f-pj') + meiaEl(x, y, rx, ry, false, c);
export const rodaCheia = (x, y, rx, c = 'f-tri', ry = rx * EL) => areaLivre(`M${n1(x - rx)} ${n1(y)}A${n1(rx)} ${n1(ry)} 0 1 1 ${n1(x + rx)} ${n1(y)}A${n1(rx)} ${n1(ry)} 0 1 1 ${n1(x - rx)} ${n1(y)}Z`, c);
/** cilindro em pé: base em (x, y), raio rx e altura h em px */
export const cilindro = (x, y, rx, h, { cor = 'f-tri', base = '', topo = '', c = 'f-r' } = {}) => {
  const ry = rx * EL, cc = c === 'f-r' ? 'f-c' : c;
  return (cor ? areaLivre(`M${n1(x - rx)} ${n1(y - h)}A${n1(rx)} ${n1(ry)} 0 0 1 ${n1(x + rx)} ${n1(y - h)}V${n1(y)}A${n1(rx)} ${n1(ry)} 0 0 1 ${n1(x - rx)} ${n1(y)}Z`, cor) : '') + (base ? rodaCheia(x, y, rx, base) : '') + (topo ? rodaCheia(x, y - h, rx, topo) : '')
    + roda(x, y, rx, { c: cc }) + roda(x, y - h, rx, { inteiro: true, c: cc }) + seg(x - rx, y, x - rx, y - h, c) + seg(x + rx, y, x + rx, y - h, c);
};
/** onde a lateral do cone encosta na elipse da base (a reta que sai do vértice é tangente a ela) */
export const encosta = (rx, h) => { const ry = rx * EL; return [rx * Math.sqrt(1 - (ry / h) ** 2), ry * ry / h]; };
/** cone em pé: base em (x, y), raio rx e altura h em px; `inverso` põe o vértice embaixo */
export const cone = (x, y, rx, h, { cor = 'f-tri', base = '', c = 'f-r' } = {}) => {
  const ry = rx * EL, [tx0, ty] = encosta(rx, h), L = [x - tx0, y - ty], R = [x + tx0, y - ty], cc = c === 'f-r' ? 'f-c' : c;
  const frente = `A${n1(rx)} ${n1(ry)} 0 1 0 ${n1(R[0])} ${n1(R[1])}`, tras = `A${n1(rx)} ${n1(ry)} 0 0 1 ${n1(R[0])} ${n1(R[1])}`;
  return (cor ? areaLivre(`M${n1(x)} ${n1(y - h)}L${n1(L[0])} ${n1(L[1])}${frente}Z`, cor) : '') + (base ? rodaCheia(x, y, rx, base) : '')
    + caminho(`M${n1(L[0])} ${n1(L[1])}${tras}`, 'f-pj') + caminho(`M${n1(L[0])} ${n1(L[1])}${frente}`, cc) + seg(x, y - h, L[0], L[1], c) + seg(x, y - h, R[0], R[1], c);
};
export const esfera = (x, y, R, { cor = 'f-tri', roda: r = true } = {}) => (cor ? areaLivre(`M${n1(x - R)} ${n1(y)}a${n1(R)} ${n1(R)} 0 1 1 ${n1(2 * R)} 0a${n1(R)} ${n1(R)} 0 1 1 ${n1(-2 * R)} 0Z`, cor) : '') + (r ? roda(x, y, R) : '') + circulo(x, y, R);

/* ---------------------------------------------------------------- a figura desta página */
export const desc = 'Prisma de base triangular com lados 3, 4 e 5 e altura 6, cortado em 6 camadas de 1 centímetro; cada camada tem 6 centímetros cúbicos. Ao lado, o mesmo prisma aberto: um retângulo com as três faces laterais e, presas nele, as duas bases iguais.';
export const alturas = [330, 270];
export const desenho = (H) => {
  const g = H >= 330, u = 20, s = g ? 36 : 32, yb = g ? 295 : 257, P = cav(g ? 106 : 104, yb, s);
  const b = [[0, 0], [2.4, 3.2], [-2.4, 1.8]], h = 6, V = [...b.map(([x, y]) => [x, y, 0]), ...b.map(([x, y]) => [x, y, h])];
  const pr = poliedro(P, V, [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]], { cor: 'f-q' }), p = pr.p;
  // as 6 camadas de 1 cm: a de baixo pintada, com o volume dela (base de 6 cm², 1 cm de altura)
  const volta = (z) => [P(b[2][0], b[2][1], z), P(b[0][0], b[0][1], z), P(b[1][0], b[1][1], z)], camada = [...volta(0), ...volta(1).reverse()];
  let o = pr.fundo + area([p[3], p[4], p[5]], 'f-tc') + area(camada, 'f-b2').replace('/>', ' style="opacity:.34"/>') + pr.tras + [1, 2, 3, 4, 5].map((z) => lin(volta(z)).replace('fill:none', 'fill:none;stroke-width:1.3')).join('') + pr.frente;
  o += reto3(P, [0, 0, h], [.6, .8, 0], [-.6 * 4 / 3, .6, 0], .5);
  const m1 = meio(p[0], p[1]), m2 = meio(p[0], p[2]);
  o += texto(m1[0] + 14, m1[1] + 26, '4', { solto: true }) + texto(m2[0] - 12, m2[1] + 24, '3', { solto: true }) + texto(p[4][0] + 12, yb - 118, 'h = 6', { a: 'start', c: 'm' });
  o += texto(p[1][0] + 12, yb - 28, '1 camada:', { a: 'start', c: 'cos' }) + texto(p[1][0] + 12, yb + 2, '6 cm³', { a: 'start', c: 'cos' });
  o += texto(p[3][0] - 14, Math.min(p[4][1], p[5][1]) - 10, 'base', { c: 'm cos', solto: true });
  // aberto: 3 | 4 | 5, com as bases presas no lado 4
  const x0 = 344, x1 = x0 + 3 * u, x2 = x0 + 7 * u, x3 = x0 + 12 * u, ya = g ? 115 : 85, yc = ya + 6 * u;
  o += area([[x0, ya], [x3, ya], [x3, yc], [x0, yc]], 'f-tri') + area([[x1, ya], [x2, ya], [x1, ya - 3 * u]], 'f-tc') + area([[x1, yc], [x2, yc], [x1, yc + 3 * u]], 'f-tc');
  o += lin([[x0, ya], [x3, ya], [x3, yc], [x0, yc]], 'f-r', true) + seg(x1, ya, x1, yc) + seg(x2, ya, x2, yc) + lin([[x1, ya], [x1, ya - 3 * u], [x2, ya]]) + lin([[x1, yc], [x1, yc + 3 * u], [x2, yc]]);
  const T = (x, y, q, c) => texto(x, y, q, { c });
  o += [[x0 + 30, '3'], [x1 + 40, '4'], [x2 + 50, '5']].map(([x, q]) => texto(x, yc - 9, q, { c: 'semh', solto: true })).join('') + T(x0 + 30, ya + 58, 'lado', 'p semh') + T(x1 + 40, ya + 58, 'lado', 'p semh') + T(x2 + 50, ya + 58, 'lado', 'p semh') + T(x3 + 14, ya + 58, '6', '');
  o += texto(x1 + 62, ya - 32, 'base', { c: 'm cos', a: 'start' }) + texto(x1 + 62, yc + 58, 'base', { c: 'm cos', a: 'start' });
  return o;
};
