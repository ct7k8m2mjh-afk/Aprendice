/**
 * A caixa que perde uma bola: por que a segunda fração tem 4 embaixo. O camaleão do Aprendice tira duas bolas com a língua, uma de cada vez,
 * sem olhar e sem devolver (dono, 30/12/2026: "Coloque um mascote camaleao fazendo isso"). As contagens ficam escritas embaixo da caixa
 * (azuis, laranja e total), mudam à vista quando a bola sai, e são elas que viajam para as frações: é daí que vem o 2 sobre 4. Depois ele
 * devolve as bolas, saem duas laranja, e as duas chances se somam. A conta inteira fica na tela no fim.
 * Quem ensina é ele (dono, 30/12/2026: "Eu quero que o camaleao explique"): a frase sai da boca dele num balão, ele olha para o aluno quando
 * começa a falar e aponta o número na hora em que ele vai para a conta (fala.mjs).
 * O bicho está em camaleao.mjs; a sequência do bote, em bote.mjs e OBJETOS-2.md; os tamanhos de letra, em letras.mjs.
 */
import { texto, mao, some, viaja, esquinas, caixinha, deixa } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { letras, TELA } from './letras.mjs';
import { monta } from './tempo.mjs';
import { camaleao, galho, lingua, boca, olho, naCabeca, pecas as doBicho } from './camaleao.mjs';
import { comVoz, dito, falando, braco, balao } from './fala.mjs';
import { tira, devolve, TIRA, DEVOLVE, UMA, SAIU, CAIU } from './bote.mjs';
export const cena = 'G20-2';
export const desc = 'Uma caixa com 3 bolas azuis e 2 laranja; um camaleão tira duas com a língua, sem devolver. Azul e azul: 3 sobre 5 vezes 2 sobre 4, que dá 6 sobre 20. Laranja e laranja: 2 sobre 5 vezes 1 sobre 4, que dá 2 sobre 20. A mesma cor é um caso ou o outro: 6 mais 2, sobre 20, que dá 8 sobre 20, ou 2 sobre 5.';
export const alturas = [330];
export const pecas = ['caixa-lisa', 'frente-lisa', 'azul', 'laranja', 'azul-fio', 'laranja-fio', 'bandeja', 'bandeja-frente'].map((x) => 'caixa/' + x).concat(doBicho.filter((x) => !/corpo/.test(x)), 'camaleao/corpo-fala', 'camaleao/corpo-fala-fio');
/** a língua sai num estalo: a ponta dela anda até 50 px por quadro (as bolas, até 12: cena-caixa.test.ts) */
export const rapido = 50;
/** a 1ª linha da frase, na tela */
export const letra = TELA.nota[0];
const AZ = 3, LA = 2;
export const numeros = () => { const t = AZ + LA; return { az: AZ, la: LA, t, az2: AZ - 1, la2: LA - 1, t2: t - 1, az3: AZ - 2, la3: LA - 2, t3: t - 2, pa: AZ * (AZ - 1), pl: LA * (LA - 1), pt: t * (t - 1), soma: AZ * (AZ - 1) + LA * (LA - 1), s1: (AZ * (AZ - 1) + LA * (LA - 1)) / 4, s2: (t * (t - 1)) / 4 }; };
export const dados = ['az', 'la', 't']; // o que a frase dá de saída
const SAI = (depois) => ({ ate: 1, em: TIRA, reto: true, conta: 0.1, ...(depois ? { depois } : {}) }), VOLTA = () => ({ ate: 1, em: DEVOLVE, reto: true, conta: 0.1 });
const V = (em, depois) => ({ ate: 1, em, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
export const roteiro = {
  comeco: { mira: 0, m1: 0, m2: 0, m3: 0, m4: 0, oi: 0, duo: 0, cAz: 0, cT: 0, cLa: 0, a1: 0, a2: 0, sai: 0, a3: 0, a4: 0, saiB: 0, pa: 0, volta: 0, l1: 0, l2: 0, sai2: 0, l3: 0, l4: 0, sai3: 0, pl: 0, volta2: 0, s1: 0, s2: 0, s3: 0, s20: 0, res: 0, fim: 0 },
  momentos: [
    { fala: ['Tiro duas:', { com: 'oi', t: ' chance da mesma cor?' }], luz: { mira: 1 }, move: { oi: { ate: 1, em: 0.8, reto: true, conta: 1.55 } } },
    { fala: ['Primeira azul:', { com: 'a1', t: ' são {az}' }, { com: 'a2', t: ' em {t}.' }], luz: { cAz: 1, cT: 1 }, move: { a1: { ...V(1.5), apos: 0.55 }, a2: V(1.2, 'a1') } },
    { fala: ['Tiro uma:', { com: 'a3', t: ' sobram {az2}' }, { com: 'a4', t: ' em {t2}.' }], luz: { m1: 1, cAz: 1, cT: 1 }, move: { sai: SAI(), a3: V(1.6, 'sai'), a4: V(1.2, 'a3') } },
    { fala: ['E outra azul:', { com: 'pa', t: ' multiplico.' }], luz: { m2: 1, cAz: 1, cT: 1 }, move: { saiB: SAI(), pa: { ate: 1, em: 1, reto: true, conta: true, depois: 'saiB' } } },
    { fala: ['Primeira laranja:', { com: 'l1', t: ' são {la}' }, { com: 'l2', t: ' em {t}.' }], luz: { duo: 1, cLa: 1, cT: 1 }, move: { volta: VOLTA(), l1: V(1.5, 'volta'), l2: V(1.2, 'l1') } },
    { fala: ['Tiro uma:', { com: 'l3', t: ' sobra {la2}' }, { com: 'l4', t: ' em {t2}.' }], luz: { m3: 1, cLa: 1, cT: 1 }, move: { sai2: SAI(), l3: V(1.6, 'sai2'), l4: V(1.2, 'l3') } },
    { fala: ['E outra laranja:', { com: 'pl', t: ' multiplico.' }], luz: { m4: 1, cLa: 1, cT: 1 }, move: { sai3: SAI(), pl: { ate: 1, em: 0.8, reto: true, conta: true, depois: 'sai3' } } },
    { fala: ['Somo as duas:', { com: 'fim', t: ' {s1} em {s2}.' }], luz: { res: 1 }, move: { volta2: VOLTA(), s1: V(1.1, 'volta2'), s2: V(0.9, 's1'), s3: V(0.8, 's2'), s20: { ate: 1, em: 0.7, reto: true, conta: 1, depois: 's3' }, fim: { ate: 1, em: 0.8, reto: true, depois: 's20' } } },
  ],
};
export const linha = comVoz(monta(roteiro, numeros), ['a1', 'a2', 'a3', 'a4', 'pa', 'l1', 'l2', 'l3', 'l4', 'pl', 's1', 's2', 's3', 's20', 'fim']);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p), m2 = (a, b, p) => [mix(a[0], b[0], p), mix(a[1], b[1], p)], CX = 0.74;
/** A conta é a informação que mais importa, e por isso é a maior letra da cena, até onde o lugar deixa (dono, 30/12/2026: "entender quais infrmacoes tem prioridade deixando as com uma fonte maior que as outras"). O palco: o bicho (x = o meio dele, y = o galho), a bandeja, a borda da parede da frente da caixa (bx, by), as contagens e as linhas da conta. A largura a mais da folha separa os dois lados */
export const medidas = (H, extra = 0, z = 1) => {
  const LT = letras(z), e = -extra / 2, a = 0.75 * e, chao = 222, bx = 321 + a * 0.6, by = chao - 37, esq = 410 + a * 0.3, u = Math.min(LT.u * 1.16, (607 - e - esq) / 204), y0 = 34 * u + (292 - 236 * u) / 2, L = esq + (607 - e - esq - 204 * u) / 2;
  return { u, chao, bicho: { x: 107.5 + e * 0.9, y: chao - 91 }, bx, by, R: 16.5 * CX, bolaY: by - 7.4, band: { x: 193 + a * 0.85, y: chao - 29.8, bola: chao - 24 }, nome: chao + 5 + 0.78 * LT.rot, c: chao + 5 + 0.78 * LT.rot + 1.3 * LT.num, cx: { az: bx - 66, la: bx, t: bx + 66 }, y1: y0, y2: y0 + 82 * u, y3: y0 + 166 * u, F: [L + 59 * u, L + 113 * u, L + 179 * u], ico: [L + 9 * u, L + 28 * u], G: L + 53 * u };
};
/** o valor escrito que troca à vista: `muda` = [[quanto andou, em que ponto troca, valor novo], …] na ordem; o velho some antes de o novo entrar */
const valendo = (v0, muda, w = 0.045) => { let o = [[v0, 1]]; for (const [q, em, v] of muda) { const p = fase(q, em - w, em + w); if (p <= 0) break; o = p >= 1 ? [[v, 1]] : p < 0.5 ? [[o[0][0], 1 - 2 * p]] : [[v, 2 * p - 1]]; } return o; };

export const desenho = (H, E = linha.fim, extra = 0, z = 1) => {
  const M = medidas(H, extra, z), { bx, by, R, bolaY, band, c, cx, y1, y2, y3, F: [F1, F2, F3], G, u, chao, bicho } = M, N = numeros(), LT = letras(z), TN = 2.9 * u, kn = LT.num / 21;
  let o = '', nomes = '', voo = '';
  const p = (nome, k) => ilustra('caixa/' + nome, k), bola = ([x, y], i, k = 1, fio = '') => p((i < AZ ? 'azul' : 'laranja') + fio, { x, y, w: 37 * CX * k, h: 37 * CX * k });
  // as bolas em fila na caixa e os dois lugares da bandeja: a primeira que sai rola para a direita
  const lugar = [0, 1, 2, 3, 4].map((i) => [bx + (i - 2) * 24.8, bolaY]), band2 = [[band.x + 12.6, band.bola], [band.x - 12.6, band.bola]];
  const casos = [{ i: [2, 1], sai: [E.sai, E.saiB], volta: E.volta }, { i: [4, 3], sai: [E.sai2, E.sai3], volta: E.volta2 }], onde = lugar.slice(), solta = new Set();
  let ato = null; // o que o camaleão está fazendo agora
  for (const K of casos) {
    K.i.forEach((i, k) => { const q = K.sai[k]; if (q <= 0 || K.volta >= 1) return; if (q < 1) { ato = tira(q, bicho, lugar[i], band2[k], R); onde[i] = ato.bola; } else onde[i] = band2[k]; solta.add(i); });
    if (K.volta > 0 && K.volta < 1) { ato = devolve(K.volta, bicho, [1, 0].map((k) => ({ de: band2[k], para: lugar[K.i[k]] })), R); [1, 0].forEach((k, j) => { onde[K.i[k]] = ato.bolas[j]; }); }
  }
  // para onde ele olha: para o aluno, para a bola ou para o número que viaja; o olho dá um salto e fica
  const ol = olho({ ...bicho, cabeca: 0 }), rumo = ([x, y]) => { const D = Math.hypot(x - ol[0], y - ol[1]) || 1, f = Math.min(1, D / 60); return [(x - ol[0]) / D * f, (y - ol[1]) / D * f]; }, vai = (de, ate) => (q) => [mix(de[0], ate[0], suave(q)), mix(de[1], ate[1], suave(q))];
  const daConta = (col, x, y) => vai([cx[col], c], [x, y]), naBandeja = (k) => () => band2[k];
  const OLHA = [[E.a1, daConta('az', F1, y1)], [E.a2, daConta('t', F1, y1 + 20)], [E.sai, naBandeja(0), E.m1, 2], [E.a3, daConta('az', F2, y1)], [E.a4, daConta('t', F2, y1 + 20)], [E.saiB, naBandeja(1), E.m2, 1], [E.pa, () => [F3, y1]], [E.volta, () => lugar[2]], [E.l1, daConta('la', F1, y2)], [E.l2, daConta('t', F1, y2 + 20)], [E.sai2, naBandeja(0), E.m3, 4], [E.l3, daConta('la', F2, y2)], [E.l4, daConta('t', F2, y2 + 20)], [E.sai3, naBandeja(1), E.m4, 3], [E.pl, () => [F3, y2]], [E.volta2, () => lugar[4]], [E.s1, vai([F3, y1], [G, y3])], [E.s2, vai([F3, y2], [G + 20, y3])], [E.s3, vai([F3, y2], [G, y3 + 20])], [E.s20, () => [G + 66 * u, y3]], [E.fim, () => [G + 126 * u, y3]]];
  const FRENTE = [0.12, 0.04]; let olhar = [mix(FRENTE[0], rumo(lugar[2])[0], E.mira), mix(FRENTE[1], rumo(lugar[2])[1], E.mira)];
  for (const [q, f, m = 0, i] of OLHA) if (q > 0 || m > 0) { const r = rumo(q <= 0 ? lugar[i] : ato && q < 1 ? ato.alvo : f(q)), k = Math.max(m, fase(q, 0, 0.09)); // `m` = a frase acendeu: ele já olha para a bola que vai tirar
    olhar = [mix(olhar[0], r[0], k), mix(olhar[1], r[1], k)]; }
  olhar = [mix(olhar[0], FRENTE[0], fase(E.fim, 0.6, 1)), mix(olhar[1], FRENTE[1], fase(E.fim, 0.6, 1))]; // no fim, volta para o aluno
  const eu = E.eu || 0, gesto = E.mao || 0; olhar = [mix(olhar[0], FRENTE[0], ato ? 0 : eu), mix(olhar[1], FRENTE[1], ato ? 0 : eu)]; // falando, ele olha para o aluno
  // para onde a mão aponta: vai com o número, e passa de um alvo ao outro sem salto
  let mira = [cx.az, c]; const parte = (de, ate) => (q) => m2(de, ate, suave(fase(q, 0.12, 1)));
  for (const [q, f, lit = 0] of [[E.a1, parte([cx.az, c], [F1, y1])], [E.a2, parte([cx.t, c], [F1, y1 + 20])], [E.a3, parte([cx.az, c], [F2, y1]), E.m1], [E.a4, parte([cx.t, c], [F2, y1 + 20])], [E.pa, () => [F3, y1], E.m2], [E.l1, parte([cx.la, c], [F1, y2]), E.duo], [E.l2, parte([cx.t, c], [F1, y2 + 20])], [E.l3, parte([cx.la, c], [F2, y2]), E.m3], [E.l4, parte([cx.t, c], [F2, y2 + 20])], [E.pl, () => [F3, y2], E.m4], [E.s1, vai([F3, y1], [G, y3]), E.res], [E.s2, vai([F3, y2], [G + 20, y3])], [E.s3, vai([F3, y2 + 20], [G, y3 + 20])], [E.s20, () => [G + 66 * u, y3]], [E.fim, () => [G + 126 * u, y3]]]) if (q > 0 || lit > 0) mira = m2(mira, f(q), Math.max(lit, suave(fase(q, 0, 0.24)))); // `lit` = a frase acendeu: a mão já sobe para o lugar de onde o número vai sair
  const pisca = (q, em) => { const d = Math.abs(q - em) / 0.1; return d < 1 ? 1 - d : 0; }, giro = Object.entries({ oi: 1, a1: 1, a2: -1, a3: 1, a4: -1, l1: 1, l2: -1, l3: 1, l4: -1, sai: -1.4, saiB: -1.4, sai2: -1.4, sai3: -1.4, volta: 1.2, volta2: 1.2, s1: 1, s2: -1, s3: 1 }).reduce((a, [k, v]) => a + v * Math.sin(2 * Math.PI * E[k]), 0);
  const pose = { ...bicho, olhar, cauda: 3.6 * giro, cabeca: -4 * suave(E.fim) - 5 * suave(gesto) * (1 - E.fim) + 3 * falando(E), boca: falando(E), fecha: Math.max(pisca(E.oi, 0.55), pisca(E.a2, 0.5), pisca(E.l1, 0.5), pisca(E.l4, 0.4), pisca(E.s2, 0.5)), ...(ato ? { cabeca: ato.cabeca, boca: ato.boca, fecha: ato.fecha } : {}) };
  // a bola que ainda não passou da borda fica atrás da parede da frente
  let dentro = '', fora = '', pousada = ''; const naCaixa = ([x, y]) => y + R + 1 > by && x > bx - 71;
  onde.forEach((q, i) => { const livre = solta.has(i); if (!livre || naCaixa(q)) dentro += bola(q, i); else if (q[1] + R > band.bola + 4 && Math.abs(q[0] - band.x) < 34) pousada += bola(q, i); else fora += bola(q, i) + some(bola(q, i, 1, '-fio'), lim(Math.min(q[0] > bx - 90 ? (by - q[1] - R) / 30 : 1, (band.bola - 9 - q[1]) / 40))); }); // o fio claro só no ar: no escuro ele solta a bola do fundo
  const caixa = { x: bx, y: by, w: 198.67 * CX, h: 134.33 * CX, px: 0.5061, py: 0.6068 };
  const bandeja = { x: band.x, y: band.y, w: 126 * CX, h: 46.33 * CX, py: 0.13 };
  o += p('caixa-lisa', caixa) + dentro + p('frente-lisa', caixa) + p('bandeja', bandeja) + pousada + p('bandeja-frente', bandeja) + fora + camaleao(pose, galho(bicho, chao), ato?.ponta ? lingua(boca(pose), ato.ponta, ato.peso || 0) : '', braco(bicho, mira, gesto));
  // as contagens, que mudam quando a bola sai e quando ela volta
  const S = (SAIU[0] + SAIU[1]) / 2 / TIRA, W1 = CAIU / DEVOLVE, W2 = (UMA + CAIU) / DEVOLVE, az = [[E.sai, S, N.az2], [E.saiB, S, N.az3], [E.volta, W1, N.az2], [E.volta, W2, N.az]], la = [[E.sai2, S, N.la2], [E.sai3, S, N.la3], [E.volta2, W1, N.la2], [E.volta2, W2, N.la]], tt = [[E.sai, S, N.t2], [E.saiB, S, N.t3], [E.volta, W1, N.t2], [E.volta, W2, N.t], [E.sai2, S, N.t2], [E.sai3, S, N.t3], [E.volta2, W1, N.t2], [E.volta2, W2, N.t]];
  const conta = (x, l, k) => l.map(([v, op]) => some(texto(x, c, v, { c: 'm semh', solto: true, t: LT.num }), op * k)).join(''), ny = M.nome;
  nomes += texto(cx.az, ny, 'azuis', { c: 'sen', solto: true, t: LT.rot }) + texto(cx.la, ny, 'laranja', { c: 'cos', solto: true, t: LT.rot }) + texto(cx.t, ny, 'total', { solto: true, t: LT.rot });
  const pronta = 1 - E.duo * (1 - fase(E.volta, 0.92, 1)); // depois das azuis, as contagens só acendem com a caixa cheia de novo
  o += some(caixinha(cx.az, c, 0, kn), E.cAz) + some(caixinha(cx.la, c, 0, kn), E.cLa * pronta) + some(caixinha(cx.t, c, 0, kn), E.cT * pronta);
  nomes += conta(cx.az, valendo(N.az, az), deixa(E.a1) * deixa(E.a3)) + conta(cx.la, valendo(N.la, la), deixa(E.l1) * deixa(E.l3)) + conta(cx.t, valendo(N.t, tt), deixa(E.a2) * deixa(E.a4) * deixa(E.l2) * deixa(E.l4));
  // os dois caminhos: 3 sobre 5 vezes 2 sobre 4; 2 sobre 5 vezes 1 sobre 4
  const t = 28 * u, esc = (x, y, s, cl = '') => mao(x, y, s, { c: (cl + ' semh').trim(), t }), barra = (x, y, w = 15) => `<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:${(1.9 * Math.min(1, u + 0.1)).toFixed(2)}" x1="${(x - w * u).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + (w + 4) * u).toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  const cima = (x, y) => ({ x, y: y - 10 * u, l: 'mao', dx: TN, t }), baixo = (x, y) => ({ x, y: y + 24 * u, l: 'mao', dx: TN, t }), sinal = (x, y, s) => esc(x, y + 7 * u, s), quadro = (d, s) => caixinha(d.x + TN, d.y, s, u);
  /** número colorido que fica na cor da tinta enquanto está no quadradinho azul (q = quanto da cor) */
  const cor2 = (d, s, k, q) => (q >= 1 ? esc(d.x, d.y, s, k) : esc(d.x, d.y, s).replace('style="', `style="fill:color-mix(in srgb,var(--lv-${k}) ${Math.round(100 * q)}%,var(--cad-tinta));`));
  const chega = (q, d, s) => (q >= 1 ? esc(d.x, d.y, s) : ''), daqui = (col) => ({ x: cx[col], y: c, l: 'm', t: LT.num });
  /** o número de cima passa por baixo das contagens, sem tocar em nenhuma, e sobe à direita da fração */
  const sob = c + 1.5 + 25 * kn, porBaixo = (de, d) => esquinas([[de.x, de.y], [de.x, sob], [d.x + 30 * u, sob], [d.x + 30 * u, d.y], [d.x, d.y]], 18);
  const linhaDaConta = (y, i0, P, X, res, cs, col) => {
    const L = [cima(F1, y), baixo(F1, y), cima(F2, y), baixo(F2, y)], aberto = P.map((q) => Math.min(1, q * 12)), some1 = 1 - Math.min(1, res * 3);
    nomes += some(bola([M.ico[0], y], i0, 0.6 * u, '-fio') + bola([M.ico[1], y], i0, 0.6 * u, '-fio'), i0 ? Math.max(aberto[0], E.duo) : aberto[0]);
    o += some(barra(F1, y), aberto[0]) + some(barra(F2, y), aberto[2]) + L.map((d, i) => some(quadro(d), aberto[i < 2 ? 0 : 2] * (i < 2 ? 1 - aberto[2] : 1) * some1)).join('');
    const de = [daqui(col), daqui('t'), daqui(col), daqui('t')];
    // o de cima dá a volta por baixo das contagens e o de baixo entra por baixo: nenhum passa pelo lugar do outro
    L.forEach((d, i) => { voo += viaja(P[i], de[i], d, X[i], i % 2 ? { sai: [70, 16], chega: [-4, 280 - d.y] } : { por: porBaixo(de[i], d) }); nomes += chega(P[i], d, X[i]); });
    const topo = cima(F3, y), pe = baixo(F3, y), q = 1 - E.res * (1 - E.fim);
    nomes += some(mao((F1 + F2) / 2 - 1 * u, y + 11.5 * u, '·', { c: 'semh', t: 1.6 * t }), aberto[2]) + some(sinal(F2 + 33 * u, y, '='), fase(res, 0, 0.2)) + some(cor2(topo, X[4], cs, q), fase(res, 0.05, 0.3) * (cs === 'sen' ? deixa(E.s1) : deixa(E.s2))) + some(barra(F3, y, 18) + (cs === 'cos' ? some(cor2(pe, N.pt, cs, q), deixa(E.s3)) : esc(pe.x, pe.y, N.pt, cs)), fase(res, 0.1, 0.35));
  };
  linhaDaConta(y1, 0, [E.a1, E.a2, E.a3, E.a4], [N.az, N.t, N.az2, N.t2, N.pa], E.pa, 'sen', 'az');
  linhaDaConta(y2, 3, [E.l1, E.l2, E.l3, E.l4], [N.la, N.t, N.la2, N.t2, N.pl], E.pl, 'cos', 'la');
  // um caso ou o outro: o 6 e o 2 vão para a soma, embaixo; o 6 desce entre o 2 sobre 20 e a argola do caderno
  { const y = y3, X = (v) => G + v * u, d6 = cima(X(-20), y), d2 = cima(X(20), y), d20 = baixo(X(2), y), ab = Math.min(1, E.s1 * 10), luz = E.res * (1 - E.fim), r5 = [cima(X(126), y), baixo(X(126), y)];
    voo += viaja(E.s1, cima(F3, y1), d6, N.pa, { por: esquinas([[F3, y1 - 10 * u], [F3 + 30.5 * u, y1 - 10 * u], [F3 + 30.5 * u, d6.y], [d6.x, d6.y]], 24 * u) }) + viaja(E.s2, cima(F3, y2), d2, N.pl, { sai: [40 * u, -30 * u], chega: [190 * u, 30 * u] }) + viaja(E.s3, baixo(F3, y2), d20, N.pt, { sai: [20 * u, 60 * u], chega: [80 * u, 16 * u] });
    o += some(quadro(baixo(F3, y2), N.pt) + quadro(cima(F3, y1)) + quadro(cima(F3, y2)), luz) + some(quadro(d6) + quadro(d2), ab * (1 - E.fim)) + some(quadro(d20, N.pt), Math.min(1, E.s3 * 10) * (1 - E.fim)) + some(r5.map((d) => quadro(d)).join(''), E.fim) + some(barra(G, y, 26), ab);
    nomes += (E.s1 >= 1 ? cor2(d6, N.pa, 'sen', E.fim) : '') + (E.s2 >= 1 ? cor2(d2, N.pl, 'cos', E.fim) : '') + some(esc(X(2), y - 10 * u, '+'), Math.min(1, E.s2 * 10)) + chega(E.s3, d20, N.pt) + some(sinal(X(40.5), y, '=') + esc(X(68), y - 10 * u, N.soma) + barra(X(66), y, 14) + esc(X(68), y + 24 * u, N.pt), fase(E.s20, 0, 0.35)) + some(sinal(X(95), y, '=') + esc(r5[0].x, r5[0].y, N.s1) + barra(X(124), y, 12) + esc(r5[1].x, r5[1].y, N.s2), E.fim); }
  return o + nomes + voo;
};

/** a fala dele: o balão fica ao lado da cabeça, em cima da caixa, e a cauda mira a boca. `z` = quanto a folha encolhe a figura na tela */
export const nota = (H, { k: m, pedacos, E }, { z = 1, extra = 0 } = {}) => {
  const { bicho } = medidas(H, extra, z), { t1, t2, salta } = letras(z);
  return balao(pedacos, dito(linha.M[m], E), { antes: linha.M[m - 1]?.partes, x: bicho.x + 100, y: bicho.y - 111, boca: naCabeca([1066, 405], { ...bicho, cabeca: 0 }), cor: ['', 'sen', 'sen', 'sen', 'cos', 'cos', 'cos', ''][m], t1, t2, salta });
};
