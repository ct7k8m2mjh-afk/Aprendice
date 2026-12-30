/**
 * O muro (regra de três inversa): o mesmo muro de 60 blocos, com 6 pedreiros e depois com 4. Cada pedreiro põe 1 bloco por dia, então
 * entram 6 blocos por dia, ou 4. A folhinha conta os dias e o número embaixo do muro conta os blocos; são eles que vão para a conta
 * (dono, 30/12/2026). O muro tem 6 fiadas de 10.
 * O MOVIMENTO segue a obra de verdade ("fazer as pessoas trocarem de lugar na fila e seguir a realidade", 30/12/2026): a sequência está em
 * OBJETOS-2.md, a agenda de cada pedreiro em obra.mjs e o corpo que anda, abaixa e carrega em pedreiro.mjs.
 */
import { texto, mao, some, viaja, caixinha, deixa, seg, ret } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, fimDe, tamanhos } from './nota.mjs';
import { monta } from './tempo.mjs';
import { agenda, BH, BW, poses as gente, FIADA, FIADAS, FUNDO, lugarDoBloco, lugarNaPilha, naPilha, PALCO, TEMPO4, TEMPO6, vira } from './obra.mjs';
import { pedreiro } from './pedreiro.mjs';
export const cena = 'M02.2';
export const desc = 'Pedreiros levantam um muro de 60 blocos, cada um põe 1 bloco por dia. Com 6 pedreiros, o muro fica pronto em 10 dias: 6 vezes 10 dá 60 blocos. Dois vão embora. Com 4, o mesmo muro leva 60 sobre 4, que dá 15 dias. Menos gente, mais dias, e 6 vezes 10 é igual a 4 vezes 15: é inversa.';
export const alturas = [330];
export const pecas = ['tronco1', 'tronco2', 'tronco3', 'tronco4', 'tronco5', 'tronco6', 'bloco1', 'folhinha', 'chao', 'tufo'].map((x) => 'muro/' + x);
/** do terceiro dia em diante a obra está acelerada, como num filme em câmera rápida: a peça anda até 33 px por quadro (o comum é 9): é o pé que vai para a frente, ou o bloco que troca de lado na meia-volta */
export const rapido = 33;
const TUFO = [29.67, 17.67];
const P = 6, D = 10, S = 2;
export const numeros = () => { const total = P * D, ficam = P - S; return { um: 1, p: P, d: D, saem: S, ficam, total, dias: total / ficam, porDia6: Array.from({ length: D + 1 }, (_, i) => i * P), porDia4: Array.from({ length: total / ficam + 1 }, (_, i) => i * ficam), folhinha: Array.from({ length: total / ficam }, (_, i) => i + 1) }; };
export const dados = ['um', 'p', 'saem']; // o que a frase dá de saída
/** as duas obras: os seis no primeiro muro; os quatro que ficam, no muro do terreno ao lado */
export const FICAM = [0, 2, 4, 5], SAEM = [1, 3], OBRA6 = agenda({ quem: [0, 1, 2, 3, 4, 5], comBloco: true, tempo: TEMPO6 }), OBRA4 = agenda({ quem: FICAM, comBloco: false, tempo: TEMPO4 });
const UM = OBRA6.postos[0][0] + 0.42, FIM6 = OBRA6.fim + 0.18, FIM4 = OBRA4.fim + 0.18, r2 = (x) => Math.ceil(x * 100) / 100, NOVO = 520; // NOVO = a distância até o terreno ao lado
const V = (em, depois) => ({ ate: 1, em, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
export const roteiro = {
  comeco: { so: 0, um: 0, umJa: 0, seis: 0, todos: 0, dias: 0, dezJa: 0, dez: 0, sess: 0, volta: 0, vp: 0, vd: 0, vt: 0, dois: 0, sai: 0, saiJa: 0, quatro: 0, muda: 0, dias4: 0, quinzeJa: 0, volta4: 0, par: 0, div: 0, va: 0, vf: 0, vq: 0, un: 0, i4: 0, i15: 0, un2: 0 },
  momentos: [
    { fala: ['Um pedreiro, um dia:', { com: 'umJa', t: ' {um} bloco.' }], luz: { so: 1 }, move: { um: { ate: 1, em: r2(UM), reto: true, conta: 0.1 }, umJa: { ate: 1, em: 0.3, reto: true, depois: 'um' } } },
    { fala: ['{p} pedreiros:', { com: 'dezJa', t: ' {d} dias.' }], luz: { seis: 1 }, move: { todos: { ate: 1, em: 0.35, reto: true }, dias: { ate: 1, em: r2(FIM6 - UM), reto: true, conta: 0.1 }, dezJa: { ate: 1, em: 0.3, reto: true, depois: 'dias' }, volta: { ate: 1, em: r2(OBRA6.volta - FIM6), reto: true, conta: 0.1, depois: 'dias' } } },
    { fala: ['O muro inteiro:', { com: 'vp', t: ' {total} blocos.' }], luz: { seis: 1, dez: 1, sess: 1 }, move: { vp: V(1.2), vd: V(1, 'vp'), vt: { ...V(0.8, 'vd'), conta: true } } },
    { fala: ['Dois vão embora:', { com: 'saiJa', t: ' ficam {ficam}.' }], luz: { dois: 1 }, move: { sai: { ate: 1, em: 2, reto: true, conta: 0.1 }, saiJa: { ate: 1, em: 0.3, reto: true, depois: 'sai' }, muda: { ate: 1, em: 1.2, reto: true, conta: 0.1, depois: 'sai' } } },
    { fala: ['Mesmo muro, com {ficam}:', { com: 'quinzeJa', t: ' {dias} dias.' }], luz: { quatro: 1 }, move: { dias4: { ate: 1, em: r2(FIM4), reto: true, conta: 0.1 }, quinzeJa: { ate: 1, em: 0.3, reto: true, depois: 'dias4' }, volta4: { ate: 1, em: r2(OBRA4.volta - FIM4), reto: true, conta: 0.1, depois: 'dias4' } } },
    { fala: ['{total} blocos para {ficam}:', { com: 'va', t: ' divida.' }], luz: { div: 1 }, move: { va: V(0.8), vf: V(1.3, 'va'), vq: { ...V(1, 'vf'), conta: true }, un: { ate: 1, em: 0.3, reto: true, depois: 'vq' } } },
    { fala: ['Menos gente, mais dias:', { com: 'i4', t: ' é inversa.' }], luz: { par: 1 }, move: { i4: V(0.8), i15: { ...V(0.75, 'i4'), conta: true }, un2: { ate: 1, em: 0.3, reto: true, depois: 'i15' } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p), TN = 2.9;
/** o palco: g = a linha do chão, a primeira pessoa, o canto do muro, as contagens, a folhinha e a conta. A largura a mais da folha afasta os dois lados */
export const medidas = (H, extra = 0) => { const s = extra / 4; return { g: 122, c: 192, cx: { p: 131, b: 411, d: 592 + s }, conta: { p: 372 + s, d: 412 + s, t: 470 + s, y: 229, f: 386 + s, yf: 278, r: 456 + s }, s }; };
/** onde fica o bloco i do muro (o meio dele), de baixo para cima, com as juntas desencontradas */
export const lugar = (M, i) => { const { x, h } = lugarDoBloco(i); return [x, M.g - h]; };
/** quando os números trocam: [tempo, valor], um de cada vez. No primeiro dia, bloco a bloco; depois, no fim de cada dia */
const separa = (l) => l.reduce((o, [t, v]) => [...o, [Math.max(t, o.length ? o.at(-1)[0] + 0.18 : 0), v]], []);
const trocas = (A) => { const blocos = separa([...A.postos.slice(0, A.n).map(([t], i) => [t, i + 1]), ...A.dias.slice(1).map((t, d) => [t, (d + 2) * A.n])]); return { blocos, dias: blocos.slice(A.n - 1, -1).map(([t], d) => [t + 0.27, d + 2]) }; };
const TROCA6 = trocas(OBRA6), TROCA4 = trocas(OBRA4), GASTA = 0.08;
/** o número escrito no tempo t: o velho some antes de o novo entrar */
const valendo = (l, t, primeiro) => { let o = [[primeiro, 1]]; for (const [a, v] of l) { if (t < a) break; const p = (t - a) / GASTA; o = p >= 2 ? [[v, 1]] : p < 1 ? [[o.at(-1)[0], 1 - p]] : [[v, p - 1]]; } return o; };

/** quem sai de cena passa por trás da beirada do chão, como numa janela: não some no ar */
const recorta = (svg, a, b, g) => `<svg class="f-corte" x="${a}" y="-20" width="${b - a}" height="${g + 60}" overflow="hidden" style="overflow:hidden"><g transform="translate(${-a} 20)">${svg}</g></svg>`;

export const desenho = (H, E = linha.fim, extra = 0) => {
  const M = medidas(H, extra), { g, c, cx, conta: K, s } = M, N = numeros();
  let o = '', nomes = '', voo = '', atras = '', corpos = '';
  const p = (nome, k) => ilustra('muro/' + nome, k), W = 784, x0 = 32 - 2 * s, x1 = 636 + 2 * s;
  /** peça do terreno: o que passa da ponta do chão fica fora do quadro */
  const noTerreno = (nome, k) => { const a = k.x - (k.px ?? 0.5) * k.w, f = (v) => (v - a) / k.w; return p(nome, { ...k, corte: { x0: f(x0), x1: f(x1) } }); };
  const bloco = (x, y, cru) => (cru ? p : noTerreno)('bloco1', { x, y, w: BW * 1.16, h: BH * 1.286 });
  // em que ponto da obra estamos: t = segundos da agenda do muro da vez; `anda` = quanto já se andou até o terreno ao lado
  const outra = E.muda >= 1, t = outra ? E.dias4 * FIM4 + E.volta4 * (OBRA4.volta - FIM4) : E.um * UM + E.dias * (FIM6 - UM) + E.volta * (OBRA6.volta - FIM6), rm = 0.14, m = E.muda, vm = 1 / (1 - rm), passeio = m < rm ? vm * m * m / (2 * rm) : m > 1 - rm ? 1 - vm * (1 - m) ** 2 / (2 * rm) : vm * (m - rm / 2), embalo = lim(Math.min(m, 1 - m) / rm), NV = NOVO + 4 * s;
  // o chão, fechado nas pontas, com os tufos fora do lugar do muro
  const traco = (x, cor = '#301c16', w = 1.4) => seg(x, g - 0.5, x, g + 17.5, 'f-ax').replace('<line ', `<line style="stroke:${cor};stroke-width:${w}" `);
  const tufos = (dx) => { for (const [x, v] of [[x0 + 18, 1], [560 + s, -1], ...(s > 15 ? [[600 + 2 * s, 1]] : [])]) if (x + dx < x1 + 20 && x + dx > x0 - 20) o += noTerreno('tufo', { x: x + dx, y: g + 1.5, w: TUFO[0], h: TUFO[1], py: 1, sx: 1 }); };
  tufos(-passeio * NV); if (m > 0) tufos(NV * (1 - passeio));
  o += p('chao', { x: x0 - 8, y: g - 2.6, w: W, h: 22, px: 0, py: 0, corte: { x0: 8 / W, x1: (8 + x1 - x0) / W } }) + traco(x0 + 0.5) + traco(x1 - 0.5) + traco(x0 - 0.8, 'rgba(252,250,245,.6)', 1) + traco(x1 + 0.8, 'rgba(252,250,245,.6)', 1);
  /** um terreno: o contorno do muro que vai ser feito, a pilha e os blocos já assentados, `dx` px para o lado */
  const terreno = (B, tempo, dx) => {
    const [ma, mb, mc] = [PALCO.muro + dx, PALCO.muro + (FIADA + 0.5) * BW + dx, g - FIADAS * BH], cheio = fase(tempo, B.fim * 0.8, B.fim), dentro = (x) => Math.max(x0, Math.min(x1, x)), borda = (x) => some(seg(dentro(x), g - 2, dentro(x), mc, 'f-pj'), lim(Math.min(x - x0, x1 - x) / 40)); let r = '';
    if (mb > x0 && ma < x1) r += some(borda(ma) + some(seg(dentro(ma), mc, dentro(mb), mc, 'f-pj'), lim((Math.min(mb, x1) - Math.max(ma, x0)) / 40)) + borda(mb), 1 - cheio);
    for (const [h, i] of B.postos) if (tempo >= h) { const [x, y] = lugar(M, i); if (x + dx > x0 - BW && x + dx < x1 + BW) r += bloco(x + dx, y); }
    const n = Math.ceil(naPilha(B, tempo) / FUNDO); for (let v = 0; v < n; v++) { const q = lugarNaPilha(v); if (q.x + dx > x0 - BW && q.x + dx < x1 + BW) r += bloco(q.x + dx, g - q.h); }
    return r;
  };
  o += outra ? terreno(OBRA4, t, 0) : terreno(OBRA6, t, -passeio * NV) + (m > 0 ? terreno(OBRA4, 0, NV * (1 - passeio)) : '');
  // a gente
  const fila = (k) => PALCO.fila - k * PALCO.passo, poses = outra ? gente(OBRA4, t) : E.sai > 0 ? FICAM.map((i, k) => { // dois foram embora: a fila fecha o buraco; depois, todos andam até o terreno ao lado
    const q = fase(E.sai, 0.42 + 0.06 * k, 0.72 + 0.06 * k), de = i, k1 = mix(de, k, suave(q)), n = de - k; return { i, x: fila(k1), y: 8, passo: m > 0 ? passeio * 2 * Math.round(NV / 76) : suave(q) * 2 * n, d: m > 0 ? NV / (2 * Math.round(NV / 76)) : PALCO.passo / 2, alto: m > 0 ? embalo : lim(4 * Math.min(q, 1 - q)) * (n ? 1 : 0), desce: 1, inclina: 7 * embalo * (m > 0 ? 1 : 0) };
  }) : gente(OBRA6, t);
  if (E.sai > 0 && E.sai < 1) SAEM.forEach((i, j) => { // acenam, viram e saem andando
    const q = E.sai - 0.05 * (1 - j), a = fase(q, 0, 0.09) * (1 - fase(q, 0.27, 0.34)), gira = fase(q, 0.3, 0.4), w = fase(q, 0.34, 0.95), de = fila(i), ate = x0 - 20, L = de - ate, n = Math.round(L / 27), an = w < 0.12 ? w * w / 0.2256 : (w - 0.06) / 0.94, x = de - L * an;
    poses.push({ i, x, y: mix(8, 3, gira), vira: vira(1, -1, gira).vira, passo: an * n, d: L / n, alto: lim(w / 0.08), desce: 1, corta: true, ...(a > 0 ? { mao: [mix(4, 17 + 5 * Math.sin(q * 62), suave(a)), mix(-42, -79, suave(a))] } : {}) });
  });
  poses.sort((a, b) => a.y - b.y || b.x - a.x);
  for (const q of poses) {
    if (q.massa) { const [x, y] = lugar(M, q.massa.bloco), l = BW * Math.min(1, q.massa.p * 1.15); if (l > 1) atras += `<path d="M${(x - BW / 2 + 1.5).toFixed(1)} ${(y + BH / 2 - 0.8).toFixed(1)}h${(l - 2).toFixed(1)}" style="fill:none;stroke:#301c16;stroke-width:4;stroke-linecap:round"/><path d="M${(x - BW / 2 + 1.5).toFixed(1)} ${(y + BH / 2 - 0.8).toFixed(1)}h${(l - 2).toFixed(1)}" style="fill:none;stroke:#d3cdc0;stroke-width:2.2;stroke-linecap:round"/>`; }
    const y = g + q.y, r = pedreiro(q.i, { ...q, y }), b = q.bloco ? bloco(q.x + q.bloco.dx * q.vira, y - q.bloco.h, true) : '', op = (q.op ?? 1) * (q.i === 0 ? 1 : 1 - 0.55 * (1 - E.todos));
    const corpo = some(r.atras + b + r.frente, op); corpos += q.corta ? recorta(corpo, x0, x1, g) : corpo;
  }
  // as três contagens: pedreiros, blocos e a folhinha com o dia
  nomes += texto(cx.p, c - 28, 'pedreiros', { solto: true }) + texto(cx.b, c - 28, 'blocos', { solto: true }) + texto(cx.d - 36, c - 1, 'dias', { a: 'end', solto: true });
  const num = (x, y, v, op, est = '') => some(texto(x, y, v, { c: 'm semh', solto: true }).replace('<text ', `<text ${est}`), op), papel = 'style="fill:#30201a" ', yd = c - 1;
  o += p('folhinha', { x: cx.d, y: c - 15, w: 48, h: 53.67 });
  o += some(caixinha(cx.p, c), Math.max(E.so, E.seis, E.dois, E.quatro, E.div, E.par)) + some(caixinha(cx.b, c, N.total), E.sess) + some(ret(cx.d - 14.5, yd - 19, 27, 23, 'f-vez', 5).replace('<rect ', '<rect style="fill:#bcc7ec" '), Math.max(E.dez, E.div, E.par, E.seis, E.quatro));
  nomes += num(cx.p, c, N.um, 1 - fase(E.todos, 0, 0.45)) + num(cx.p, c, P, fase(E.todos, 0.5, 1) * (1 - fase(E.sai, 0.3, 0.42)) * deixa(E.vp)) + num(cx.p, c, N.ficam, fase(E.sai, 0.46, 0.58) * deixa(E.vf));
  const mostra = (l, x, y, op, k = '') => l.map(([v, q]) => num(x, y, v, q * op(v), k)).join('');
  if (!outra) { const vai = 1 - fase(m, 0, 0.4), vem = fase(m, 0.6, 1); nomes += mostra(valendo(TROCA6.blocos, t, 0), cx.b, c, (v) => vai * (v === N.total ? deixa(E.vt) : 1)) + mostra(valendo(TROCA6.dias, t, 1), cx.d, yd, (v) => vai * (v === D ? deixa(E.vd) : 1), papel) + num(cx.b, c, 0, vem) + num(cx.d, yd, 1, vem, papel); }
  else nomes += mostra(valendo(TROCA4.blocos, t, 0), cx.b, c, () => 1) + mostra(valendo(TROCA4.dias, t, 1), cx.d, yd, (v) => (v === N.dias ? deixa(E.vq) : 1), papel);
  // 6 · 10 = 60: o 6 sai dos pedreiros, o 10 da folhinha e o 60 do muro
  const de = (x, y = c) => ({ x, y, l: 'm' }), A = (x, y) => ({ x, y, l: 'mao', dx: TN }), chega = (v, d, t, k = '') => (v >= 1 ? mao(d.x, d.y, t, { c: 'semh' + k }) : ''), lp = A(K.p, K.y), ld = A(K.d, K.y), lt = A(K.t, K.y);
  const aceso = 1 - fase(E.sai, 0, 0.2);
  o += some(caixinha(lp.x + TN, K.y), Math.min(1, E.vp * 12) * aceso) + some(caixinha(ld.x + TN, K.y, D), Math.min(1, E.vd * 12) * aceso) + some(caixinha(lt.x + TN, K.y, N.total), Math.max(Math.min(1, E.vt * 12) * aceso, E.div));
  voo += viaja(E.vp, de(cx.p), lp, P, { sai: [60, 24], chega: [-80, -10] }) + viaja(E.vd, de(cx.d, yd), ld, D, { sai: [-30, 50], chega: [70, 26] }) + viaja(E.vt, de(cx.b), lt, N.total, { sai: [40, 6], chega: [40, -4] });
  nomes += chega(E.vp, lp, P) + chega(E.vd, ld, D) + some(chega(E.vt, lt, N.total), deixa(E.va)) + some(mao(K.p + 20, K.y, '·', { c: 'semh' }), Math.min(1, E.vd * 8)) + some(mao(K.d + 30, K.y, '=', { c: 'semh' }), Math.min(1, E.vt * 8));
  // 60 sobre 4 = 15: o 60 é o mesmo muro, o 4 sai dos pedreiros e o 15 da folhinha
  const a = A(K.f, K.yf - 10), b = A(K.f, K.yf + 24), r = A(K.r, K.yf + 7), ab = Math.min(1, E.va * 10);
  o += some(caixinha(a.x + TN, a.y, N.total) + caixinha(b.x + TN, b.y), ab * 1) + some(caixinha(r.x + TN, r.y, N.dias), Math.min(1, E.vq * 10));
  voo += viaja(E.va, lt, a, N.total, { sai: [0, 26], chega: [44, 0] }) + viaja(E.vf, de(cx.p), b, N.ficam, { sai: [110, 28], chega: [-46, 16] }) + viaja(E.vq, de(cx.d, yd), r, N.dias, { sai: [-10, 70], chega: [70, 10] });
  nomes += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${K.f - 16}" y1="${K.yf}" x2="${K.f + 21}" y2="${K.yf}"/>`, ab) + chega(E.va, a, N.total) + some(chega(E.vf, b, N.ficam), deixa(E.i4)) + some(mao(K.f + 36, K.yf + 7, '=', { c: 'semh' }), Math.min(1, E.vq * 8)) + some(chega(E.vq, r, N.dias), deixa(E.i15)) + some(mao(K.r + 20, K.yf + 7, 'dias', { c: 'semh', a: 'start' }), Math.max(E.un * (1 - fase(E.i4, 0, 0.14)), E.un2));
  // 6 · 10 = 60 = 4 · 15: o 4 e o 15 da conta de baixo voltam para o lado do 60
  const i4 = A(K.t + 50, K.y), i15 = A(K.t + 86, K.y);
  o += some(caixinha(i4.x + TN, K.y), Math.min(1, E.i4 * 12)) + some(caixinha(i15.x + TN, K.y, N.dias), Math.min(1, E.i15 * 12));
  voo += viaja(E.i4, b, i4, N.ficam, { sai: [64, 26], chega: [14, 96] }) + viaja(E.i15, r, i15, N.dias, { sai: [60, 10], chega: [4, 44] });
  nomes += some(mao(K.t + 27, K.y, '=', { c: 'semh' }), Math.min(1, E.i4 * 8)) + chega(E.i4, i4, N.ficam) + some(mao(K.t + 66, K.y, '·', { c: 'semh' }), Math.min(1, E.i15 * 8)) + chega(E.i15, i15, N.dias);
  return o + atras + corpos + nomes + voo;
};

/** a frase, embaixo dos pedreiros: a seta vai até o que muda; nas contas não há seta, para os números passarem */
export const nota = (H, { k: m, pedacos }, { z = 1, extra = 0 } = {}) => {
  const { c, cx, conta: K, s } = medidas(H, extra), { t1, t2, salta } = tamanhos(z), x = 48 - s, y = 250;
  const e = fimDe(x, pedacos[0].t, t1) + 8, folhinha = (fundo) => [[e + (m === 4 ? 14 : 0), y - 8], [cx.d - 120, y + fundo], [cx.d - 22, c + 20]];
  const seta = [[[e, y - 8], [cx.b - 6, y - 4], [cx.b, c + 14]], folhinha(36), null, [[e, y - 8], [e + 34, c], [cx.p + 20, c - 6]], folhinha(44), null, null][m];
  return aoLado(pedacos, { x, y, cor: m === 6 ? 'sen' : '', seta, t1, t2, salta });
};
