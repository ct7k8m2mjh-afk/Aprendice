/**
 * Regra de três inversa: o muro inteiro à vista. Cada linha é um pedreiro, cada coluna é um dia, e cada quadradinho é o que um pedreiro
 * faz num dia. 6 linhas por 10 colunas dão 60. Com 4 pedreiros, os 20 quadradinhos dos outros 2 passam, de 4 em 4, para os 4 que ficam: o
 * muro só acaba no dia 15. Todo número aparece primeiro no muro e depois na conta (dono, 30/12/2026): o 6 e o 10 saem da última
 * linha e da última coluna, o 60 é contado de 10 em 10, e o 15 sai do dia em que o muro acaba.
 */
import { texto, mao, some, seg, ponto, ret, viaja, caixinha, deixa } from './ferramentas.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M02.2';
export const desc = 'Um muro de 60 quadradinhos: cada linha é um pedreiro e cada coluna é um dia. Com 6 pedreiros, são 10 dias. Com 4, os 20 quadradinhos dos outros 2 vão para o fim das outras linhas, e o muro leva 60 sobre 4, que dá 15 dias. Menos pedreiros, mais dias: é inversa.';
export const alturas = [360, 330, 300, 270, 240];
const P = 6, D = 10, S = 2;
export const numeros = () => { const total = P * D, ficam = P - S; return { um: 1, p: P, d: D, saem: S, ficam, total, dias: total / ficam, linhas: Array.from({ length: P }, (_, i) => i + 1), dezenas: Array.from({ length: P }, (_, i) => (i + 1) * D), colunas: Array.from({ length: total / ficam }, (_, i) => i + 1) }; };
export const dados = ['um', 'p', 'd', 'saem', 'ficam']; // o que a frase dá de saída
export const roteiro = {
  comeco: { gente: 1, seis: 0, dez: 0, dois: 0, quatro: 0, dias: 0, um: 0, vp: 0, vd: 0, conta: 0, total: 0, sai: 0, parte: 0, passa: 0, vt: 0, vf: 0, quinze: 0, sessenta: 0, fim4: 0, fim: 0 },
  momentos: [
    { fala: ['{p} pedreiros', { com: 'dias', t: ' fazem o muro em {d} dias.' }], luz: { seis: 1 }, move: { dias: { ate: 1, em: 2.2, reto: true } } },
    { fala: '{um} quadradinho: {um} pedreiro, {um} dia.', luz: { um: 1 } },
    { fala: ['O muro todo: {p} · {d}', { com: 'total', t: ' = {total} quadradinhos.' }], luz: { seis: 1, dez: 1 }, move: { vp: { ate: 1, em: 0.9, reto: true, conta: 0.1 }, vd: { ate: 1, em: 1.3, reto: true, conta: 0.3, depois: 'vp' }, conta: { ate: 1, em: 2.4, reto: true, conta: 0.3, depois: 'vd' }, total: { ate: 1, em: 1, reto: true, conta: true, depois: 'conta' } } },
    { fala: 'E se forem {ficam} pedreiros, e não {p}?', luz: { dois: 1 }, move: { sai: { ate: 1, em: 0.7, reto: true } } },
    { fala: ['A parte dos outros {saem}', { com: 'passa', t: ' vai para os {ficam}.' }], luz: { quatro: 1, parte: 1 }, move: { passa: { ate: 1, em: 3.6, reto: true } } },
    { fala: ['{total} quadradinhos para {ficam}', { com: 'quinze', t: ': {dias} dias.' }], luz: { sessenta: 1, fim4: 1 }, move: { vt: { ate: 1, em: 1.1, reto: true, conta: 0.2 }, vf: { ate: 1, em: 1.5, reto: true, conta: 0.4, depois: 'vt' }, quinze: { ate: 1, em: 1.4, reto: true, conta: true, depois: 'vf' } } },
    { fala: 'Menos pedreiros, mais dias: **inversa**.', luz: { fim: 1 } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p);
const X0 = 136, CW = 29, TN = 2.9;
/** o palco: a altura do quadradinho muda com a altura da figura; b = a base da conta à mão, embaixo do muro */
export const medidas = (H) => { const ch = Math.min(34, Math.floor((H - 35 - 97) / P)), y0 = 33, pe = y0 + P * ch; return { y0, ch, pe, b: pe + 46 }; };

export const desenho = (H, E = linha.fim) => {
  const { y0, ch, pe, b } = medidas(H), N = numeros(), X = (c) => X0 + c * CW, Y = (l) => y0 + l * ch, base = (l) => Y(l) + ch / 2 + 6.5, cx = (c) => X(c) + CW / 2;
  let o = '', nomes = '', voo = '';
  const tijolo = (x, y, c) => ret(x + 2, y + 2, CW - 4, ch - 4, c, 3);
  const naLinha = (l) => ({ x: 118, y: base(l), l: 'n' }), noDia = (c) => ({ x: cx(c), y: 23, l: 'n' });
  // os dias passam: a cada coluna, cada pedreiro faz o quadradinho dele
  /** de cada 2 colunas dos que faltam (2 linhas × 2) nasce 1 coluna dos que ficam (4 linhas); as da direita vão primeiro, para não passar por cima das outras */
  const destino = (l, c) => [(D / 2) - 1 - Math.floor(c / 2), (c % 2) * N.saem + l - N.ficam];
  const feito = (c) => fase(E.dias * D, c, c + 0.9);
  for (let l = 0; l < P; l++) for (let c = 0; c < D; c++) if (l < N.ficam || E.sai < 1 || E.passa < 1) {
    const [col, lin] = destino(l, c), vai = l >= N.ficam ? fase(E.passa, col * 0.15, col * 0.15 + 0.4) : 0, m = suave(vai);
    const x = l >= N.ficam ? mix(X(c), X(D + col), m) : X(c), y = l >= N.ficam ? mix(Y(l), Y(lin), m) : Y(l), cor = l >= N.ficam ? Math.max(E.parte, E.passa > 0 ? 1 : 0) : 0;
    o += some(cor < 1 ? tijolo(x, y, 'f-vez') : '', feito(c) * (1 - cor)) + some(tijolo(x, y, 'f-vez-c'), feito(c) * cor);
  } else { const [col, lin] = destino(l, c); o += tijolo(X(D + col), Y(lin), 'f-vez-c'); }
  o += some(tijolo(X(0), Y(0), 'f-b1'), E.um);
  // o lugar dos 2 que saíram
  o += some([[X(0), Y(4), X(D), Y(4)], [X(D), Y(4), X(D), pe], [X(D), pe, X(0), pe], [X(0), pe, X(0), Y(4)]].map((s) => seg(...s, 'f-pj')).join(''), fase(E.passa, 0.1, 0.4) * (1 - fase(E.passa, 0.85, 0.95))); nomes += some(texto((X(D) + X(N.dias)) / 2, Y(4) + 20, `parte dos outros ${N.saem}`, { c: 'l', solto: true }), fase(E.passa, 0.92, 1));
  // quem trabalha: um boneco e um número por linha
  for (let l = 0; l < P; l++) {
    const op = E.gente * (l < N.ficam ? 1 : 1 - E.sai), y = Y(l) + ch / 2, k = Math.min(1, ch / 26), some1 = l === P - 1 ? deixa(E.vp) : l === N.ficam - 1 ? deixa(E.vf) : 1;
    o += some(ponto(90, y - 6 * k, 'f-A', 4.6 * k) + `<path class="f-A" d="M${(90 - 8 * k).toFixed(1)} ${(y + 10 * k).toFixed(1)}a${(8 * k).toFixed(1)} ${(9 * k).toFixed(1)} 0 0 1 ${(16 * k).toFixed(1)} 0Z"/>`, op);
    const vez4 = E.quatro * fase(E.passa, 0, 0.08); // os 4 só acendem quando a parte começa a chegar neles
    const aponta = l >= N.ficam ? E.dois * (1 - E.sai) : 0, luz = Math.max(aponta, l === 0 ? Math.max(E.um, vez4) : l === P - 1 ? Math.max(E.seis, E.vp > 0 ? 1 - E.sai : 0) : l === N.ficam - 1 ? Math.max(E.fim4, vez4, E.fim) : l < N.ficam ? vez4 : 0);
    o += some(caixinha(118, base(l)), luz);
    nomes += some(texto(118, base(l), l + 1, { c: 'semh', solto: true }), op * some1);
  }
  // os dias: o número entra com a coluna
  for (let c = 0; c < N.dias; c++) {
    const op = c < D ? feito(c) : fase(E.passa, (c - D) * 0.15 + 0.2, (c - D) * 0.15 + 0.4), some1 = c === D - 1 ? deixa(E.vd) : c === N.dias - 1 ? deixa(E.quinze) : 1;
    const luz = c === 0 ? E.um : c === D - 1 ? E.dez : c === N.dias - 1 ? Math.max(E.vf > 0 ? fase(E.vf, 0.9, 1) * (1 - E.fim) : 0, E.fim) : 0;
    o += some(caixinha(cx(c), 23, c + 1), luz); nomes += some(texto(cx(c), 23, c + 1, { c: 'semh', solto: true }), op * some1);
  }
  const contando = fase(E.conta, 0.07, 0.14) * (1 - fase(E.sai, 0, 0.3)), semDias = fase(E.conta, 0, 0.06) * (1 - fase(E.sai, 0.35, 0.7)); // enquanto o muro é contado, a coluna do lado é de quadradinhos, não de dias
  nomes += some(texto(44, 23, 'pedreiros', { c: 'l', a: 'start', solto: true }), E.gente) + some(texto(mix(X(D), X(N.dias), suave(fase(E.passa, 0, 0.36))) + 8, 23, 'dias', { c: 'l', a: 'start', solto: true }), feito(0) * (1 - semDias)) + some(texto(X(D) + 8, 23, 'quadradinhos', { c: 'l', a: 'start', solto: true }), contando); // anda junto com a última coluna
  // o muro contado de 10 em 10, uma linha por vez; o último, 60, é o que vai para a conta
  const qt = { x: X(D) + 24, y: base(P - 1), l: 'n' };
  N.dezenas.forEach((n, l) => { const op = fase(E.conta, l / P + 0.02, l / P + 0.1) * (1 - E.sai) * (l === P - 1 ? 1 : 1 - 0.3 * fase(E.conta, (l + 1) / P, (l + 1) / P + 0.08)); if (!op) return; if (l === P - 1) o += some(caixinha(qt.x, qt.y, n), op); nomes += some(texto(qt.x, base(l), n, { c: 'semh', solto: true }), op * (l === P - 1 ? deixa(E.total) : 1)); });
  // a conta do muro: 6 · 10 = 60. O 6 sai da última linha e o 10, da última coluna
  const chega = (p, d, s) => (p >= 1 ? mao(d.x, d.y, s, { c: 'semh' }) : ''), lp = { x: 160, y: b, l: 'mao', dx: TN }, ld = { x: 200, y: b, l: 'mao', dx: TN }, lt = { x: 254, y: b, l: 'mao', dx: TN };
  o += some(caixinha(lp.x + TN, b) + caixinha(ld.x + TN, b, N.d), Math.min(1, E.vp * 12) * (1 - fase(E.sai, 0, 0.6))) + some(caixinha(lt.x + TN, b, N.total), E.sessenta);
  voo += viaja(E.vp, naLinha(P - 1), lp, N.p) + viaja(E.vd, noDia(D - 1), ld, N.d, { sai: [0, (b - 23) * 0.55], chega: [0, -(b - 23) * 0.35] });
  nomes += chega(E.vp, lp, N.p) + chega(E.vd, ld, N.d) + some(mao(178, b, '·', { c: 'semh' }), E.vp) + some(mao(226, b, '=', { c: 'semh' }) + (E.total >= 1 ? some(mao(lt.x, b, N.total, { c: 'semh' }), deixa(E.vt)) : ''), fase(E.total, 0, 0.1));
  o += some(caixinha(lt.x + TN, b, N.total), fase(E.total, 0, 0.1) * (1 - fase(E.sai, 0, 0.6)));
  voo += viaja(E.total, qt, lt, N.total, { sai: [10, 44], chega: [30, 0] });
  // 60 dividido pelos 4 que ficam. O 60 vem da conta e o 4, da última linha que ficou; o 15 volta para a coluna dele
  const fx = 400, a = { x: fx, y: b - 17, l: 'mao', dx: TN }, f = { x: fx, y: b + 17, l: 'mao', dx: TN }, r = { x: fx + 62, y: b, l: 'mao', dx: TN };
  o += some(caixinha(a.x + TN, a.y, N.total) + caixinha(f.x + TN, f.y), Math.min(1, E.vt * 12) * (1 - E.fim)) + some(caixinha(r.x + TN, b, N.dias), fase(E.quinze, 0, 0.08) * (1 - E.fim));
  nomes += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${fx - 18}" y1="${b - 7}" x2="${fx + 22}" y2="${b - 7}"/>`, Math.min(1, E.vt * 12));
  voo += viaja(E.vt, lt, a, N.total, { sai: [40, -34], chega: [-60, -10] }) + viaja(E.vf, naLinha(N.ficam - 1), f, N.ficam, { sai: [150, 0], chega: [-70, 0] });
  nomes += chega(E.vt, a, N.total) + chega(E.vf, f, N.ficam) + some(mao(fx + 36, b, '=', { c: 'semh' }) + (E.quinze >= 1 ? mao(r.x, b, N.dias, { c: 'semh' }) : '') + some(mao(r.x + 38, b, 'dias', { c: 'semh' }), E.fim), fase(E.quinze, 0, 0.08));
  voo += viaja(E.quinze, noDia(N.dias - 1), r, N.dias, { sai: [44, 110], chega: [205, 0] });
  return o + nomes + voo;
};
