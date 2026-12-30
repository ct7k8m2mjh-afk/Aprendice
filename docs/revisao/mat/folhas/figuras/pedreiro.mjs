/**
 * O PEDREIRO QUE ANDA (dono, 30/12/2026: "voce precisa fazer as pessoas trocarem de lugar na fila e seguir a realidade"). O tronco com a
 * cabeça é ilustração (muro/tronco1 a 6); pernas e braços são riscados no mesmo traço, para dobrarem no joelho e no cotovelo: o pé que está
 * no chão não desliza e a mão fica no que ela segura. Tudo em px do desenho, com a pessoa virada para a direita; `vira` = -1 a põe para trás.
 */
import { ilustra } from './ilustra.mjs';
/** o tronco: tamanho, o quadril e o ombro na imagem; a altura e a largura do quadril; a grossura da perna; as cores */
export const PESSOAS = [
  { w: 24.25, h: 54.5, hx: 12.01, hy: 50.55, ox: 11.6, oy: 27.6, L: 38.9, larg: 15.63, e: 8.8, pele: '#905a43', bota: '#8e5c34', manga: '#549962', calca: '#a46c47', sombra: '#80523a' },
  { w: 23.25, h: 59.5, hx: 10.99, hy: 54.96, ox: 9.2, oy: 30, L: 38.1, larg: 16.96, e: 9.4, pele: '#f5b692', bota: '#4a4746', manga: '#4c80ba', calca: '#3e72ab', sombra: '#2f5988' },
  { w: 22.75, h: 53.75, hx: 10.68, hy: 49.57, ox: 10.6, oy: 27.4, L: 38.9, larg: 15.35, e: 8.6, pele: '#de9467', bota: '#d59753', manga: '#fece36', calca: '#50915e', sombra: '#3b724b' },
  { w: 23.5, h: 59.75, hx: 11.73, hy: 55.31, ox: 9.8, oy: 30, L: 38.9, larg: 17.03, e: 9.6, pele: '#88553f', bota: '#503b30', manga: '#c9c7cd', calca: '#3f73ab', sombra: '#305a88' },
  { w: 21.75, h: 53.5, hx: 9.7, hy: 49.36, ox: 9.3, oy: 26.8, L: 38.9, larg: 15.49, e: 8.6, pele: '#f8bfa1', bota: '#807c77', manga: '#4298a0', calca: '#a46c47', sombra: '#80523a' },
  { w: 23.5, h: 58.5, hx: 11.62, hy: 54.05, ox: 9.6, oy: 29.2, L: 37.5, larg: 18.64, e: 9.8, pele: '#be7b54', bota: '#d59753', manga: '#cd4c45', calca: '#3e72ab', sombra: '#2f5988' },
];
const TINTA = '#301c16', FIO = 'rgba(252,250,245,.62)', RAD = Math.PI / 180;
const n1 = (v) => (Math.round(v * 10) / 10).toString(), lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = (p) => p * p * (3 - 2 * p);
/** a junta (joelho ou cotovelo) entre A e B, com os dois ossos a e b; `lado` diz para onde ela dobra */
const junta = ([x, y], [u, v], a, b, lado) => { const D = Math.hypot(u - x, v - y) || 0.01, d = Math.min(a + b - 0.05, Math.max(Math.abs(a - b) + 0.05, D)), k = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - k * k)), ex = (u - x) / D, ey = (v - y) / D; return [x + ex * k * (D / d > 1 ? D / d : 1) - ey * h * lado, y + ey * k * (D / d > 1 ? D / d : 1) + ex * h * lado]; };
/** onde está um pé: `u` conta os passos; ele fica parado no chão 0,6 do ciclo e vai para a frente no resto */
const pe = (u, d, alto) => { const p = u - 2 * Math.round(u / 2); if (Math.abs(p) <= 0.6) return { x: -p * d, y: 0, g: p > 0.35 ? (p - 0.35) * 70 * lim(alto) : 0 }; const q = p > 0 ? (p - 0.6) / 0.8 : (p + 1.4) / 0.8; return { x: d * (-0.6 + 1.2 * suave(q)), y: alto * 6.5 * Math.sin(Math.PI * q), g: lim(alto) * (17.5 * (1 - q) + 26 * Math.sin(Math.PI * q) * (1 - q) - 12 * q * Math.sin(Math.PI * q)) }; };
/**
 * O desenho de uma pessoa: { atras, frente }: o bloco que ela segura entra entre os dois.
 *   x, y  o meio do corpo e a linha da sola · vira de 1 a -1 · passo (contagem) · d (tamanho do passo) · alto (0 parado, 1 andando)
 *   desce  quanto o quadril abaixa · inclina  graus para a frente · mao, maoTras  [x, y] de cada mão, de frente para a direita e contados do meio do corpo e do chão; sem elas, os braços balançam
 *   esc  o tamanho (1 = 92 px de altura)
 *   colher  { g }: a colher de pedreiro na mão da frente, com o ângulo
 */
/** o jeito do traço, um só para todos: quem desenha a gente a põe dentro deste grupo */
export const emGrupo = (svg) => `<g style="fill:none;stroke-linecap:round;stroke-linejoin:round">${svg}</g>`;
export const pedreiro = (i, { x, y, vira = 1, passo = 0, d = 25, alto = 0, desce = 0, inclina = 0, mao, maoTras, colher, aberta = 0, esc = 1 }) => {
  const P = PESSOAS[i], X = (v) => n1(x + v * vira * esc), Y = (v) => n1(y + v * esc), pt = ([a, b]) => `${X(a)} ${Y(b)}`, linha = (...p) => 'M' + p.map(pt).join('L');
  const osso = (P.L - 6) / 2 + 0.04, A = pe(passo, d, alto), B = pe(passo + 1, d, alto), folga = 1.6 * (1 - lim(alto));
  A.x -= folga; B.x += folga + 1;
  const cai = Math.max(0, ...[A, B].map((f) => (f.y > 0.5 ? 0 : P.L - 6 - Math.sqrt(Math.max(1, (2 * osso) ** 2 - f.x ** 2)) - Math.sin(f.g * RAD) * 7))), hip = [0, -P.L + Math.max(desce, cai)];
  const perna = (f, cor, sombra) => {
    const g = f.g * RAD, c = Math.cos(g), s = Math.sin(g), bola = [f.x + 6, -f.y], gira = (a, b) => [bola[0] + (a - 6) * c - b * s, bola[1] + (a - 6) * s + b * c], tor = gira(0, -6), J = junta(hip, tor, osso, osso, -1), fim = [J[0] + (tor[0] - J[0]) * 0.72, J[1] + (tor[1] - J[1]) * 0.72];
    const bota = `M${[[-4, -11], [3.6, -11], [4, -6.6], [8.6, -5.4], [10.4, -2.8], [10.4, 0], [-4.6, 0]].map(([a, b]) => pt(gira(a, b))).join('L')}Z`, cano = linha(hip, J, fim), tr = (p) => [p[0] - P.e * 0.27, p[1]];
    return { halo: cano, bota, svg: `<path d="${bota}" style="fill:${P.bota};stroke:${TINTA};stroke-width:1.3"/><path d="${cano}" ${T(TINTA, P.e + 2.5)}/><path d="${cano}" ${T(cor, P.e)}/>` + (sombra ? `<path d="${linha(tr(hip), tr(J), tr(fim))}" ${T(sombra, P.e * 0.42)}/>` : '') };
  };
  const T = (cor, w) => `style="stroke:${cor};stroke-width:${n1(w * esc)}"`;
  const inc = inclina * RAD, ov = [P.ox - P.hx, P.oy - P.hy], O = [hip[0] + ov[0] * Math.cos(inc) - ov[1] * Math.sin(inc), hip[1] + ov[0] * Math.sin(inc) + ov[1] * Math.cos(inc)];
  const solta = (f) => { const a = (-f.x / Math.max(8, 0.6 * d)) * 26 * lim(alto) * RAD + 0.06; return [O[0] + Math.sin(a) * 22.5, O[1] + Math.cos(a) * 22.5]; };
  const braco = (m, dx) => {
    const Q = [O[0] + dx, O[1]], a = 12.4, b = 12.2, D = Math.hypot(m[0] - Q[0], m[1] - Q[1]), k = Math.min(1, (a + b) / D), M = [Q[0] + (m[0] - Q[0]) * k, Q[1] + (m[1] - Q[1]) * k], J = junta(Q, M, a, b, 1), meio = [Q[0] + (J[0] - Q[0]) * 0.72, Q[1] + (J[1] - Q[1]) * 0.72], t = linha(Q, J, M), c = linha(Q, meio), punho = linha(M, [M[0] + 0.1, M[1]]);
    return { halo: t, M, svg: `<path d="${t}" ${T(TINTA, 7.6)}/><path d="${punho}" ${T(TINTA, 8)}/><path d="${c}" ${T(TINTA, 10)}/><path d="${t}" ${T(P.pele, 5.2)}/><path d="${punho}" ${T(P.pele, 5.6)}/><path d="${c}" ${T(P.manga, 7.6)}/>` };
  };
  const longe = perna(B, P.sombra), perto = perna(A, P.calca, P.sombra), bT = braco(maoTras || solta(A), 1.5), bF = braco(mao || solta(B), 0);
  const halo = `<path d="${longe.halo + perto.halo}" ${T(FIO, P.e + 4.4)}/><path d="${longe.bota + perto.bota}" ${T(FIO, 3.4)}/><path d="${bT.halo + bF.halo}" ${T(FIO, 9.6)}/>`;
  // a colher fica no cinto, atrás do quadril; quando ele a usa, vai para a mão
  const col = (() => { const g = (colher ? colher.g : 100 + inclina * 0.6) * RAD, c = colher ? bF.M : [hip[0] - P.larg / 2 + 1.5, hip[1] - 1], R = (a, b) => pt([c[0] + a * Math.cos(g) - b * Math.sin(g), c[1] + a * Math.sin(g) + b * Math.cos(g)]); return `<path d="M${R(-3, 0)}L${R(5, 0)}" ${T(TINTA, 3.6)}/><path d="M${R(-3, 0)}L${R(4, 0)}" ${T('#a8703f', 1.8)}/><path d="M${R(5, -3.6)}L${R(15, 0)}L${R(5, 3.6)}Z" style="fill:#c9ccd2;stroke:${TINTA};stroke-width:1.2"/>`; })();
  // a mão que acena: aberta, com os dedos
  const dedos = aberta > 0.3 ? [-34, -12, 10, 32].map((v) => { const g = (v - 78) * RAD; return linha([bF.M[0] + 2 * Math.cos(g), bF.M[1] + 2 * Math.sin(g)], [bF.M[0] + 5.6 * Math.cos(g), bF.M[1] + 5.6 * Math.sin(g)]); }).join('') : '';
  const tronco = ilustra('muro/tronco' + (i + 1), { x, y: y + hip[1] * esc, w: P.w * esc, h: P.h * esc, px: P.hx / P.w, py: P.hy / P.h, gira: inclina * Math.sign(vira || 1), sx: vira });
  return { atras: halo + bT.svg + longe.svg + perto.svg + (colher ? '' : col) + tronco, frente: (colher ? col : '') + (dedos && `<path d="${dedos}" ${T(TINTA, 4)}/>`) + bF.svg + (dedos && `<path d="${dedos}" ${T(P.pele, 2)}/>`) };
};
