/**
 * Média, mediana e moda com cinco amigos e as pilhas de livros deles: 7, 2, 6, 2 e 3. Quem se mexe é gente (dono, 30/12/2026: "seguir os
 * movimentos/sequencia de cada dessnhos de acordo com o mundo real"): cada um leva a própria pilha até o lugar da ordem; os da moda e a da
 * mediana levantam a mão; na divisão, quem tem mais pega o livro de cima e entrega na mão do vizinho, que passa adiante até quem tem menos
 * (corrente humana, como a mudança de uma livraria); a régua sai de trás do balcão nas mãos da amiga do meio. A sequência, passo a passo,
 * está em cenas/OBJETOS.md, "Rodada 2". Todo número da conta sai do desenho, e a conta inteira fica na tela até o fim, lado a lado: a soma
 * (2 + 2 + 3 + 6 + 7 = 20) e a média (20 sobre 5 = 4), com o 4 na maior letra.
 * O DESENHO é ilustração 2D (ilustracoes/cenas/media/): cabeça e tronco são peças; o braço dobra no cotovelo e é traçado aqui, no mesmo traço.
 */
import { some, deixa } from './ferramentas.mjs';
import { letras, nota2, rot, conta as escreve, caixa, anda as voa } from './escala.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, largura } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M14.1';
export const desc = 'Cinco amigos atrás de um balcão, com 7, 2, 6, 2 e 3 livros. Em ordem: 2, 2, 3, 6 e 7. A moda é 2, que aparece duas vezes, e a mediana é 3, a do meio. A soma é 20. Quem tem mais entrega livros, de mão em mão, até os 5 ficarem com 4 livros: a média é 20 sobre 5, que dá 4.';
export const alturas = [330, 300];
export const pecas = ['livro-verde', 'livro-mostarda', 'livro-vinho', 'regua', 'balcao', ...[1, 2, 3, 4, 5].flatMap((i) => ['cabeca' + i, 'tronco' + i])].map((x) => 'media/' + x);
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
/** quem dá a quem: [amigo e andar de onde o livro sai, amigo e andar aonde ele chega]. Entre os dois, ele passa pela mão de cada vizinho */
export const PASSA = [[3, 6, 2, 4], [3, 5, 1, 3], [4, 7, 1, 4], [4, 6, 0, 3], [4, 5, 0, 4]];
/** o tempo de cada passagem, em partes: pegar, levantar, cada entrega, pôr na pilha, soltar. A corrente pega o jeito e vai ficando mais rápida */
const PEGA = 0.28, ERGUE = 0.27, DA = 0.72, POE = 0.3, SOLTA = 0.15, PARTES = PASSA.map(([c, , d]) => PEGA + ERGUE + DA * (c - d) + POE + SOLTA), JEITO = [1.1, 1.05, 1.12, 1.1, 1];

const VAI = { ate: 1, reto: true };
export const roteiro = {
  comeco: { ordem: 0, a0: 0, aF: 0, a2: 0, a3: 0, c2: 0, c3: 0, n2: 0, n3: 0, a5: 0, aT: 0, s0: 0, s1: 0, s2: 0, s3: 0, s4: 0, soma: 0, v20: 0, v5: 0, tig: 0, b0: 0, b1: 0, b2: 0, b3: 0, b4: 0, desce: 0, res: 0 },
  momentos: [
    { fala: ['Em ordem:', { com: 'ordem', t: ' do menor ao maior.' }], luz: { a0: 1 }, move: { ordem: { ate: 1, em: 3.6, reto: true, conta: 0.6 } } },
    { fala: ['O que mais aparece:', { com: 'c2', t: ' moda {moda}.' }], luz: { a2: 1 }, move: { c2: { ate: 1, em: 0.5 }, n2: { ate: 1, em: 0.3, depois: 'c2', conta: 0.8 } } },
    { fala: ['O do meio:', { com: 'c3', t: ' mediana {mediana}.' }], luz: { a3: 1 }, move: { c3: { ate: 1, em: 0.5 }, n3: { ate: 1, em: 0.3, depois: 'c3', conta: 0.8 } } },
    { fala: ['Some todos:', { com: 'soma', t: ' {s} livros.' }], luz: { aT: 1 }, move: { ...Object.fromEntries(V.map((_, i) => ['s' + i, { ...VAI, em: [1.15, 1.15, 1.2, 1.35, 1.5][i], conta: 0.1, ...(i ? { depois: 's' + (i - 1) } : {}) }])), soma: { ate: 1, em: 0.4, depois: 's4', conta: true } } },
    { fala: ['Divida por {n}:', { com: 'b0', t: ' pilhas iguais.' }], luz: { a5: 1 }, move: { v20: { ...VAI, em: 0.8, conta: 0.2 }, tig: { ate: 1, em: 0.35, depois: 'v20' }, v5: { ...VAI, em: 2.2, conta: 0.4, depois: 'tig' }, ...Object.fromEntries(PASSA.map((_, i) => ['b' + i, { ...VAI, em: Math.round(100 * PARTES[i] * JEITO[i]) / 100, conta: 0.1, depois: i ? 'b' + (i - 1) : 'v5' }])) } },
    { fala: ['Cada um ficou', { com: 'res', t: ' com {media} livros.' }], luz: { aF: 1 }, move: { desce: { ate: 1, em: 1.9, reto: true, conta: 0.2 }, res: { ate: 1, em: 0.5, depois: 'desce', conta: true } } },
  ],
};
export const linha = monta(roteiro, numeros);

/** o palco: o amigo i fica em CX(i); y0 = o alto do balcão; U = a grossura do livro; r = o tamanho das pessoas nesta altura de folha */
export const CX = (i) => 75 + i * 80;
export const medidas = (H) => { const r = H < 330 ? 0.9 : 1; return { y0: H - 76, r, U: 13.5 * r, LW: 53.4 * r }; };
/** as capas, sem repetir a do vizinho de cima */
const CAPAS = ['verde', 'mostarda', 'vinho'], capa = (i, k) => CAPAS[(i * 2 + k) % 3], n1 = (x) => (Math.round(x * 10) / 10).toString();
/** quem é quem, na ordem da lista (7, 2, 6, 2, 3): [peça, pele, camisa]; a cabeça tem o eixo no pescoço */
const GENTE = { 4: [1, '#83553b', '#dca536'], 0: [2, '#f7bc9e', '#778e52'], 3: [4, '#6b4b3a', '#308687'], 1: [5, '#f7c5a6', '#8e2a40'], 2: [3, '#cc936b', '#f8efd4'] };
const CABECA = { 1: [79.33, 95.33, 0.5022], 2: [64, 92.67, 0.5003], 3: [76, 93.67, 0.4155], 4: [64.33, 90.67, 0.5012], 5: [75.33, 92.67, 0.4995] };
/** o braço, do ombro à mão; o cotovelo cai sempre para baixo e para fora, como o de gente, e nunca na frente do rosto (`lado` −1 = o da esquerda): pele com contorno, e a manga por cima da ponta de cima */
const FIO = 'var(--fo-fio,none)';
const braco = ([sx, sy], [hx, hy], lado, [, pele, camisa], r, fio = false) => {
  const dx = hx - sx, dy = hy - sy, d = Math.max(1, Math.hypot(dx, dy)), a = Math.max(31.5 * r, d / 2 + 0.2), h = Math.min(17 * r, Math.sqrt(a * a - d * d / 4));
  // para onde o cotovelo aponta: para baixo e um pouco para fora, tirado o que vai na direção da mão; com a mão erguida, abre mais para fora, e com a mão no ombro, só pende
  const fora = 0.33 + 0.3 * lim(-dy / (26 * r)), px = fora * lado, py = Math.sqrt(1 - fora * fora), k = (px * dx + py * dy) / d, qx = px - k * dx / d, qy = py - k * dy / d, g = Math.min(2.6, 1 / Math.max(1e-6, Math.hypot(qx, qy))), w = macio(d / (46 * r)), ex = sx + dx / 2 + h * mix(px, qx * g, w), ey = sy + dy / 2 + h * mix(py, qy * g, w);
  const m = 15 * r / Math.hypot(ex - sx, ey - sy), mx = sx + (ex - sx) * m, my = sy + (ey - sy) * m, t = (cam, w, c, pta = 'round') => `<path class="f-est" style="fill:none;stroke:${c};stroke-width:${n1(w * r)};stroke-linecap:${pta};stroke-linejoin:round" d="${cam}"/>`;
  const B = `M${n1(sx)} ${n1(sy)}L${n1(ex)} ${n1(ey)}L${n1(hx)} ${n1(hy)}`, M = `M${n1(sx)} ${n1(sy)}L${n1(mx)} ${n1(my)}`;
  if (fio) return t(B, 13.6, FIO) + t(M, 20.6, FIO) + `<ellipse class="f-est" style="fill:${FIO}" cx="${n1(hx)}" cy="${n1(hy)}" rx="${n1(8.2 * r)}" ry="${n1(7.4 * r)}"/>`;
  return t(B, 11.4, '#3A2418') + t(B, 9.2, pele) + t(M, 18.4, '#3A2418') + t(M, 16.2, camisa) + mao5(hx, hy, pele, r);
};
const mao5 = (x, y, pele, r) => `<ellipse class="f-est" style="fill:${pele};stroke:#3A2418;stroke-width:${n1(1.1 * r)}" cx="${n1(x)}" cy="${n1(y)}" rx="${n1(6.6 * r)}" ry="${n1(5.8 * r)}"/>`;

/** onde está o livro que passa, no instante p da passagem j: x do meio, y do pé (acima do balcão) e em que parte do gesto ele está */
const caminho = (j, p, U, tem) => {
  const [c, a, d, b] = PASSA[j], T = PARTES[j], t = p * T, seg = (q) => Math.max(tem(q) * U, 50 * U / 13.5) + 6, dentro = lim(t / PEGA), fora = lim((t - T + SOLTA) / SOLTA);
  if (t <= PEGA + ERGUE) return { c, d, x: CX(c), alto: mix((a - 1) * U, seg(c), macio((t - PEGA) / ERGUE)), dentro, fora };
  const u = (t - PEGA - ERGUE) / DA, q = Math.min(c - d - 1, Math.floor(u));
  if (u >= c - d) return { c, d, x: CX(d), alto: mix(seg(d), (b - 1) * U, lim((t - T + SOLTA + POE) / POE) ** 1.6), dentro, fora };
  const s0 = u - q, s = 0.6 * macio(s0) + 0.4 * s0, A = seg(c - q), B = seg(c - q - 1), M = Math.max(A, B) + 3;
  return { c, d, x: mix(CX(c - q), CX(c - q - 1), s), alto: s < 0.5 ? mix(A, M, macio(2 * s)) : mix(M, B, macio(2 * s - 1)), dentro, fora };
};

/** a base da soma, à esquerda, e a da média, à direita e maior */
const linhas = (H) => (H >= 330 ? { L1: 42, L2: 42 } : { L1: 38, L2: 38 });
export const desenho = (H, E = linha.fim) => {
  const { y0, r, U, LW } = medidas(H), { R: TN } = letras(H), TC = 28, TM = 52, NUM = y0 + 54, NOME = y0 + 71, C = ['cos', 'cos', 'sen', '', ''], fica = 1 - lim(E.v20 * 1.6), T = [E.c2, E.c2, E.c3, 0, 0].map((p) => p * fica);
  let f = '', o = '', n = '', v = '';
  const P = PASSA.map((_, i) => E['b' + i]), L = lugares(E.ordem), agora = P.findIndex((p) => p > 0 && p < 1);
  // quantos livros há na pilha de cada um (o que está na mão não conta)
  const tem = (i) => V[i] + PASSA.reduce((s, [c, , d], j) => s - (c === i && P[j] > 0 ? 1 : 0) + (d === i && P[j] >= 1 ? 1 : 0), 0);
  const livro = (nome, x, alto) => ilustra('media/livro-' + nome, { x, y: y0 - alto, w: 82 * LW / 78, h: 34.67 * LW / 78, px: 0.5, py: 0.9423 });
  const na = agora < 0 ? null : caminho(agora, P[agora], U, tem);
  // a régua: escondida atrás do balcão, sobe por trás das pilhas, passa para cima delas e deita
  const q = E.desce, R4 = N.media * U, sobe = macio((q - 0.2) / 0.38), deita = macio((q - 0.64) / 0.22), RY = mix(mix(-26, R4 + 15, sobe), R4, deita), regua = ilustra('media/regua', { x: 235, y: y0 - RY, w: 380, h: 19.5, px: 0.5, py: 0.9178 });
  const pega = q <= 0 || q >= 1 ? 0 : macio(q / 0.2) * (1 - macio((q - 0.88) / 0.12));
  // cada amigo: tronco, cabeça que olha para o livro, e as duas mãos
  const gente = [0, 1, 2, 3, 4].map((i) => {
    const G = GENTE[i], anda = L[i] - DE[i], indo = E.ordem > 0 && E.ordem < 1 && Math.abs(L[i] - i) > 0.001 && Math.abs(anda) > 0.001, x0 = CX(L[i]), passo = -4.5 * Math.abs(Math.sin(Math.PI * anda * 2)), leva = Math.min(macio(Math.abs(anda) * 5), macio(Math.abs(L[i] - i) * 5)), sobeu = leva * 12 * r;
    let w = 0, u = 0, olha = 0, eE = -1, eD = 1, yE = 0, yD = 0;
    if (na) {
      u = (na.x - x0) / 80; olha = 1.3 * lim(na.dentro) * (1 - na.fora) * Math.max(-1, Math.min(1, u / 1.5));
      if (i <= na.c && i >= na.d) { w = i === na.c ? macio(na.dentro) : macio((1 - u) / 0.55); if (i > na.d) w *= 1 - macio((-u - 0.43) / 0.56); else w *= 1 - macio(na.fora); const g = Math.max(-1, Math.min(1, 2 * u)); if (g > 0) { eD = mix(1, -0.28, g); yD = g; } else { eE = mix(-1, 0.28, -g); yE = -g; } }
    }
    const x = x0 + 5 * w * Math.max(-0.5, Math.min(0.5, u)), Y = y0 + passo, mao0 = (s) => [x0 + s * mix(33 * r, LW / 2 + 1, leva), y0 - 5 - sobeu + passo], ombro = (s) => [x + s * 27 * r, Y - 61 * r];
    let mE = mao0(-1), mD = mao0(1);
    if (w > 0) { const M = LW / 2 + 1, y = y0 - na.alto - U / 2, vai = (de, e, baixo) => [mix(de[0], na.x + e * M, w), mix(de[1], y + baixo * U * 0.55, w)]; mE = vai(mE, eE, yE); mD = vai(mD, eD, yD); }
    // a mão levantada: os dois da moda; depois, a da mediana
    const ergue = i < 2 ? E.c2 * (1 - E.c3) : i === 2 ? E.c3 * (1 - macio(E.s0 * 1.8)) : 0;
    if (ergue > 0) { const alvo = i === 0 ? [x - 35 * r, y0 - 122 * r] : [x + 38 * r, y0 - 122 * r]; if (i === 0) mE = [mix(mE[0], alvo[0], ergue) - 8 * Math.sin(Math.PI * ergue), mix(mE[1], alvo[1], ergue)]; else mD = [mix(mD[0], alvo[0], ergue) + 26 * Math.sin(Math.PI * ergue), mix(mD[1], alvo[1], ergue)]; }
    if (i === 2 && pega > 0) { const y = y0 - RY - 8; mE = [mix(mE[0], 235 - 41 * r, pega), mix(mE[1], y, pega)]; mD = [mix(mD[0], 235 + 41 * r, pega), mix(mD[1], y, pega)]; }
    const [k] = G, [cw, ch, cx] = CABECA[k], corpo = ilustra('media/tronco' + k, { x, y: Y + 5, w: 76 * r, h: 87.5 * r, px: 0.5, py: 0.977 }) , cab = ilustra('media/cabeca' + k, { x: x + 2.5 * olha, y: Y - 73 * r, w: cw * r, h: ch * r, px: cx, py: 0.965, gira: 7 * olha });
    // o pescoço entra na gola: a cabeça vai por baixo do tronco
    const alto = Array.from({ length: V[i] }, (_, z) => z + 1).filter((a) => { const j = PASSA.findIndex(([c, b]) => c === i && b === a); return j < 0 || P[j] <= 0; });
    const assenta = na && na.d === i ? Math.sin(Math.PI * na.fora) * 0.9 : 0, pilha = alto.map((a) => livro(capa(i, a), x0, (a - 1) * U + sobeu - passo - (a === 1 ? 0 : assenta))).join('') + PASSA.map(([c, a, d, b], j) => (d === i && P[j] >= 1 ? livro(capa(c, a), CX(i), (b - 1) * U) : '')).join('');
    return { i, corpo: cab + corpo, pilha, fio: braco(ombro(-1), mE, -1, G, r, true) + braco(ombro(1), mD, 1, G, r, true), bracos: braco(ombro(-1), mE, -1, G, r) + braco(ombro(1), mD, 1, G, r), maos: mao5(...mE, G[1], r) + mao5(...mD, G[1], r), dedos: w > 0.5 ? [mE, mD] : null, pele: G[1], indo };
  });
  o += gente.map((g) => g.fio).join('');
  if (agora < 0 && E.ordem < 1) o += [0, 1, 2, 3, 4].map((i) => gente[i].corpo + gente[i].pilha + gente[i].bracos).join('');
  else {
    const j = (k) => gente.map((g) => g[k]).join(''); o += j('corpo') + (q <= 0 ? j('pilha') + j('bracos') : q < 0.62 ? j('bracos') + regua + (pega > 0.5 ? gente[2].maos : '') + j('pilha') : j('bracos') + j('pilha') + regua + (pega > 0.5 ? gente[2].maos : ''));
    // o livro que passa fica na frente dos braços, e a ponta dos dedos, na frente dele
    if (na) { const [c, a] = PASSA[agora]; o += livro(capa(c, a), na.x, na.alto); for (const g of gente) if (g.dedos) for (const [x, y] of g.dedos) o += Math.abs(x - na.x) > LW * 0.35 ? mao5(x, y, g.pele, r * 0.82) : ''; }
  }
  if (q <= 0) o = regua + o;
  o += ilustra('media/balcao', { x: 235, y: y0, w: 410, h: 38.76, px: 0.5, py: 0.0508 });
  // os números, embaixo das pilhas, e o nome da moda e da mediana
  const luzDe = [E.a2, E.a2, E.a3, 0, 0].map((l, i) => Math.max(l, E.aT * (1 - lim((E['s' + i] - 0.6) * 4))));
  // na hora de dividir, os nomes saem, e o número passa a contar os livros que estão na pilha: termina em 4 nas cinco
  const conta = (i) => { let q = V[i], op = 1; PASSA.forEach(([c, , d], j) => { const s = c === i ? lim(P[j] / 0.2) : d === i ? lim((P[j] - 0.8) / 0.2) : 0; if (s >= 0.5) q += d === i ? 1 : -1; if (s > 0 && s < 1) op = Math.abs(2 * s - 1); }); return [q, op]; };
  V.forEach((_, i) => { const [q, troca] = conta(i), cx = CX(E.ordem < 0.5 ? DE[i] : i), vis = lim(Math.abs(E.ordem - 0.5) * 12 - 5), cr = C[i] && T[i] > 0.5 ? C[i] : ''; f += some(caixa(cx, NUM, q, TN, true), Math.max(luzDe[i], E.a0 * vis)); n += some(rot(cx, NUM, q, TN, { cor: cr, luz: cr ? luzDe[i] : 0 }), deixa(E['s' + i]) * vis * troca); });
  n += some(rot((CX(0) + CX(1)) / 2, NOME, 'moda', TN, { cor: 'cos' }), E.n2 * fica) + some(rot(CX(2), NOME, 'mediana', TN, { cor: 'sen' }), E.n3 * fica);
  // quantos amigos são: do lado do balcão, para não parecer mais uma pilha
  const LX = 460, LY = y0 + 25;
  f += some(caixa(LX, LY, N.n, TN, true), E.a5); n += some(rot(LX, LY, N.n, TN), deixa(E.v5)) + rot(LX + TN * 0.78, LY, 'amigos', TN, { a: 'start' });
  // a conta: a soma, e à direita a média, com o resultado na maior letra
  const { L1, L2 } = linhas(H), PA = TC * 1.24, S = (i) => 58 + i * PA, SI = S(4) + TC * 0.55, S20 = SI + TC * 1.2, MX = S20 + TC * 1.9, IG = MX + largura('média', TC) + TC * 0.3, FX = IG + TC * 1.35, IG2 = FX + TC * 0.85, XR = IG2 + TC * 0.75 + largura('4', TM) / 2, m = (x, y, q, op = {}) => escreve(x, y, q, TC, op), em = (x, y) => ({ x, y, l: 'mao', dx: TC * 0.1, T: TC }), qd = (x, y, q) => caixa(x + TC * 0.1, y, q, TC), YA = L2 - TC * 0.5, YB = L2 + TC * 0.5;
  V.forEach((q, i) => {
    const p = E['s' + i], prox = i < 4 ? E['s' + (i + 1)] : E.soma; if (p <= 0) return;
    n += (i ? some(m(S(i) - PA / 2, L1, '+'), lim(p * 5 - 1)) : '') + (p >= 1 ? m(S(i), L1, q) : ''); f += p >= 1 ? some(qd(S(i), L1, q), 1 - lim(prox * 6)) : '';
    v += voa(p, { x: CX(i), y: NUM, l: 'm', T: TN }, em(S(i), L1), q);
  });
  n += some(m(SI, L1, '=', { a: 'start' }) + some(m(S20, L1, N.s), deixa(E.v20)), E.soma);
  f += some(qd(S20, L1, N.s), E.a5 * (1 - lim((E.v20 - 0.6) * 4)));
  n += some(m(MX, L2, 'média', { a: 'start' }) + m(IG, L2, '=', { a: 'start' }), E.tig) + some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.6" x1="${n1(FX - TC * 0.6)}" y1="${n1(L2 - TC * 0.26)}" x2="${n1(FX + TC * 0.6)}" y2="${n1(L2 - TC * 0.26)}"/>`, lim(E.v20 * 5 - 1)) + (E.v20 >= 1 ? m(FX, YA, N.s) : '') + (E.v5 >= 1 ? m(FX, YB, N.n) : '');
  f += E.v20 >= 1 ? some(qd(FX, YA, N.s), 1 - lim(E.v5 * 6)) : ''; f += E.v5 >= 1 ? some(qd(FX, YB, N.n), 1 - lim(E.b0 * 6)) : '';
  v += voa(E.v20, em(S20, L1), em(FX, YA), N.s, { sai: [40, -6], chega: [-40, 0] }) + voa(E.v5, { x: LX, y: LY, l: 'm', T: TN }, em(FX, YB), N.n, { sai: [-14, -70], chega: [446 - FX, 50] });
  f += some(qd(FX, YA, N.s) + qd(FX, YB, N.n), E.aF * (1 - E.res));
  n += some(m(IG2, L2, '=', { a: 'start' }) + escreve(XR, L2 + TM * 0.12, N.media, TM, { cor: 'f' }) + escreve(XR + largura('4', TM) / 2 + TM * 0.2, L2 + TM * 0.12, 'livros', TM, { cor: 'f', a: 'start' }), E.res);
  return o + f + n + v;
};

/** a frase à mão, ao lado do que muda, com a seta (nota.mjs) */
export const frase = 'lado';
export const nota = (H, { k, pedacos, E }, _estilo = frase, { z = 1 } = {}) => {
  const { y0, r, U } = medidas(H), t = nota2(z), { L1 } = linhas(H), alto = y0 - 158 * r, la = (x, y, c, seta) => aoLado(pedacos, { x, y, cor: c, seta, ...t }), fim = t.salta + 9;
  if (k === 0) return la(60, 26, '');
  if (k === 1) return la(60, 26, 'cos', [[116, 26 + fim - 2], [108, 26 + fim + 8], [110, y0 - 126 * r]]);
  if (k === 2) return la(300, 26, 'sen', [[292, 30], [262, 32], [CX(2) + 14, alto - 4]]);
  if (k === 3) { const x = 58 + 28 * 7.4 + 46; return aoLado(pedacos, { x, y: L1 - 2, seta: [[x - 8, L1 - 8], [x - 20, L1 - 11], [x - 34, L1 - 9]], depois: true, ...t }); } // a seta entra com o 20, que é o que ela mostra
  if (k === 4) return la(468, 108, '', [[506, 108 + fim], [518, y0 - 40], [500, y0 + 4]]);
  return la(466, y0 - 4 * U - 58, '', [[506, y0 - 4 * U - 58 + fim], [500, y0 - 4 * U - 10], [438, y0 - 4 * U - 9]]);
};
