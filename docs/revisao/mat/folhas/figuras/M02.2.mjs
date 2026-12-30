/**
 * O muro (regra de três inversa): o mesmo muro de 60 blocos, com 6 pedreiros e depois com 4. Cada pedreiro põe 1 bloco por dia, então
 * entram 6 blocos por dia, ou 4. A folhinha conta os dias e o número embaixo do muro conta os blocos; são eles que vão para a conta
 * (dono, 30/12/2026). O muro tem 6 fiadas de 10.
 * O MOVIMENTO segue a obra de verdade ("fazer as pessoas trocarem de lugar na fila e seguir a realidade", 30/12/2026): a sequência está em
 * OBJETOS-2.md, a agenda de cada pedreiro em obra.mjs e o corpo que anda, abaixa e carrega em pedreiro.mjs.
 */
import { texto, mao, some, viaja, caixinha, deixa, seg, ret } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, fimDe } from './nota.mjs';
import { letras, TELA } from './letras.mjs';
import { monta } from './tempo.mjs';
import { agenda, BH, BW, poses as gente, FIADA, FIADAS, lugarDoBloco, lugarNaPilha, naPilha, PALCO, TEMPO4, TEMPO6, vira } from './obra.mjs';
import { emGrupo, pedreiro } from './pedreiro.mjs';
export const cena = 'M02.2';
export const desc = 'Pedreiros levantam um muro de 60 blocos, cada um põe 1 bloco por dia. Com 6 pedreiros, o muro fica pronto em 10 dias: 6 vezes 10 dá 60 blocos. Dois vão embora. Com 4, o mesmo muro leva 60 sobre 4, que dá 15 dias. Menos gente, mais dias, e 6 vezes 10 é igual a 4 vezes 15: é inversa.';
export const alturas = [330];
export const pecas = ['tronco1', 'tronco2', 'tronco3', 'tronco4', 'tronco5', 'tronco6', 'bloco1', 'folhinha', 'chao', 'tufo'].map((x) => 'muro/' + x);
/** do terceiro dia em diante a obra está acelerada, como num filme em câmera rápida: a peça anda até 40 px por quadro (o comum é 9): é o pé que vai para a frente, ou o bloco que troca de lado na meia-volta */
export const rapido = 40;
/** a 1ª linha da frase, na tela */
export const letra = TELA.nota[0];
const TUFO = [29.67, 17.67];
const P = 6, D = 10, S = 2;
export const numeros = () => { const total = P * D, ficam = P - S; return { um: 1, p: P, d: D, saem: S, ficam, total, dias: total / ficam, porDia6: Array.from({ length: D + 1 }, (_, i) => i * P), porDia4: Array.from({ length: total / ficam + 1 }, (_, i) => i * ficam), folhinha: Array.from({ length: total / ficam }, (_, i) => i + 1) }; };
export const dados = ['um', 'p', 'saem']; // o que a frase dá de saída
/** as duas obras: os seis no primeiro muro; os quatro que ficam, no muro do terreno ao lado */
export const FICAM = [0, 2, 4, 5], SAEM = [1, 3], OBRA6 = agenda({ quem: [0, 1, 2, 3, 4, 5], comBloco: true, tempo: TEMPO6 }), OBRA4 = agenda({ quem: FICAM, comBloco: false, tempo: TEMPO4 });
const UM = OBRA6.postos[0][0] + 0.42, FIM6 = OBRA6.fim + 0.18, FIM4 = OBRA4.fim + 0.18, r2 = (x) => Math.ceil(x * 100) / 100, NOVO = 612; // NOVO = a distância até o terreno ao lado
const V = (em, depois) => ({ ate: 1, em, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
export const roteiro = {
  comeco: { so: 0, um: 0, umJa: 0, seis: 0, todos: 0, dias: 0, dezJa: 0, dez: 0, sess: 0, volta: 0, vp: 0, vd: 0, vt: 0, dois: 0, sai: 0, saiJa: 0, quatro: 0, muda: 0, dias4: 0, quinzeJa: 0, volta4: 0, par: 0, div: 0, va: 0, vf: 0, vq: 0, un: 0, i4: 0, i15: 0, un2: 0 },
  momentos: [
    { fala: ['Um pedreiro, um dia:', { com: 'umJa', t: ' {um} bloco.' }], luz: { so: 1 }, move: { um: { ate: 1, em: r2(UM), reto: true, conta: 0.1 }, umJa: { ate: 1, em: 0.3, reto: true, depois: 'um' } } },
    { fala: ['{p} pedreiros:', { com: 'dezJa', t: ' {d} dias.' }], luz: { seis: 1 }, move: { todos: { ate: 1, em: 0.35, reto: true }, dias: { ate: 1, em: r2(FIM6 - UM), reto: true, conta: 0.1 }, dezJa: { ate: 1, em: 0.3, reto: true, depois: 'dias' }, volta: { ate: 1, em: r2(OBRA6.volta - FIM6), reto: true, conta: 0.1, depois: 'dias' } } },
    { fala: ['O muro inteiro:', { com: 'vp', t: ' {total} blocos.' }], luz: { seis: 1, dez: 1, sess: 1 }, move: { vp: V(1.2), vd: V(1, 'vp'), vt: { ...V(0.8, 'vd'), conta: true } } },
    { fala: ['Dois vão embora:', { com: 'saiJa', t: ' ficam {ficam}.' }], luz: { dois: 1 }, move: { sai: { ate: 1, em: 1.9, reto: true, conta: 0.1 }, saiJa: { ate: 1, em: 0.3, reto: true, depois: 'sai' }, muda: { ate: 1, em: 1.35, reto: true, conta: 0.1, depois: 'sai' } } },
    { fala: ['Mesmo muro, com {ficam}:', { com: 'quinzeJa', t: ' {dias} dias.' }], luz: { quatro: 1 }, move: { dias4: { ate: 1, em: r2(FIM4), reto: true, conta: 0.1 }, quinzeJa: { ate: 1, em: 0.3, reto: true, depois: 'dias4' }, volta4: { ate: 1, em: r2(OBRA4.volta - FIM4), reto: true, conta: 0.1, depois: 'dias4' } } },
    { fala: ['{total} blocos para {ficam}:', { com: 'va', t: ' divida.' }], luz: { div: 1 }, move: { va: V(0.8), vf: V(1.2, 'va'), vq: { ...V(1, 'vf'), conta: true }, un: { ate: 1, em: 0.3, reto: true, depois: 'vq' } } },
    { fala: ['Menos gente, mais dias:', { com: 'i4', t: ' é inversa.' }], luz: { par: 1 }, move: { i4: V(0.8), i15: { ...V(0.75, 'i4'), conta: true }, un2: { ate: 1, em: 0.3, reto: true, depois: 'i15' } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p), TN = 2.9;
/** a obra (obra.mjs) é desenhada 1,2 vez maior: as letras menores deixaram lugar */
const ESC = 1.2;
/** o palco: g = a linha do chão, a primeira pessoa, o canto do muro, as contagens, a folhinha e a conta. A largura a mais da folha afasta os dois lados */
export const medidas = (H, extra = 0, z = 1) => {
  const s = extra / 4, u = letras(z).u, k = ESC, X = (x) => 48 + (x - 42) * k, b = X(410), y = 230, p = b - 50 * u; // u = o tamanho da conta; os espaços dela acompanham
  return { g: 130, k, X, c: 195, cx: { p: X(131), b, d: 600 + s }, conta: { p, d: p + 40 * u, t: p + 98 * u, y, f: p + 14 * u, yf: y + 48 * u, r: p + 84 * u, u }, s };
};
/** onde fica o bloco i do muro (o meio dele), de baixo para cima, com as juntas desencontradas */
export const lugar = (M, i) => { const { x, h } = lugarDoBloco(i); return [M.X(x), M.g - h * M.k]; };
/** quando os números trocam: [tempo, valor], um de cada vez. No primeiro dia, bloco a bloco; depois, no fim de cada dia */
const separa = (l) => l.reduce((o, [t, v]) => [...o, [Math.max(t, o.length ? o.at(-1)[0] + 0.18 : 0), v]], []);
const trocas = (A) => { const blocos = separa([...A.postos.slice(0, A.n).map(([t], i) => [t, i + 1]), ...A.dias.slice(1).map((t, d) => [t, (d + 2) * A.n])]); return { blocos, dias: blocos.slice(A.n - 1, -1).map(([t], d) => [t + 0.27, d + 2]) }; };
const TROCA6 = trocas(OBRA6), TROCA4 = trocas(OBRA4), GASTA = 0.08;
/** o número escrito no tempo t: o velho some antes de o novo entrar */
const valendo = (l, t, primeiro) => { let o = [[primeiro, 1]]; for (const [a, v] of l) { if (t < a) break; const p = (t - a) / GASTA; o = p >= 2 ? [[v, 1]] : p < 1 ? [[o.at(-1)[0], 1 - p]] : [[v, p - 1]]; } return o; };

/** quem sai de cena passa por trás da beirada do chão, como numa janela: não some no ar */
const recorta = (svg, a, b, g) => `<svg class="f-corte" x="${a}" y="-20" width="${b - a}" height="${g + 60}" overflow="hidden" style="overflow:hidden"><g transform="translate(${-a} 20)">${svg}</g></svg>`;

export const desenho = (H, E = linha.fim, extra = 0, z = 1) => {
  const todos = Math.max(E.todos, E.seis); // o 1 vira 6 junto com a frase "6 pedreiros"
  const M = medidas(H, extra, z), LT = letras(z), { X, k: esc, g, c, cx, conta: K, s } = M, N = numeros();
  let o = '', nomes = '', voo = '', atras = '', corpos = '';
  const p = (nome, k) => ilustra('muro/' + nome, k), W = 784, x0 = 32 - 2 * s, x1 = 636 + 2 * s;
  /** peça do terreno: o que passa da ponta do chão fica fora do quadro */
  const noTerreno = (nome, k) => { const a = k.x - (k.px ?? 0.5) * k.w, f = (v) => (v - a) / k.w; return p(nome, { ...k, corte: { x0: f(x0), x1: f(x1) } }); };
  const bloco = (x, y, cru) => (cru ? p : noTerreno)('bloco1', { x, y, w: BW * 1.16 * esc, h: BH * 1.286 * esc });
  // em que ponto da obra estamos: t = segundos da agenda do muro da vez; `anda` = quanto já se andou até o terreno ao lado
  const outra = E.muda >= 1, t = outra ? E.dias4 * FIM4 + E.volta4 * (OBRA4.volta - FIM4) : E.um * UM + E.dias * (FIM6 - UM) + E.volta * (OBRA6.volta - FIM6), rm = 0.14, m = E.muda, vm = 1 / (1 - rm), passeio = m < rm ? vm * m * m / (2 * rm) : m > 1 - rm ? 1 - vm * (1 - m) ** 2 / (2 * rm) : vm * (m - rm / 2), embalo = lim(Math.min(m, 1 - m) / rm), NV = NOVO + 4 * s, NO = NV / esc;
  // o chão, fechado nas pontas, com os tufos fora do lugar do muro
  const traco = (x, cor = '#301c16', w = 1.4) => seg(x, g - 0.5, x, g + 17.5, 'f-ax').replace('<line ', `<line style="stroke:${cor};stroke-width:${w}" `);
  const tufos = (dx, novo) => { for (const [x] of [...(novo ? [] : [[x0 + 18, 1]]), [618 + s, -1], ...(s > 15 ? [[612 + 2 * s, 1]] : [])]) if (x + dx < x1 + 20 && x + dx > x0 - 20) o += noTerreno('tufo', { x: x + dx, y: g + 1.5, w: TUFO[0], h: TUFO[1], py: 1, sx: 1 }); };
  tufos(-passeio * NV); if (m > 0) tufos(NV * (1 - passeio), true);
  const V = 774, xc = x0 - 8 - passeio * NV; // o chão anda junto com o muro; a imagem emenda nela mesma a cada 774 px (sem as beiradas)
  for (const x of [xc, xc + V, xc + 2 * V]) { const a = Math.max(x0, x + 5), b = Math.min(x1, x + 5.6 + V); if (b > a) o += p('chao', { x, y: g - 2.6, w: W, h: 22, px: 0, py: 0, corte: { x0: (a - x) / W, x1: (b - x) / W } }); }
  o += traco(x0 + 0.5) + traco(x1 - 0.5) + traco(x0 - 0.8, 'rgba(252,250,245,.6)', 1) + traco(x1 + 0.8, 'rgba(252,250,245,.6)', 1);
  /** um terreno: o contorno do muro que vai ser feito, a pilha e os blocos já assentados, `dx` px para o lado */
  const terreno = (B, tempo, dx) => {
    const [ma, mb, mc] = [X(PALCO.muro) + dx, X(PALCO.muro + (FIADA + 0.5) * BW) + dx, g - FIADAS * BH * esc], cheio = fase(tempo, B.fim * 0.8, B.fim), dentro = (x) => Math.max(x0, Math.min(x1, x)), borda = (x) => some(seg(dentro(x), g - 2, dentro(x), mc, 'f-pj'), lim(Math.min(x - x0, x1 - x) / 40)); let r = '';
    if (mb > x0 && ma < x1) r += some(borda(ma) + some(seg(dentro(ma), mc, dentro(mb), mc, 'f-pj'), lim((Math.min(mb, x1) - Math.max(ma, x0)) / 40)) + borda(mb), 1 - cheio);
    for (const [h, i] of B.postos) if (tempo >= h) { const [x, y] = lugar(M, i); if (x + dx > x0 - 30 && x + dx < x1 + 30) r += bloco(x + dx, y); }
    const n = naPilha(B, tempo), pilha = Array.from({ length: n }, (_, v) => lugarNaPilha(v)).sort((a, b) => b.tras - a.tras || a.h - b.h); for (const q of pilha) { const x = X(q.x) + dx; if (x > x0 - 30 && x < x1 + 30) r += bloco(x, g - q.h * esc); }
    return r;
  };
  o += outra ? terreno(OBRA4, t, 0) : terreno(OBRA6, t, -passeio * NV) + (m > 0 ? terreno(OBRA4, 0, NV * (1 - passeio)) : '');
  // a gente
  const fila = (k) => PALCO.fila - k * PALCO.passo, poses = outra ? gente(OBRA4, t) : E.sai > 0 ? FICAM.map((i, k) => { // dois foram embora: a fila fecha o buraco; depois, todos andam até o terreno ao lado
    const q = fase(E.sai, 0.42 + 0.06 * k, 0.72 + 0.06 * k), de = i, k1 = mix(de, k, suave(q)), n = de - k; return { i, x: fila(k1), y: 8, passo: (k % 2) + (m > 0 ? passeio * 2 * Math.round(NO / 76) : suave(q) * 2 * n), d: m > 0 ? NO / (2 * Math.round(NO / 76)) : PALCO.passo / 2, alto: m > 0 ? embalo : lim(4 * Math.min(q, 1 - q)) * (n ? 1 : 0), desce: 1, inclina: 7 * embalo * (m > 0 ? 1 : 0) };
  }) : gente(OBRA6, t);
  if (E.sai > 0 && E.sai < 1) SAEM.forEach((i, j) => { // acenam, viram e saem andando
    const q = E.sai - 0.05 * (1 - j), a = fase(q, 0, 0.09) * (1 - fase(q, 0.27, 0.34)), gira = fase(q, 0.3, 0.4), w = fase(q, 0.34, 0.95), de = fila(i), ate = 42 + (x0 - 24 - 48) / esc, L = de - ate, n = Math.round(L / 27), an = w < 0.12 ? w * w / 0.2256 : (w - 0.06) / 0.94, x = de - L * an;
    poses.push({ i, x, y: mix(8, 3, gira), vira: vira(1, -1, gira).vira, passo: an * n, d: L / n, alto: lim(w / 0.08), desce: 1, corta: true, aberta: a, ...(a > 0 ? { mao: [mix(4, 17 + 5 * Math.sin(q * 62), suave(a)), mix(-42, -79, suave(a))] } : {}) });
  });
  poses.sort((a, b) => a.y - b.y || b.x - a.x);
  for (const q of poses) {
    if (q.massa) { const [x, y] = lugar(M, q.massa.bloco), l = BW * esc * Math.min(1, q.massa.p * 1.15); if (l > 1) atras += `<path d="M${(x - BW * esc / 2 + 1.5).toFixed(1)} ${(y + BH * esc / 2 - 0.8).toFixed(1)}h${(l - 2).toFixed(1)}" style="fill:none;stroke:#301c16;stroke-width:4;stroke-linecap:round"/><path d="M${(x - BW * esc / 2 + 1.5).toFixed(1)} ${(y + BH * esc / 2 - 0.8).toFixed(1)}h${(l - 2).toFixed(1)}" style="fill:none;stroke:#d3cdc0;stroke-width:2.2;stroke-linecap:round"/>`; }
    const x = X(q.x), y = g + q.y * esc, r = pedreiro(q.i, { ...q, x, y, esc }), b = q.bloco ? bloco(x + q.bloco.dx * q.vira * esc, y - q.bloco.h * esc, true) : '', op = (q.op ?? 1) * (q.i === 0 ? 1 : 1 - 0.55 * (1 - todos));
    const corpo = some(r.atras + b + r.frente, op); corpos += q.corta ? recorta(corpo, x0, x1, g) : corpo;
  }
  // as três contagens: pedreiros, blocos e a folhinha com o dia
  nomes += texto(cx.p, c - 1.35 * LT.num, 'pedreiros', { solto: true, t: LT.rot }) + texto(cx.b, c - 1.35 * LT.num, 'blocos', { solto: true, t: LT.rot }) + texto(cx.d - 34, c - 1, 'dias', { a: 'end', solto: true, t: LT.rot });
  const num = (x, y, v, op, est = '') => some(texto(x, y, v, { c: 'm semh', solto: true, t: LT.num }).replace('style="', `style="${est}`), op), papel = 'fill:#30201a;', yd = c - 1, kn = LT.num / 21, U = K.u;
  o += p('folhinha', { x: cx.d, y: c - 15, w: 48, h: 53.67 });
  o += some(caixinha(cx.p, c, 0, kn), Math.max(E.so, E.seis, E.dois, E.quatro, E.div, E.par)) + some(caixinha(cx.b, c, N.total, kn), E.sess) + some(ret(cx.d - 1 - 13 * kn, yd - 19 * kn, 27 * kn, 24 * kn, 'f-vez', 5).replace('<rect ', '<rect style="fill:#bcc7ec" '), Math.max(E.dez, E.div, E.par, E.seis, E.quatro));
  nomes += num(cx.p, c, N.um, 1 - fase(todos, 0, 0.45)) + num(cx.p, c, P, fase(todos, 0.5, 1) * (1 - fase(E.sai, 0.3, 0.42)) * deixa(E.vp)) + num(cx.p, c, N.ficam, fase(E.sai, 0.46, 0.58) * deixa(E.vf));
  const mostra = (l, x, y, op, k = '') => l.map(([v, q]) => num(x, y, v, q * op(v), k)).join('');
  if (!outra) { const vai = 1 - fase(m, 0, 0.4), vem = fase(m, 0.6, 1); nomes += mostra(valendo(TROCA6.blocos, t, 0), cx.b, c, (v) => vai * (v === N.total ? deixa(E.vt) : 1)) + mostra(valendo(TROCA6.dias, t, 1), cx.d, yd, (v) => vai * (v === D ? deixa(E.vd) : 1), papel) + num(cx.b, c, 0, vem) + num(cx.d, yd, 1, vem, papel); }
  else nomes += mostra(valendo(TROCA4.blocos, t, 0), cx.b, c, () => 1) + mostra(valendo(TROCA4.dias, t, 1), cx.d, yd, (v) => (v === N.dias ? deixa(E.vq) : 1), papel);
  // 6 · 10 = 60: o 6 sai dos pedreiros, o 10 da folhinha e o 60 do muro
  const de = (x, y = c) => ({ x, y, l: 'm', t: LT.num }), A = (x, y) => ({ x, y, l: 'mao', dx: TN * U, t: LT.conta }), escreve = (x, y, t, a) => mao(x, y, t, { c: 'semh', a, t: LT.conta }), cx1 = (o, v) => caixinha(o.x + o.dx, o.y, v, U * (o.t / LT.conta)), chega = (v, d, t, k = '') => (v >= 1 ? mao(d.x, d.y, t, { c: 'semh' + k, t: d.t }) : ''), lp = A(K.p, K.y), ld = A(K.d, K.y), lt = A(K.t, K.y);
  const aceso = 1 - fase(E.sai, 0, 0.2);
  o += some(cx1(lp), Math.min(1, E.vp * 12) * aceso) + some(cx1(ld, D), Math.min(1, E.vd * 12) * aceso) + some(cx1(lt, N.total), Math.max(Math.min(1, E.vt * 12) * aceso, E.div));
  voo += viaja(E.vp, de(cx.p), lp, P, { sai: [60, 24], chega: [-80, -10] }) + viaja(E.vd, de(cx.d, yd), ld, D, { sai: [-30, 50], chega: [70, 26] }) + viaja(E.vt, de(cx.b), lt, N.total, { sai: [40, 6], chega: [40, -4] });
  nomes += chega(E.vp, lp, P) + chega(E.vd, ld, D) + some(chega(E.vt, lt, N.total), deixa(E.va)) + some(escreve(K.p + 20 * U, K.y, '·'), Math.min(1, E.vd * 8)) + some(escreve(K.d + 30 * U, K.y, '='), Math.min(1, E.vt * 8));
  // 60 sobre 4 = 15: o 60 é o mesmo muro, o 4 sai dos pedreiros e o 15 da folhinha
  // RESP: com a letra pela importância (rev-prioridade-caderno), a resposta é maior que o resto da conta
  const a = A(K.f, K.yf - 9 * U), b = A(K.f, K.yf + 24 * U), RESP = globalThis.__foPrio ? 1.5 : 1, r = { ...A(K.r + 8 * U * (RESP - 1), K.yf + 7 * U + 3 * U * (RESP - 1)), dx: TN * U * RESP, t: LT.conta * RESP }, ab = Math.min(1, E.va * 10);
  o += some(cx1(a, N.total) + cx1(b), ab * 1) + some(cx1(r, N.dias), Math.min(1, E.vq * 10));
  voo += viaja(E.va, lt, a, N.total, { sai: [0, 26], chega: [44, 0] }) + viaja(E.vf, de(cx.p), b, N.ficam, { sai: [110, 28], chega: [-46, 16] }) + viaja(E.vq, de(cx.d, yd), r, N.dias, { sai: [-10, 70], chega: [70, 10] });
  nomes += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${(K.f - 16 * U).toFixed(1)}" y1="${K.yf.toFixed(1)}" x2="${(K.f + 21 * U).toFixed(1)}" y2="${K.yf.toFixed(1)}"/>`, ab) + chega(E.va, a, N.total) + some(chega(E.vf, b, N.ficam), deixa(E.i4)) + some(escreve(K.f + 38 * U, K.yf + 7 * U, '='), Math.min(1, E.vq * 8)) + some(chega(E.vq, r, N.dias), deixa(E.i15)) + some(mao(K.r + (20 + 24 * (RESP - 1)) * U, r.y, 'dias', { c: 'semh', a: 'start', t: r.t }), Math.max(E.un * (1 - fase(E.i4, 0, 0.14)), E.un2));
  // 6 · 10 = 60 = 4 · 15: o 4 e o 15 da conta de baixo voltam para o lado do 60
  const i4 = A(K.t + 50 * U, K.y), i15 = A(K.t + 86 * U, K.y);
  o += some(cx1(i4), Math.min(1, E.i4 * 12)) + some(cx1(i15, N.dias), Math.min(1, E.i15 * 12));
  voo += viaja(E.i4, b, i4, N.ficam, { sai: [64, 26], chega: [14, 96] }) + viaja(E.i15, r, i15, N.dias, { sai: [60, 10], chega: [4, 44] });
  nomes += some(escreve(K.t + 27 * U, K.y, '='), Math.min(1, E.i4 * 8)) + chega(E.i4, i4, N.ficam) + some(escreve(K.t + 66 * U, K.y, '·'), Math.min(1, E.i15 * 8)) + chega(E.i15, i15, N.dias);
  return o + atras + emGrupo(corpos) + nomes + voo;
};

/** a frase, embaixo dos pedreiros: a seta vai até o que muda; nas contas não há seta, para os números passarem */
export const nota = (H, { k: m, pedacos }, { z = 1, extra = 0 } = {}) => {
  const { c, cx, s } = medidas(H, extra, z), { t1, t2, salta } = letras(z), x = 48 - s, y = 246;
  const e = fimDe(x, pedacos[0].t, t1) + 8, alto = y - 0.3 * t1, folhinha = (fundo) => [[e, alto], [cx.d - 120, y + fundo], [cx.d - 22, c + 20]];
  const seta = [[[e, alto], [cx.b - 6, y + 2], [cx.b, c + 9]], folhinha(34), null, [[e, alto], [e + 26, c + 6], [cx.p + 20, c - 6]], folhinha(78), null, null][m];
  return aoLado(pedacos, { x, y, cor: m === 6 ? 'sen' : '', seta, t1, t2, salta });
};
