/**
 * Média, mediana e moda em pilhas de livros: cinco amigos, com 7, 2, 6, 2 e 3 livros. As pilhas mudam de lugar e ficam em ordem; a moda
 * e a mediana ganham a capa da cor delas. A média acontece: os números sobem para a soma e, na hora de dividir por 5, os livros que
 * sobram nas pilhas altas passam para as baixas, um por vez, até as cinco ficarem com 4; a régua deita em cima e encosta em todas.
 * O livro que saiu deixa o contorno, e a pilha de antes continua à vista. Todo número da conta sai do desenho (dono, 30/12/2026).
 * O DESENHO é ilustração 2D: livros, mesa e régua são peças de ilustracoes/cenas/media/. A pilha se desenha de baixo para cima: o livro
 * de cima esconde a capa do de baixo, e só a do último fica à vista.
 */
import { texto, mao, some, viaja, caixinha, deixa } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M14.1';
export const desc = 'Pilhas de livros de cinco amigos: 7, 2, 6, 2 e 3 livros. Em ordem: 2, 2, 3, 6 e 7. A moda é 2, que aparece duas vezes, e a mediana é 3, a do meio. A soma é 20. Os livros que sobram nas pilhas altas passam para as baixas até as 5 pilhas ficarem com 4 livros: a média é 20 sobre 5, que dá 4.';
export const alturas = [330, 300];
export const pecas = ['livro-azul', 'livro-laranja', 'livro-verde', 'livro-mostarda', 'livro-vinho', 'regua', 'mesa'].map((x) => 'media/' + x);
/** como a página dá os livros, e em ordem */
export const LISTA = [7, 2, 6, 2, 3], V = [2, 2, 3, 6, 7];
/** onde estava, na lista, cada pilha da ordem */
export const DE = [1, 3, 4, 2, 0];
/** a troca de lugar, em duas passadas: a de 7 passa pela frente de todas e vai para o fim; depois a de 6 passa pela de 2 e pela de 3. Quem é
    ultrapassado chega um lugar para a esquerda. Devolve o lugar (de 0 a 4) de cada pilha da ordem */
export const lugares = (p) => { const s = 4 * macio(p / 0.62), v = 1 + 2 * macio((p - 0.62) / 0.38); return DE.map((d, i) => (i === 4 ? s : i === 3 ? 2 - lim(s - 1) + (v - 1) : d - lim(s - d + 1) - (i ? lim(v - (d - 1) + 1) : 0))); };
export const numeros = () => { const s = LISTA.reduce((a, b) => a + b, 0), n = LISTA.length, o = [...LISTA].sort((x, y) => x - y); return { a: o[0], b: o[1], c: o[2], d: o[3], e: o[4], moda: 2, mediana: o[(n - 1) / 2], s, n, media: s / n }; };
export const dados = ['a', 'b', 'c', 'd', 'e', 'n'];
const N = numeros(), lim = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, p) => a + (b - a) * p, macio = (p) => { const x = lim(p); return x * x * (3 - 2 * x); };
/** quem passa: [pilha e andar de onde sai, pilha e andar aonde chega, segundos] */
export const PASSA = [[3, 6, 2, 4, 0.9], [3, 5, 1, 3, 1], [4, 7, 1, 4, 1.1], [4, 6, 0, 3, 1.25], [4, 5, 0, 4, 1.25]];

const VAI = { ate: 1, reto: true };
export const roteiro = {
  comeco: { ordem: 0, a0: 0, aF: 0, a2: 0, a3: 0, c2: 0, c3: 0, n2: 0, n3: 0, a5: 0, aT: 0, s0: 0, s1: 0, s2: 0, s3: 0, s4: 0, soma: 0, v20: 0, v5: 0, b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, desce: 0, res: 0 },
  momentos: [
    { fala: ['Em ordem:', { com: 'ordem', t: ' do menor ao maior.' }], luz: { a0: 1 }, move: { ordem: { ate: 1, em: 3, reto: true, conta: 0.6 } } },
    { fala: ['O que mais aparece:', { com: 'c2', t: ' moda {moda}.' }], luz: { a2: 1 }, move: { c2: { ate: 1, em: 0.5 }, n2: { ate: 1, em: 0.3, depois: 'c2', conta: 0.8 } } },
    { fala: ['O do meio:', { com: 'c3', t: ' mediana {mediana}.' }], luz: { a3: 1 }, move: { c3: { ate: 1, em: 0.5 }, n3: { ate: 1, em: 0.3, depois: 'c3', conta: 0.8 } } },
    { fala: ['Todos juntos:', { com: 'soma', t: ' {s} livros.' }], luz: { aT: 1 }, move: { ...Object.fromEntries(V.map((_, i) => ['s' + i, { ...VAI, em: [1.15, 1.15, 1.2, 1.35, 1.5][i], conta: 0.1, ...(i ? { depois: 's' + (i - 1) } : {}) }])), soma: { ate: 1, em: 0.4, depois: 's4', conta: true } } },
    { fala: ['Dividir por {n}:', { com: 'b0', t: ' pilhas iguais.' }], luz: { a5: 1 }, move: { v20: { ...VAI, em: 0.8, conta: 0.2 }, v5: { ...VAI, em: 2.2, conta: 0.4, depois: 'v20' }, ...Object.fromEntries(PASSA.map(([, , , , em], i) => ['b' + i, { ...VAI, em, conta: 0.1, depois: i ? 'b' + (i - 1) : 'v5' }])) } },
    { fala: ['A média é', { com: 'res', t: ' {media} livros.' }], luz: { aF: 1 }, move: { desce: { ate: 1, em: 0.7 }, res: { ate: 1, em: 0.5, depois: 'desce', conta: true } } },
  ],
};
export const linha = monta(roteiro, numeros);

/** o palco: a pilha i começa em X(i); U = a grossura do livro; o pé do andar k fica em y0 − (k − 1)·U. y0 = o alto da mesa */
export const LW = 78, U = 19.7, X = (i) => 52 + i * 90;
export const medidas = (H) => ({ y0: H - 78 });
const cor = (svg, c, luz) => (luz <= 0 ? svg.replace(' t-semh', ` t-${c} t-semh`) : svg.replace('<text ', `<text style="fill:color-mix(in srgb,var(--lv-${c}) ${Math.round(100 * (1 - luz))}%,var(--cad-tinta))" `));
/** as capas de quem não é moda nem mediana, sem repetir a do vizinho de cima */
const CAPAS = ['verde', 'mostarda', 'vinho'], capa = (i, k) => CAPAS[(i * 2 + k) % 3];
const livro = (nome, x, pe, op = 1) => ilustra('media/livro-' + nome, { x, y: pe, w: 82, h: 34.67, px: 0.0244, py: 0.9423, op });

export const desenho = (H, E = linha.fim) => {
  const { y0 } = medidas(H), pe = (k) => y0 - (k - 1) * U, NUM = y0 + 39, NOME = y0 + 68, C = ['cos', 'cos', 'sen', '', ''], TROCA = ['laranja', 'laranja', 'azul', '', ''], fica = 1 - lim(E.v20 * 1.6), T = [E.c2, E.c2, E.c3, 0, 0].map((p) => p * fica);
  let f = '', o = '', n = '', v = '', passa = '', tras = '';
  const P = PASSA.map((_, i) => E['b' + i]), L = lugares(E.ordem), x = (i) => X(L[i]);
  // com a capa trocando de cor, o livro novo aparece por cima do antigo
  const um = (i, k, lx, y) => { const p = T[i]; return (p < 1 ? livro(capa(i, k), lx, y) : '') + (p > 0 ? livro(TROCA[i], lx, y, p) : ''); };
  // as pilhas; de onde um livro saiu fica o contorno. Na troca de lugar, quem vai para a direita passa na frente
  [0, 1, 2, 3, 4].forEach((i) => { for (let k = 1; k <= V[i]; k++) { const j = PASSA.findIndex(([c, a]) => c === i && a === k); if (j < 0 || P[j] <= 0) o += um(i, k, x(i), pe(k)); else tras += some(`<path class="f-pj" style="fill:none" d="M${X(i) + 2} ${(pe(k) - U + 1.5).toFixed(1)}h${LW - 4}v${U - 3}h${4 - LW}Z"/>`, lim(P[j] * 4 - 0.6)); } });
  // quem passa vai pela altura do 5.º andar, por cima das pilhas que já estão prontas, e desce no lugar dele
  PASSA.forEach(([c, a, d, b], j) => { const p = P[j]; if (p <= 0) return; const alto = pe(5) - 6, y = p < 0.5 ? mix(pe(a), alto, macio(p / 0.45)) : mix(alto, pe(b), macio((p - 0.62) / 0.38)); passa += um(c, a, mix(X(c), X(d), macio((p - 0.08) / 0.84)), y); });
  // o contorno fica atrás das pilhas: a capa do livro de cima não é cortada por ele
  o = ilustra('media/mesa', { x: 278, y: y0, w: 504, h: 21, px: 0.5, py: 0.0952 }) + tras + o + passa;
  // a régua desce e deita em cima das cinco pilhas
  const RY = pe(N.media + 1), p = 1 - (1 - E.desce) ** 2;
  o += ilustra('media/regua', { x: X(0) - 15, y: RY - 46 * (1 - p), w: 474, h: 24.33, px: 0.0042, py: 0.9178, op: lim(E.desce * 2.5) });
  // os números, embaixo das pilhas, e o nome da moda e da mediana
  const luzDe = [E.a2, E.a2, E.a3, 0, 0].map((l, i) => Math.max(l, E.aT * (1 - lim((E['s' + i] - 0.6) * 4))));
  // na hora de dividir, os nomes saem, e o número passa a contar os livros que estão na pilha: termina em 4 nas cinco
  const conta = (i) => { let q = V[i], op = 1; PASSA.forEach(([c, , d], j) => { const s = c === i ? lim(P[j] / 0.2) : d === i ? lim((P[j] - 0.8) / 0.2) : 0; if (s >= 0.5) q += d === i ? 1 : -1; if (s > 0 && s < 1) op = Math.abs(2 * s - 1); }); return [q, op]; };
  V.forEach((_, i) => { const [q, troca] = conta(i), cx = X(E.ordem < 0.5 ? DE[i] : i) + LW / 2, vis = lim(Math.abs(E.ordem - 0.5) * 12 - 5), t = texto(cx, NUM, q, { c: 'm semh', solto: true }); f += some(caixinha(cx, NUM, q), Math.max(luzDe[i], E.a0 * vis)); n += some(C[i] && T[i] > 0.5 ? cor(t, C[i], luzDe[i]) : t, deixa(E['s' + i]) * vis * troca); });
  n += some(cor(texto((X(0) + X(1) + LW) / 2, NOME, 'moda', { c: 'm semh', solto: true }), 'cos', 0), E.n2 * fica) + some(cor(texto(X(2) + LW / 2, NOME, 'mediana', { c: 'm semh', solto: true }), 'sen', 0), E.n3 * fica);
  // quantos amigos são: noutra linha, para não parecer mais uma pilha
  const LX = X(4) + LW + 34;
  f += some(caixinha(LX + 6, NOME, N.n), E.a5); n += some(texto(LX + 6, NOME, N.n, { c: 'm semh', solto: true }), deixa(E.v5)) + texto(LX + 19, NOME, 'amigos', { c: 'm semh', a: 'start', solto: true });
  // a conta
  const S = (i) => 62 + i * 36, A = 26, FX = 82, B = H < 330 ? 76 : 84, m = (u, y, s, w = {}) => mao(u, y, s, { c: 'semh', ...w }), na = (u, y) => ({ x: u, y, l: 'mao', dx: 2.9 });
  V.forEach((q, i) => {
    const p = E['s' + i], prox = i < 4 ? E['s' + (i + 1)] : E.soma; if (p <= 0) return;
    n += (i ? some(m(S(i) - 17, A, '+'), lim(p * 5 - 1)) : '') + (p >= 1 ? m(S(i), A, q) : ''); f += p >= 1 ? some(caixinha(S(i) + 2.9, A, q), 1 - lim(prox * 6)) : '';
    v += viaja(p, { x: X(i) + LW / 2, y: NUM, l: 'm' }, na(S(i), A), q);
  });
  n += some(m(S(4) + 17, A, '=', { a: 'start' }) + some(m(S(4) + 54, A, N.s), deixa(E.v20)), E.soma);
  f += some(caixinha(S(4) + 56.9, A, N.s), E.a5 * (1 - lim((E.v20 - 0.6) * 4)));
  n += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${FX - 20}" y1="${B - 7}" x2="${FX + 20}" y2="${B - 7}"/>`, lim(E.v20 * 5 - 1)) + (E.v20 >= 1 ? m(FX, B - 17, N.s) : '') + (E.v5 >= 1 ? m(FX, B + 13, N.n) : '');
  f += E.v20 >= 1 ? some(caixinha(FX + 2.9, B - 17, N.s), 1 - lim(E.v5 * 6)) : ''; f += E.v5 >= 1 ? some(caixinha(FX + 2.9, B + 13, N.n), 1 - lim(E.b0 * 6)) : '';
  v += viaja(E.v20, na(S(4) + 54, A), na(FX, B - 17), N.s, { sai: [0, 40], chega: [70, 0] }) + viaja(E.v5, { x: LX + 6, y: NOME, l: 'm' }, na(FX, B + 13), N.n);
  f += some(caixinha(FX + 2.9, B - 17, N.s) + caixinha(FX + 2.9, B + 13, N.n), E.aF * (1 - E.res));
  n += some(m(FX + 28, B, '=', { a: 'start' }) + mao(FX + 56, B, N.media, { c: 'f semh' }), E.res);
  return o + f + n + v;
};

/** a frase à mão, ao lado do que muda, com a seta (nota.mjs) */
export const frase = 'lado';
export const nota = (H, { k, pedacos, E }, _estilo = frase, { z = 1 } = {}) => {
  const { y0 } = medidas(H), topo = (q) => y0 - q * U - 11, min = Math.min(34, 26.2 / z), t1 = Math.max(27, min), t2 = Math.max(32, min), salta = Math.max(31, t2 - 1);
  const la = (x, y, c, seta) => aoLado(pedacos, { x, y, cor: c, seta, t1, t2, salta });
  if (k === 0) return la(330, H < 330 ? 28 : 34, '');
  if (k === 1) return la(52, topo(2) - 34 - salta, 'cos', [[104, topo(2) - 26], [106, topo(2) - 16], [X(0) + LW, topo(2) - 4]]);
  if (k === 2) return la(150, topo(3) - 34 - salta, 'sen', [[236, topo(3) - 26], [252, topo(3) - 18], [X(2) + LW / 2, topo(3) - 4]]);
  if (k === 3) return la(326, 30, '', [[320, 22], [310, 16], [288, 19]]);
  if (k === 4) return la(400, 30, '', [[540, 30 + salta + 10], [580, y0 - 90], [534, y0 + 44]]);
  return la(520, y0 - 4 * U - 58 - salta, '', [[572, y0 - 4 * U - 48], [566, y0 - 4 * U - 16], [516, y0 - 4 * U - 11]]);
};
