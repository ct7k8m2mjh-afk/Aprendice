/**
 * O muro (regra de três inversa): o mesmo muro de 60 blocos, com 6 pedreiros e depois com 4. Cada pedreiro põe 1 bloco por dia, então
 * entram 6 blocos por dia, ou 4. A folhinha conta os dias e o número embaixo do muro conta os blocos; são eles que vão para a conta
 * (dono, 30/12/2026). O muro tem 5 fiadas de 12: com 6 pedreiros, cada dia faz meia fiada; com 4, um terço.
 * O DESENHO é ilustração 2D (peças em ilustracoes/cenas/muro/); a frase fica à mão ao lado do que muda.
 */
import { texto, mao, some, viaja, caixinha, deixa, seg, ret } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, fimDe } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M02.2';
export const desc = 'Pedreiros levantam um muro de 60 blocos, cada um põe 1 bloco por dia. Com 6 pedreiros, o muro fica pronto em 10 dias: 6 vezes 10 dá 60 blocos. Dois vão embora. Com 4, o mesmo muro leva 60 sobre 4, que dá 15 dias. Menos gente, mais dias, e 6 vezes 10 é igual a 4 vezes 15: é inversa.';
export const alturas = [330];
/** [largura, altura, o meio do corpo na largura] de cada pessoa */
const GENTE = {
  tem1: [33.67, 99.33, 0.4401], tem2: [34.33, 103.0, 0.4113], tem3: [31.0, 97.67, 0.4214], tem4: [34.67, 104.0, 0.3968], tem5: [31.0, 97.67, 0.392], tem6: [33.67, 101.0, 0.4062],
  poe1: [40.0, 99.67, 0.3706], poe2: [37.67, 103.33, 0.3677], poe3: [36.67, 98.33, 0.3547], poe4: [38.67, 105.33, 0.3465], poe5: [37.33, 98.0, 0.3257], poe6: [36.33, 101.67, 0.3555],
  anda1a: [50.0, 99.67, 0.4696], anda1b: [32.0, 98.67, 0.6225], anda2a: [48.67, 103.0, 0.4851], anda2b: [40.33, 103.0, 0.5604],
};
export const pecas = [...Object.keys(GENTE), 'bloco1', 'bloco2', 'bloco3', 'folhinha', 'chao', 'tufo'].map((x) => 'muro/' + x);
const TUFO = [29.67, 17.67];
const P = 6, D = 10, S = 2, FIADA = 12;
export const numeros = () => { const total = P * D, ficam = P - S; return { um: 1, p: P, d: D, saem: S, ficam, total, dias: total / ficam, porDia6: Array.from({ length: D + 1 }, (_, i) => i * P), porDia4: Array.from({ length: total / ficam + 1 }, (_, i) => i * ficam), folhinha: Array.from({ length: total / ficam }, (_, i) => i + 1) }; };
export const dados = ['um', 'p', 'saem']; // o que a frase dá de saída
const V = (em, depois) => ({ ate: 1, em, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
export const roteiro = {
  comeco: { so: 0, um: 0, umJa: 0, seis: 0, todos: 0, dias: 0, dezJa: 0, dez: 0, sess: 0, vp: 0, vd: 0, vt: 0, dois: 0, sai: 0, saiJa: 0, quatro: 0, limpa: 0, dias4: 0, quinzeJa: 0, par: 0, div: 0, va: 0, vf: 0, vq: 0, un: 0, i4: 0, i15: 0, un2: 0 },
  momentos: [
    { fala: ['Um pedreiro, um dia:', { com: 'umJa', t: ' {um} bloco.' }], luz: { so: 1 }, move: { um: { ate: 1, em: 1.6, reto: true, conta: 0.1 }, umJa: { ate: 1, em: 0.3, reto: true, depois: 'um' } } },
    { fala: ['{p} pedreiros:', { com: 'dezJa', t: ' {d} dias.' }], luz: { seis: 1 }, move: { todos: { ate: 1, em: 0.4, reto: true }, dias: { ate: 1, em: 5, reto: true, conta: 0.1, depois: 'todos' }, dezJa: { ate: 1, em: 0.3, reto: true, depois: 'dias' } } },
    { fala: ['O muro inteiro:', { com: 'vp', t: ' {total} blocos.' }], luz: { seis: 1, dez: 1, sess: 1 }, move: { vp: V(1.4), vd: V(1.2, 'vp'), vt: { ...V(0.8, 'vd'), conta: true } } },
    { fala: ['Dois vão embora:', { com: 'saiJa', t: ' ficam {ficam}.' }], luz: { dois: 1 }, move: { sai: { ate: 1, em: 2, reto: true, conta: 0.1 }, saiJa: { ate: 1, em: 0.3, reto: true, depois: 'sai' } } },
    { fala: ['Mesmo muro, com {ficam}:', { com: 'quinzeJa', t: ' {dias} dias.' }], luz: { quatro: 1 }, move: { limpa: { ate: 1, em: 0.7, reto: true }, dias4: { ate: 1, em: 6.5, reto: true, conta: 0.1, depois: 'limpa' }, quinzeJa: { ate: 1, em: 0.3, reto: true, depois: 'dias4' } } },
    { fala: ['{total} blocos para {ficam}:', { com: 'va', t: ' divida.' }], luz: { div: 1 }, move: { va: V(0.9), vf: V(1.5, 'va'), vq: { ...V(1, 'vf'), conta: true }, un: { ate: 1, em: 0.3, reto: true, depois: 'vq' } } },
    { fala: ['Menos gente, mais dias:', { com: 'i4', t: ' é inversa.' }], luz: { par: 1 }, move: { i4: V(0.9), i15: { ...V(0.8, 'i4'), conta: true }, un2: { ate: 1, em: 0.3, reto: true, depois: 'i15' } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p), TN = 2.9;
/** o palco: g = a linha do chão, a primeira pessoa, o canto do muro, as contagens, a folhinha e a conta. A largura a mais da folha afasta os dois lados */
export const medidas = (H, extra = 0) => { const s = extra / 4; return { g: 122, pessoa: 96 - s, passo: 35, muro: 304 + s, bw: 25, bh: 14, c: 192, cx: { p: 180 - s, b: 440 + s, d: 592 + s }, conta: { p: 372 + s, d: 412 + s, t: 470 + s, y: 229, f: 386 + s, yf: 278, r: 456 + s }, s }; };
/** onde fica o bloco i (o meio dele), de baixo para cima e da esquerda para a direita, com as juntas desencontradas */
export const lugar = (M, i) => { const f = Math.floor(i / FIADA), k = i % FIADA; return [M.muro + (k + 0.5) * M.bw + (f % 2) * M.bw / 2, M.g - (f + 0.5) * M.bh]; };

export const desenho = (H, E = linha.fim, extra = 0) => {
  const M = medidas(H, extra), { g, c, cx, conta: K, s } = M, N = numeros(), px = (i) => M.pessoa + i * M.passo;
  let o = '', nomes = '', voo = '', gente = '', ar = '';
  const p = (nome, k) => ilustra('muro/' + nome, k), pessoa = (nome, x, op = 1, sx = 1) => { const [w, h, m] = GENTE[nome]; return p(nome, { x, y: g + 5, w, h, px: m, py: 1, sx, op }); };
  const bloco = (i, x, y, op = 1) => p('bloco' + (1 + (i * 5 + Math.floor(i / FIADA) * 7) % 3), { x, y, w: 29, h: 18, op });
  // os dias: quantos já acabaram e em que parte do dia estamos
  const segunda = E.limpa > 0, T = segunda ? N.dias : D, n = segunda ? N.ficam : P, q = (segunda ? E.dias4 : E.dias) * T, dia = Math.min(T - 1, Math.floor(q)), f = q >= T ? 1 : q - dia;
  // o chão, fechado nas pontas, com os tufos fora do lugar do muro; e o contorno do muro que vai ser feito
  const W = 784, x0 = 32 - 2 * s, x1 = 636 + 2 * s, traco = (x, cor = '#301c16', w = 1.4) => seg(x, g - 0.5, x, g + 17.5, 'f-ax').replace('<line ', `<line style="stroke:${cor};stroke-width:${w}" `);
  for (const [x, v] of [[x0 + 16, 1], [px(P - 1) + 24 + s, -1], ...(s > 15 ? [[px(P - 1) + 24 + 2 * s, 1]] : [])]) if (x < M.muro - 13) o += p('tufo', { x, y: g + 1.5, w: TUFO[0], h: TUFO[1], py: 1, sx: v });
  o += p('chao', { x: x0 - 8, y: g - 2.6, w: W, h: 22, px: 0, py: 0, corte: { x0: 8 / W, x1: (8 + x1 - x0) / W } }) + traco(x0 + 0.5) + traco(x1 - 0.5) + traco(x0 - 0.8, 'rgba(252,250,245,.6)', 1) + traco(x1 + 0.8, 'rgba(252,250,245,.6)', 1);
  const cheio = segunda ? Math.max(1 - E.limpa, fase(E.dias4, 0.8, 1)) : fase(E.dias, 0.8, 1), [ma, mb, mc] = [M.muro, M.muro + (FIADA + 0.5) * M.bw, g - 5 * M.bh];
  o += some(seg(ma, g - 2, ma, mc, 'f-pj') + seg(ma, mc, mb, mc, 'f-pj') + seg(mb, mc, mb, g - 2, 'f-pj'), 1 - cheio);
  // o muro: no fim de cada dia, um bloco de cada pedreiro
  const noDia = segunda ? N.ficam : P;
  for (let i = 0; i < N.total; i++) {
    const [x, y] = lugar(M, i), d = Math.floor(i / noDia), velho = segunda ? 1 - E.limpa : 1 - fase(E.limpa, 0, 1);
    if (i === 0 && !segunda) { // o primeiro bloco sai da mão do pedreiro da frente
      const sobe = suave(fase(E.um, 0.08, 0.3)), v = suave(fase(E.um, 0.34, 0.94)), mx = mix(px(P - 1) + 13, px(P - 1) + 30, sobe), my = mix(g - 45, g - 78, sobe); if (E.um <= 0) continue; ar += bloco(i, mix(mx, x, v), mix(my, y, v ** 1.5), fase(E.um, 0.02, 0.1)); continue;
    }
    const k = d < dia ? 1 : d > dia ? 0 : q >= T ? 1 : fase(f, 0.3, 0.7);
    if (segunda && E.limpa < 1) o += bloco(i, x, y, velho); else if (k > 0) o += bloco(i, x, y - 12 * (1 - suave(k)), lim(k * 1.6));
  }
  // a gente: com o bloco na mão, estica o braço para pôr, e pega outro
  for (let i = 0; i < P; i++) {
    const x = px(i), sai = i < S, ativo = segunda ? E.dias4 : E.dias, b = ativo > 0 && ativo < 1 ? fase(f - 0.05 * (P - 1 - i), 0.06, 0.18) * (1 - fase(f - 0.05 * (P - 1 - i), 0.56, 0.68)) : i === P - 1 && !segunda && E.dias === 0 ? fase(E.um, 0.17, 0.22) * (1 - fase(E.um, 0.92, 0.97)) : 0;
    const apagado = i === P - 1 ? 1 : 1 - 0.6 * (1 - E.todos), duas = (A, B, t, xx, op, sx) => pessoa(A, xx, op * Math.min(1, 2 - 2 * t), sx) + pessoa(B, xx, op * Math.min(1, 2 * t), sx);
    if (sai && E.sai > 0) { // vira para trás e vai embora, passo a passo
      const anda = fase(E.sai, 0.08, 1), xx = x - 46 * anda, op = lim((1 - anda) / 0.35), v = anda * 3, t = v % 1, par = Math.floor(v) % 2, troca = fase(t, 0.9, 1), [A, B] = par ? ['b', 'a'] : ['a', 'b'];
      gente += pessoa('tem' + (i + 1), x, 1 - fase(E.sai, 0.03, 0.06)) + some(duas(`anda${i + 1}${A}`, `anda${i + 1}${B}`, troca, xx, op, -1), fase(E.sai, 0, 0.04)); continue;
    }
    gente += duas('tem' + (i + 1), 'poe' + (i + 1), b, x, apagado, 1);
  }
  // as três contagens: pedreiros, blocos e a folhinha com o dia
  nomes += texto(cx.p, c - 28, 'pedreiros', { solto: true }) + texto(cx.b, c - 28, 'blocos', { solto: true }) + texto(cx.d - 36, c - 1, 'dias', { a: 'end', solto: true });
  const num = (x, y, v, op, est = '') => some(texto(x, y, v, { c: 'm semh', solto: true }).replace('<text ', `<text ${est}`), op), papel = 'style="fill:#30201a" ', yd = c - 1;
  o += p('folhinha', { x: cx.d, y: c - 15, w: 48, h: 53.67 });
  o += some(caixinha(cx.p, c), Math.max(E.so, E.seis, E.dois, E.quatro, E.div, E.par)) + some(caixinha(cx.b, c, N.total), E.sess) + some(ret(cx.d - 14.5, yd - 19, 27, 23, 'f-vez', 5).replace('<rect ', '<rect style="fill:#bcc7ec" '), Math.max(E.dez, E.div, E.par, E.seis, E.quatro));
  nomes += num(cx.p, c, N.um, 1 - fase(E.todos, 0, 0.45)) + num(cx.p, c, P, fase(E.todos, 0.5, 1) * (1 - fase(E.sai, 0.3, 0.42)) * deixa(E.vp)) + num(cx.p, c, N.ficam, fase(E.sai, 0.46, 0.58) * deixa(E.vf));
  /** a contagem que troca de número a cada dia: o velho some antes de o novo entrar */
  const conta = (v, op) => { if (op <= 0) return []; const i = Math.floor(v), r = v - i; return r === 0 ? [[i, op]] : [[i, op * (1 - fase(r, 0.3, 0.5))], [i + 1, op * fase(r, 0.52, 0.72)]]; };
  const primeira = 1 - fase(E.limpa, 0, 0.45), depois = segunda ? 1 : 0;
  // dia 1 já aparece com o primeiro bloco; os 6 blocos dele se completam no começo da contagem dos dias
  const vb = !segunda && q < 1 ? [[0, 1 - fase(E.um, 0.7, 0.82)], [1, fase(E.um, 0.84, 0.95) * (1 - fase(q, 0.3, 0.5))], [N.p, fase(q, 0.52, 0.72)]] : conta(q, 1).map(([v, op]) => [v * n, op]);
  const vd = !segunda && q < 1 ? [[1, fase(E.um, 0, 0.12)]] : q >= T ? [[T, 1]] : [[dia, 1 - fase(f, 0, 0.24)], [dia + 1, fase(f, 0.26, 0.5)]].filter(([v]) => v > 0);
  if (!segunda || E.limpa < 0.5) { nomes += (segunda ? [[N.total, 1]] : vb).map(([v, op]) => num(cx.b, c, v, op * primeira * (v === N.total ? deixa(E.vt) : 1))).join('') + (segunda ? [[D, 1]] : vd).map(([v, op]) => num(cx.d, yd, v, op * primeira * (v === D ? deixa(E.vd) : 1), papel)).join(''); }
  else { const e2 = fase(E.limpa, 0.55, 1); nomes += vb.map(([v, op]) => num(cx.b, c, v, op * e2)).join('') + vd.map(([v, op]) => num(cx.d, yd, v, op * e2 * (v === N.dias ? deixa(E.vq) : 1), papel)).join(''); }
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
  return o + gente + ar + nomes + voo;
};

/** a frase, embaixo dos pedreiros: a seta vai até o que muda; nas contas não há seta, para os números passarem */
export const nota = (H, { k: m, pedacos }, { z = 1, extra = 0 } = {}) => {
  const { c, cx, conta: K, s } = medidas(H, extra), min = Math.min(34, 26.2 / z), t1 = Math.max(28, min), t2 = Math.max(33, min), x = 48 - s, y = 250;
  const e = fimDe(x, pedacos[0].t, t1) + 8, folhinha = (fundo) => [[e + (m === 4 ? 14 : 0), y - 8], [cx.d - 120, y + fundo], [cx.d - 22, c + 20]];
  const seta = [[[e, y - 8], [cx.b - 6, y - 4], [cx.b, c + 14]], folhinha(36), null, [[e, y - 8], [e + 34, c], [cx.p + 20, c - 6]], folhinha(44), null, null][m];
  return aoLado(pedacos, { x, y, cor: m === 6 ? 'sen' : '', seta, t1, t2, salta: 35 });
};
