/**
 * A caixa que perde uma bola: por que a segunda fração tem 4 embaixo. Quem ensina é o camaleão, de dentro do desenho (dono, 30/12/2026:
 * "Coloque um mascote camaleao fazendo isso", "Eu quero que o camaleao explique"). Ele anda no galho: vai até a ponta tirar a bola com a
 * língua, sem olhar e sem devolver, e volta para contar o que sobrou. As contagens ficam escritas embaixo da caixa, mudam à vista quando a
 * bola sai, e é a língua dele que leva cada uma para a fração: é daí que vem o 2 sobre 4. Fica azul no caso das azuis, laranja no das laranja
 * e verde quando fala dos dois, na soma. A conta inteira fica na tela no fim.
 * O bicho e os gestos: camaleao.mjs; o bote: bote.mjs e OBJETOS-2.md; a fala: fala.mjs; os tamanhos de letra: letras.mjs.
 */
import { texto, mao, some, viaja, esquinas, caixinha, deixa } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { letras, TELA } from './letras.mjs';
import { monta } from './tempo.mjs';
import { camaleao, galho, lingua, linguaPor, levando, junto, noAr, envolve, boca, pecas as doBicho } from './camaleao.mjs';
import { comVoz, dito, falando, balao } from './fala.mjs';
import { tira, devolve, TIRA, DEVOLVE, UMA, SAIU, CAIU } from './bote.mjs';
export const cena = 'G20-2';
export const desc = 'Uma caixa com 3 bolas azuis e 2 laranja; um camaleão tira duas com a língua, sem devolver. Azul e azul: 3 sobre 5 vezes 2 sobre 4, que dá 6 sobre 20. Laranja e laranja: 2 sobre 5 vezes 1 sobre 4, que dá 2 sobre 20. A mesma cor é um caso ou o outro: 6 mais 2, sobre 20, que dá 8 sobre 20, ou 2 sobre 5.';
export const alturas = [330];
export const pecas = ['caixa-lisa', 'frente-lisa', 'azul', 'laranja', 'azul-fio', 'laranja-fio', 'bandeja', 'bandeja-frente'].map((x) => 'caixa/' + x).concat(doBicho);
/** a língua sai num estalo: a ponta dela anda até 50 px por quadro (as bolas, até 12: cena-caixa.test.ts) */
export const rapido = 60;
/** a 1ª linha da frase, na tela */
export const letra = TELA.nota[0];
const AZ = 3, LA = 2;
export const numeros = () => { const t = AZ + LA; return { az: AZ, la: LA, t, az2: AZ - 1, la2: LA - 1, t2: t - 1, az3: AZ - 2, la3: LA - 2, t3: t - 2, pa: AZ * (AZ - 1), pl: LA * (LA - 1), pt: t * (t - 1), soma: AZ * (AZ - 1) + LA * (LA - 1), s1: (AZ * (AZ - 1) + LA * (LA - 1)) / 4, s2: (t * (t - 1)) / 4 }; };
export const dados = ['az', 'la', 't']; // o que a frase dá de saída
const SAI = (depois) => ({ ate: 1, em: TIRA, reto: true, conta: 0.1, ...(depois ? { depois } : {}) }), VOLTA = () => ({ ate: 1, em: DEVOLVE, reto: true, conta: 0.1 });
const V = (em, depois) => ({ ate: 1, em, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
export const roteiro = {
  comeco: { mira: 0, m1: 0, m2: 0, m3: 0, m4: 0, oi: 0, duo: 0, cAz: 0, cT: 0, cLa: 0, a1: 0, a2: 0, sai: 0, a3: 0, a4: 0, saiB: 0, pa: 0, volta: 0, l1: 0, l2: 0, sai2: 0, l3: 0, l4: 0, sai3: 0, pl: 0, volta2: 0, s1: 0, s2: 0, s20: 0, res: 0, fim: 0 },
  momentos: [
    { fala: ['Tiro duas:', { com: 'oi', t: ' chance da mesma cor?' }], luz: { mira: 1 }, move: { oi: { ate: 1, em: 0.8, reto: true, conta: 1.55 } } },
    { fala: ['Primeira azul:', { com: 'a1', t: ' são {az}' }, { com: 'a2', t: ' em {t}.' }], luz: { cAz: 1, cT: 1 }, move: { a1: { ...V(1.5), apos: 0.55 }, a2: V(1.2, 'a1') } },
    { fala: ['Tiro uma:', { com: 'a3', t: ' sobram {az2}' }, { com: 'a4', t: ' em {t2}.' }], luz: { m1: 1, cAz: 1, cT: 1 }, move: { sai: SAI(), a3: V(1.95, 'sai'), a4: V(1.5, 'a3') } },
    { fala: ['E outra azul:', { com: 'pa', t: ' multiplico.' }], luz: { m2: 1, cAz: 1, cT: 1 }, move: { saiB: SAI(), pa: { ate: 1, em: 1, reto: true, conta: true, depois: 'saiB' } } },
    { fala: ['Caixa cheia:', { com: 'l1', t: ' {la} laranja' }, { com: 'l2', t: ' em {t}.' }], luz: { duo: 1, cLa: 1, cT: 1 }, move: { volta: VOLTA(), l1: V(1.5, 'volta'), l2: V(1.2, 'l1') } },
    { fala: ['Tiro uma:', { com: 'l3', t: ' sobra {la2}' }, { com: 'l4', t: ' em {t2}.' }], luz: { m3: 1, cLa: 1, cT: 1 }, move: { sai2: SAI(), l3: V(1.7, 'sai2'), l4: V(1.4, 'l3') } },
    { fala: ['E outra laranja:', { com: 'pl', t: ' multiplico.' }], luz: { m4: 1, cLa: 1, cT: 1 }, move: { sai3: SAI(), pl: { ate: 1, em: 0.8, reto: true, conta: true, depois: 'sai3' } } },
    { fala: ['Um ou outro:', { com: 's1', t: ' somo.' }], luz: { res: 1 }, move: { volta2: VOLTA(), s1: V(0.5, 'volta2'), s2: V(0.5, 's1'), s20: { ate: 1, em: 0.7, reto: true, conta: 1, depois: 's2' }, fim: { ate: 1, em: 0.8, reto: true, depois: 's20' } } },
  ],
};
const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p), CX = 0.74;
/** a cor diz de que caso ele fala: azul, laranja, e verde quando soma os dois. `vai` = onde ele está no galho: 1 na ponta, em cima da bandeja, para tirar ou devolver a bola; 0 um passo atrás, para contar */
const VAI = ['vai', 1, 0.05, 0.6], VOLTA_A_CONTAR = (b) => ['vai', 0, b + 0.05, b + 0.6];
const PLANO = [() => [], () => [['az', 1, 0, 0.5]], (b) => [VAI, VOLTA_A_CONTAR(b('sai'))], () => [VAI], (b) => [['az', 0, 0.1, 0.45], ['la', 1, 0.1, 0.45], VOLTA_A_CONTAR(b('volta'))], (b) => [VAI, VOLTA_A_CONTAR(b('sai2'))], () => [VAI], (b) => [['la', 0, 0, 0.5], VOLTA_A_CONTAR(b('volta2'))]];
export const linha = junto(comVoz(monta(roteiro, numeros)), (m, k) => PLANO[k]((nome) => m.trilhas.find((x) => x.nome === nome).b));

/** A conta é a informação que mais importa, e por isso é a maior letra da cena, até onde o lugar deixa (dono, 30/12/2026: "entender quais infrmacoes tem prioridade deixando as com uma fonte maior que as outras"). O palco: o galho (y = a linha em que ele pisa; A e B = onde fica o nariz dele, atrás e na ponta), a bandeja, a borda da parede da frente da caixa (bx, by), as contagens e as linhas da conta. A largura a mais da folha separa os dois lados */
const Z = 0.77, PASSO = 24;
export const medidas = (H, extra = 0, z = 1) => {
  const LT = letras(z), e = -extra / 2, a = 0.75 * e, chao = 224, bx = 327 + a * 0.6, by = chao - 39, esq = 414 + a * 0.3, u = Math.min(LT.u * 1.16, (607 - e - esq) / 204), L = esq + (607 - e - esq - 204 * u) / 2, B = 195.5 + e * 0.88, y1 = 42 * u + 14, y2 = y1 + 94 * u, y3 = y2 + 88 * u, c = chao + 7 + 20 * LT.num / 21;
  return { u, chao, galho: 132, A: B - PASSO, B, bx, by, R: 16.5 * CX, bolaY: by - 7.4, band: { x: B + 8.5 - e * 0.1, y: chao - 31.8, bola: chao - 26 }, c, nome: c + 6 * LT.num / 21 + 0.9 * LT.rot, cx: { az: bx - 66, la: bx, t: bx + 66 }, y1, y2, y3, F: [L + 59 * u, L + 113 * u, L + 179 * u], ico: [L + 9 * u, L + 28 * u], G: L + 53 * u, GX: L - 9 };
};
/** o bicho parado na ponta do galho (é dali que ele tira e devolve) e o lugar dele agora */
const naPonta = (M) => ({ x: M.B, y: M.galho, s: Z });
export const pose = (H, E, extra = 0, z = 1) => { const M = medidas(H, extra, z); return { ...naPonta(M), x: mix(M.A, M.B, E.vai), c: E.vai, passo: PASSO, cauda: 74, az: E.az, la: E.la }; };
/** o valor escrito que troca à vista: `muda` = [[quanto andou, em que ponto troca, valor novo], …] na ordem; o velho some antes de o novo entrar */
const valendo = (v0, muda, w = 0.045) => { let o = [[v0, 1]]; for (const [q, em, v] of muda) { const p = fase(q, em - w, em + w); if (p <= 0) break; o = p >= 1 ? [[v, 1]] : p < 0.5 ? [[o[0][0], 1 - 2 * p]] : [[v, 2 * p - 1]]; } return o; };
/** as esquinas da rota que o número já passou: por ali a língua dobra */
const passou = (rota, [x, y]) => { let perto = 1, d0 = Infinity; for (let i = 1; i < rota.length; i++) { const [a, b] = [rota[i - 1], rota[i]], dx = b[0] - a[0], dy = b[1] - a[1], t = lim(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (d < d0 - 0.01) { d0 = d; perto = i; } } return rota.slice(1, perto); };

export const desenho = (H, E = linha.fim, extra = 0, z = 1) => {
  const M = medidas(H, extra, z), { bx, by, R, bolaY, band, c, cx, y1, y2, y3, F: [F1, F2, F3], G, GX, u, chao } = M, N = numeros(), LT = letras(z), TN = 2.9 * u, kn = LT.num / 21, bicho = naPonta(M);
  let o = '', nomes = '', voo = '';
  const p = (nome, k) => ilustra('caixa/' + nome, k), bola = ([x, y], i, k = 1, fio = '') => p((i < AZ ? 'azul' : 'laranja') + fio, { x, y, w: 37 * CX * k, h: 37 * CX * k });
  // as bolas em fila na caixa e os dois lugares da bandeja: a primeira que sai rola para a direita
  const lugar = [0, 1, 2, 3, 4].map((i) => [bx + (i - 2) * 24.8, bolaY]), band2 = [[band.x + 12.6, band.bola], [band.x - 12.6, band.bola]];
  const casos = [{ i: [2, 1], sai: [E.sai, E.saiB], volta: E.volta }, { i: [4, 3], sai: [E.sai2, E.sai3], volta: E.volta2 }], onde = lugar.slice(), solta = new Set();
  let ato = null, qAto = 0; // o que ele está fazendo agora com as bolas
  for (const K of casos) {
    K.i.forEach((i, k) => { const q = K.sai[k]; if (q <= 0 || K.volta >= 1) return; if (q < 1) { ato = tira(q, bicho, lugar[i], band2[k], R); qAto = q; onde[i] = ato.bola; } else onde[i] = band2[k]; solta.add(i); });
    if (K.volta > 0 && K.volta < 1) { ato = devolve(K.volta, bicho, [1, 0].map((k) => ({ de: band2[k], para: lugar[K.i[k]] })), R); qAto = K.volta; [1, 0].forEach((k, j) => { onde[K.i[k]] = ato.bolas[j]; }); }
  }
  // a bola que ainda não passou da borda fica atrás da parede da frente
  let dentro = '', fora = '', pousada = ''; const naCaixa = ([x, y]) => y + R + 1 > by && x > bx - 71;
  onde.forEach((q, i) => { const livre = solta.has(i); if (!livre || naCaixa(q)) dentro += bola(q, i); else if (q[1] + R > band.bola + 4 && Math.abs(q[0] - band.x) < 34) pousada += bola(q, i); else fora += bola(q, i) + some(bola(q, i, 1, '-fio'), lim(Math.min(q[0] > bx - 90 ? (by - q[1] - R) / 30 : 1, (band.bola - 9 - q[1]) / 40))); }); // o fio claro só no ar: no escuro ele solta a bola do fundo
  const caixa = { x: bx, y: by, w: 198.67 * CX, h: 134.33 * CX, px: 0.5061, py: 0.6068 }, bandeja = { x: band.x, y: band.y, w: 126 * CX, h: 46.33 * CX, py: 0.13 };
  // as contagens, que mudam quando a bola sai e quando ela volta
  const S = (SAIU[0] + SAIU[1]) / 2 / TIRA, W1 = CAIU / DEVOLVE, W2 = (UMA + CAIU) / DEVOLVE, az = [[E.sai, S, N.az2], [E.saiB, S, N.az3], [E.volta, W1, N.az2], [E.volta, W2, N.az]], la = [[E.sai2, S, N.la2], [E.sai3, S, N.la3], [E.volta2, W1, N.la2], [E.volta2, W2, N.la]], tt = [[E.sai, S, N.t2], [E.saiB, S, N.t3], [E.volta, W1, N.t2], [E.volta, W2, N.t], [E.sai2, S, N.t2], [E.sai3, S, N.t3], [E.volta2, W1, N.t2], [E.volta2, W2, N.t]];
  const conta = (x, l, k) => l.map(([v, op]) => some(texto(x, c, v, { c: 'm semh', solto: true, t: LT.num }), op * k)).join(''), ny = M.nome, fica = (...l) => l.reduce((r, q) => r * deixa(noAr(q)), 1);
  nomes += texto(cx.az, ny, 'azuis', { c: 'sen', solto: true, t: LT.rot }) + texto(cx.la, ny, 'laranja', { c: 'cos', solto: true, t: LT.rot }) + texto(cx.t, ny, 'total', { solto: true, t: LT.rot });
  const pronta = 1 - E.duo * (1 - fase(E.volta, 0.92, 1)); // depois das azuis, as contagens só acendem com a caixa cheia de novo
  const usou = (q, m) => 1 - lim(q * 8) * lim(m * 3), fimAz = usou(E.saiB, E.m2), fimLa = usou(E.sai3, E.m4); // a 2.ª bola saiu: o que resta na caixa já não entra na conta
  const luzes = some(caixinha(cx.az, c, 0, kn), E.cAz * fimAz) + some(caixinha(cx.la, c, 0, kn), E.cLa * pronta * fimLa) + some(caixinha(cx.t, c, 0, kn), E.cT * pronta * fimAz * fimLa);
  nomes += conta(cx.az, valendo(N.az, az), fica(E.a1, E.a3)) + conta(cx.la, valendo(N.la, la), fica(E.l1, E.l3)) + conta(cx.t, valendo(N.t, tt), fica(E.a2, E.a4, E.l2, E.l4));

  // onde está a boca: enquanto leva um número ele abaixa um pouco a cabeça
  const NUMEROS = [E.a1, E.a2, E.a3, E.a4, E.l1, E.l2, E.l3, E.l4], quem = Math.max(...NUMEROS.map(envolve)), B = pose(H, E, extra, z); B.cabeca = ato ? ato.cabeca : 9 * quem - 5 * suave(E.fim); const b0 = boca(B);
  // os dois caminhos: 3 sobre 5 vezes 2 sobre 4; 2 sobre 5 vezes 1 sobre 4
  const t = 28 * u, esc = (x, y, s, cl = '') => mao(x, y, s, { c: (cl + ' semh').trim(), t }), barra = (x, y, w = 15) => `<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:${(1.9 * Math.min(1, u + 0.1)).toFixed(2)}" x1="${(x - w * u).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + (w + 4) * u).toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  const cima = (x, y) => ({ x, y: y - 10 * u, l: 'mao', dx: TN, t }), baixo = (x, y) => ({ x, y: y + 24 * u, l: 'mao', dx: TN, t }), sinal = (x, y, s) => esc(x, y + 7 * u, s), quadro = (d, s) => caixinha(d.x + TN, d.y, s, u);
  /** número colorido que fica na cor da tinta enquanto está no quadradinho azul (q = quanto da cor) */
  const cor2 = (d, s, k, q) => (q >= 1 ? esc(d.x, d.y, s, k) : esc(d.x, d.y, s).replace('style="', `style="fill:color-mix(in srgb,var(--lv-${k}) ${Math.round(100 * q)}%,var(--cad-tinta));`));
  /** o número na língua: da contagem, por cima da caixa, até a fração; `rota` = os meios do caminho. Ela passa pelos vãos, nunca por cima de outro número */
  const MEIO = 7.5; let alvo = null;
  const leva = (q, col, d, s, rota) => {
    if (q <= 0 || q >= 1) return; const v = noAr(q), r = [[cx[col], c - MEIO * kn], ...rota, [d.x + TN, d.y - MEIO * u]], por = esquinas(r.map(([x, y], i) => [i === r.length - 1 ? d.x : x, y + MEIO * (i ? u : kn)]), 14), fim = v >= 1, k = fim ? u : kn, P = r[fim ? r.length - 1 : 0];
    alvo = levando(q, viaja(v, { x: cx[col], y: c, l: 'm', t: LT.num }, d, s, { por }), [P[0], P[1], 19 * k, 25 * k], [0, 0], b0, (m) => passou(r, m)); voo += alvo.svg;
  };
  const linhaDaConta = (y, i0, P, X, res, cs, col) => {
    const L = [cima(F1, y), baixo(F1, y), cima(F2, y), baixo(F2, y)], aberto = P.map((q) => Math.min(1, q * 12)), some1 = 1 - Math.min(1, res * 3), porta = y === y1 ? [[GX, M.galho - 28]] : [];
    nomes += some(bola([M.ico[0], y], i0, 0.6 * u, '-fio') + bola([M.ico[1], y], i0, 0.6 * u, '-fio'), i0 ? Math.max(aberto[0], E.duo) : aberto[0]);
    o += some(barra(F1, y), aberto[0]) + some(barra(F2, y), aberto[2]) + L.map((d, i) => some(quadro(d), aberto[i < 2 ? 0 : 2] * (i < 2 ? 1 - aberto[2] : 1) * some1)).join('');
    // a 1.ª fração, por cima ou por baixo das duas bolinhas; a 2.ª, por cima ou por baixo da 1.ª fração
    const V1 = [y - 22 * u, y + 27 * u, y - 43 * u, y + 40 * u];
    L.forEach((d, i) => { leva(P[i], i % 2 ? 't' : col, d, X[i], [...porta, [GX, V1[i]], ...(i < 2 ? [] : [[F2 + TN, V1[i]]])]); nomes += noAr(P[i]) >= 1 ? esc(d.x, d.y, X[i]) : ''; });
    const topo = cima(F3, y), pe = baixo(F3, y), q = 1 - E.res * (1 - E.fim);
    nomes += some(mao((F1 + F2) / 2 - 1 * u, y + 11.5 * u, '·', { c: 'semh', t: 1.6 * t }), aberto[2]) + some(sinal(F2 + 33 * u, y, '='), fase(res, 0, 0.2)) + some(cor2(topo, X[4], cs, q), fase(res, 0.05, 0.3)) + some(barra(F3, y, 18) + cor2(pe, N.pt, cs, q), fase(res, 0.1, 0.35));
    o += some(quadro(topo) + quadro(pe, N.pt), E.res * (1 - E.fim));
  };
  linhaDaConta(y1, 0, [E.a1, E.a2, E.a3, E.a4], [N.az, N.t, N.az2, N.t2, N.pa], E.pa, 'sen', 'az');
  linhaDaConta(y2, 3, [E.l1, E.l2, E.l3, E.l4], [N.la, N.t, N.la2, N.t2, N.pl], E.pl, 'cos', 'la');
  // um caso ou o outro: com o 6 e o 2 acesos lá em cima, a soma se escreve embaixo, cada um na cor do caso dele
  { const y = y3, X = (v) => G + v * u, d6 = cima(X(-20), y), d2 = cima(X(20), y), d20 = baixo(X(2), y), k5 = 1.5, r5 = [y - 10 * u, y + 34 * u].map((yy) => ({ x: X(126.5), y: yy, l: 'mao', dx: TN, t: t * k5 })), esc5 = (d, s) => mao(d.x, d.y, s, { c: 'semh', t: t * k5 }); // a resposta é a maior letra da conta
    o += some(r5.map((d) => caixinha(d.x + TN, d.y, 0, u * k5)).join(''), E.fim) + some(barra(G, y, 26), E.s1);
    nomes += some(cor2(d6, N.pa, 'sen', 1), E.s1) + some(esc(X(2), y - 10 * u, '+') + cor2(d2, N.pl, 'cos', 1), E.s2) + some(esc(d20.x, d20.y, N.pt), E.s2) + some(sinal(X(39), y, '=') + esc(X(69), y - 10 * u, N.soma) + barra(X(67), y, 13) + esc(X(69), y + 24 * u, N.pt), fase(E.s20, 0, 0.35)) + some(sinal(X(95), y, '=') + esc5(r5[0], N.s1) + barra(X(126), y, 15) + esc5(r5[1], N.s2), E.fim); }

  // para onde olha o olho de cá: a bola, o número ou a conta que aparece; o de lá fica no aluno. Com a pálpebra fechada, ele sorteia sem ver
  const O = [b0[0] - 16 * Z, b0[1] - 15 * Z], rumo = ([x, y], k) => { const D = Math.hypot(x - O[0], y - O[1]) || 1; return [(x - O[0]) / D * k, (y - O[1]) / D * k]; }, ALVOS = [[E.pa, [F3, y1]], [E.pl, [F3, y2]], [E.s1, [F3, y1]], [E.s2, [F3, y2]], [E.s20, [G + 67 * u, y3]], [E.fim, [G + 126 * u, y3]]];
  let olhar = [0.12, 0.04]; const soma = (ponto, k) => { const r = rumo(ponto, 1); olhar = [mix(olhar[0], r[0], k), mix(olhar[1], r[1], k)]; };
  for (const [q, ponto] of ALVOS) soma(ponto, envolve(q)); if (ato) soma(ato.alvo, envolve(qAto)); if (alvo) soma(alvo.onde, quem);
  const pisca = (q, em) => { const d = Math.abs(q - em) / 0.1; return d < 1 ? 1 - d : 0; };
  const eu = camaleao({ ...B, olhar, longe: [0, 0.15], boca: ato && ato.boca > 0 ? Math.max(ato.boca, falando(E)) : Math.max(falando(E), alvo ? 0.9 * lim(alvo.sai * 3) : 0), fecha: ato ? ato.fecha : Math.max(pisca(E.oi, 0.55), pisca(E.a2, 0.5), pisca(E.l4, 0.4)) }, ato?.ponta ? lingua(b0, ato.ponta, ato.peso || 0) : alvo ? linguaPor(alvo.pts, alvo.sai) : '');
  const g = galho({ x0: M.A - 98, x1: M.B - 12, tronco: M.A - 50, y: M.galho }, chao);
  return p('caixa-lisa', caixa) + dentro + p('frente-lisa', caixa) + p('bandeja', bandeja) + pousada + p('bandeja-frente', bandeja) + g.fio + eu.tras + g.svg + fora + luzes + o + eu.frente + nomes + voo;
};

/** a fala dele: o balão fica à direita da cabeça, em cima da caixa, e não sai do lugar enquanto ele vai e volta. `z` = quanto a folha encolhe a figura na tela */
export const nota = (H, { k: m, pedacos, E }, { z = 1, extra = 0 } = {}) => {
  const M = medidas(H, extra, z), { t1, t2, salta } = letras(z), alto = 0.74 * t1 + salta + 0.24 * t2 + 18, b = boca(pose(H, E, extra, z));
  // o balão nasce com uma linha e cresce junto com a segunda, para nunca parecer que falta texto
  const linha2 = [1, 1, E.sai, E.saiB, E.volta, E.sai2, E.sai3, E.volta2].map((q, i) => (i < 2 ? 1 : lim(q * 8 - 6.8)))[m];
  return balao(pedacos, dito(linha.M[m], E), { linha2, antes: linha.M[m - 1]?.partes, x: M.B + 14, y: M.galho - 38 - alto, boca: [b[0] + 2, b[1] - 1], cor: ['', 'sen', 'sen', 'sen', 'cos', 'cos', 'cos', ''][m], t1, t2, salta });
};
