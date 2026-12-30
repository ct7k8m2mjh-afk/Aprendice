/**
 * A caixa que perde uma bola: por que a segunda fração tem 4 embaixo. As contagens ficam escritas embaixo da caixa (azuis, laranja e
 * total), e são elas que viajam para as frações (dono, 30/12/2026). Quando a primeira bola sai, as contagens mudam à vista: é daí que
 * vem o 2 sobre 4. A segunda também sai. Depois todas voltam, saem duas laranja, e as duas chances se somam.
 */
import { texto, mao, some, seg, ponto, viaja, caixinha, deixa } from './ferramentas.mjs';
import { monta } from './tempo.mjs';
export const cena = 'G20-2';
export const desc = 'Uma caixa com 3 bolas azuis e 2 laranja, de onde saem duas, sem devolver. Azul e azul: 3 sobre 5 vezes 2 sobre 4, que dá 6 sobre 20. Laranja e laranja: 2 sobre 5 vezes 1 sobre 4, que dá 2 sobre 20. A mesma cor é um caso ou o outro: 6 mais 2, sobre 20, que dá 8 sobre 20.';
export const alturas = [360, 330, 300];
const AZ = 3, LA = 2;
export const numeros = () => { const t = AZ + LA; return { az: AZ, la: LA, t, az2: AZ - 1, la2: LA - 1, t2: t - 1, az3: AZ - 2, la3: LA - 2, t3: t - 2, pa: AZ * (AZ - 1), pl: LA * (LA - 1), pt: t * (t - 1), soma: AZ * (AZ - 1) + LA * (LA - 1) }; };
export const dados = ['az', 'la', 't']; // o que a frase dá de saída
const SAI = (depois) => ({ ate: 1, em: 0.8, reto: true, ...(depois ? { depois } : {}) });
const V = (em, depois) => ({ ate: 1, em, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
export const roteiro = {
  comeco: { lugar: 0, sairam: 0, cAz: 0, cT: 0, cLa: 0, a1: 0, a2: 0, sai: 0, a3: 0, a4: 0, saiB: 0, pa: 0, volta: 0, l1: 0, l2: 0, sai2: 0, l3: 0, l4: 0, sai3: 0, pl: 0, volta2: 0, s1: 0, s2: 0, s3: 0, s20: 0, res: 0, fim: 0 },
  momentos: [
    { fala: 'Saem duas: qual a chance de cor igual?', luz: { lugar: 1 } },
    { fala: 'São {t} bolas: {az} [sen:azuis] e {la} [cos:laranja].', luz: { cAz: 1, cLa: 1, cT: 1 } },
    { fala: 'Primeira bola [sen:azul]: {az} em {t}.', luz: { cAz: 1, cT: 1 }, move: { a1: V(1.3), a2: V(1.2, 'a1') } },
    { fala: ['Ela não volta.', { com: 'a3', t: ' Segunda [sen:azul]: {az2} em {t2}.' }], luz: { cAz: 1, cT: 1, sairam: 1 }, move: { sai: SAI(), a3: V(1.4, 'sai'), a4: V(1.3, 'a3'), saiB: SAI('a4') } },
    { fala: ['Uma **e** depois a outra:', { com: 'pa', t: ' multiplique.' }], luz: { sairam: 1 }, move: { pa: { ate: 1, em: 1, reto: true, conta: true } } },
    { fala: ['As bolas voltam.', { com: 'l1', t: ' Uma [cos:laranja]: {la} em {t}.' }], luz: { cLa: 1, cT: 1 }, move: { volta: { ate: 1, em: 0.8, reto: true }, l1: V(1.2, 'volta'), l2: V(1.1, 'l1') } },
    { fala: ['Outra [cos:laranja]:', { com: 'l3', t: ' {la2} em {t2}.' }, { com: 'pl', t: ' Dá {pl} em {pt}.' }], luz: { cLa: 1, cT: 1, sairam: 1 }, move: { sai2: SAI(), l3: V(1.3, 'sai2'), l4: V(1.2, 'l3'), sai3: SAI('l4'), pl: { ate: 1, em: 0.8, reto: true, conta: true, depois: 'sai3' } } },
    { fala: ['[sen:Duas azuis] **ou** [cos:duas laranja]:', { com: 's20', t: ' {soma} em {pt}.' }], luz: { res: 1 }, move: { volta2: { ate: 1, em: 0.8, reto: true }, s1: V(1, 'volta2'), s2: V(1, 's1'), s3: V(1, 's2'), s20: { ate: 1, em: 0.7, reto: true, conta: true, depois: 's3' }, fim: { ate: 1, em: 0.4, reto: true, depois: 's20' } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, TN = 2.9;
/** o palco: yb = o fundo da caixa; c = a base das contagens; y1 e y2 = a barra das frações de cada caminho */
export const medidas = (H) => { const [topo, yb, c, y1, y2] = H >= 360 ? [46, 178, 244, 186, 276] : H >= 330 ? [38, 166, 230, 172, 250] : [24, 146, 206, 146, 216]; return { topo, yb, c, y1, y2 }; };

export const desenho = (H, E = linha.fim) => {
  const { topo, yb, c, y1, y2 } = medidas(H), N = numeros(), R = 17, parede = yb - 68;
  let o = '', nomes = '', voo = '', pts = '';
  // a caixa, aberta em cima, e o lugar da bola que saiu
  const X0 = 48, X1 = 242; o += seg(X0, parede, X0, yb) + seg(X0, yb, X1, yb) + seg(X1, yb, X1, parede);
  const fora = [0, 1].map((k) => ({ x: 304 + 46 * k, y: topo + 30 }));
  o += fora.map((f, k) => some(`<circle class="f-vez" cx="${f.x}" cy="${f.y}" r="${R + 3}"/>`, Math.max(E.lugar, E.sairam * (k ? 1 : fase(Math.max(E.saiB * (1 - E.volta), E.sai3), 0, 0.2)))) + `<circle class="f-pj" cx="${f.x}" cy="${f.y}" r="${R + 3}" style="fill:none"/>`).join(''); nomes += texto(fora[1].x + 34, fora[1].y + 6, 'as duas que saem', { c: 'l', a: 'start', solto: true });
  // as bolas em fila: 3 azuis e 2 laranja. As que saem sobem retas, sem passar por trás de outra, e atravessam por cima da parede; entre um caso e o outro, todas voltam
  const lugar = [0, 1, 2, 3, 4].map((i) => [X0 + 23 + 37 * i, yb - R - 2]);
  const ritmo = (p) => (p < 0.2 ? p * p / 0.4 : p > 0.8 ? 0.8 - (1 - p) ** 2 / 0.4 : p - 0.1) / 0.8; // arranca e para macio, e no meio anda sempre igual
  const anda = (de, p, f) => { // passos iguais ao longo do caminho
    const em = (q) => [mix(de[0], f.x, q ** (de[0] > 200 ? 3 : 1.8)), f.y + (de[1] - f.y) * (1 - q) ** 3], P = Array.from({ length: 25 }, (_, i) => em(i / 24)), L = [0]; for (let i = 1; i < 25; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const falta = ritmo(p) * L[24]; let i = 1; while (i < 24 && L[i] < falta) i++; const r = (falta - L[i - 1]) / (L[i] - L[i - 1]); return [mix(P[i - 1][0], P[i][0], r), mix(P[i - 1][1], P[i][1], r)];
  };
  const saida = { 2: [E.sai * (1 - E.volta), 1], 1: [E.saiB * (1 - E.volta), 0], 4: [E.sai2 * (1 - E.volta2), 1], 3: [E.sai3 * (1 - E.volta2), 0] };
  lugar.forEach((de, i) => { const [p, k] = saida[i] || [0, 0], [x, y] = anda(de, p, fora[k]); pts += ponto(x, y, i < AZ ? 'f-b1' : 'f-b2', R); });
  // as contagens, que mudam quando a bola sai (o número velho some antes de o novo entrar)
  const troca = (x, partes) => partes.map(([s, op]) => some(texto(x, c, s, { c: 'm semh', solto: true }), op)).join(''), antes = (p) => 1 - fase(p, 0.35, 0.6), depois = (p) => fase(p, 0.65, 0.95);
  const cx = { az: 80, la: 145, t: 210 }, A = antes, D = depois, cheia = A(E.sai) + D(E.volta), umaAz = D(E.sai) * A(E.saiB), duasAz = D(E.saiB) * A(E.volta), semLa = A(E.sai2) + D(E.volta2), umaLa = D(E.sai2) * A(E.sai3), duasLa = D(E.sai3) * A(E.volta2);
  nomes += texto(cx.az, c - 30, 'azuis', { c: 'sen', solto: true }) + texto(cx.la, c - 30, 'laranja', { c: 'cos', solto: true }) + texto(cx.t, c - 30, 'total', { solto: true });
  const pronta = E.pa ? fase(E.volta, 0.9, 1) : 1; // depois das azuis, as contagens só acendem com a caixa cheia de novo
  o += some(caixinha(cx.az, c), E.cAz) + some(caixinha(cx.la, c), E.cLa * pronta) + some(caixinha(cx.t, c), E.cT * pronta);
  nomes += troca(cx.az, [[N.az, cheia * deixa(E.a1)], [N.az2, umaAz * deixa(E.a3)], [N.az3, duasAz]]) + troca(cx.la, [[N.la, semLa * deixa(E.l1)], [N.la2, umaLa * deixa(E.l3)], [N.la3, duasLa]]) + troca(cx.t, [[N.t, cheia * semLa * deixa(E.a2) * deixa(E.l2)], [N.t2, (umaAz + umaLa) * deixa(E.a4) * deixa(E.l4)], [N.t3, duasAz + duasLa]]);
  // os dois caminhos: 3 sobre 5 vezes 2 sobre 4; 2 sobre 5 vezes 1 sobre 4
  const F1 = 322, F2 = 382, F3 = 452, barra = (x, y, w = 15) => `<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${x - w}" y1="${y}" x2="${x + w + 4}" y2="${y}"/>`, cima = (x, y) => ({ x, y: y - 10, l: 'mao', dx: TN }), baixo = (x, y) => ({ x, y: y + 24, l: 'mao', dx: TN }), sinal = (x, y, s) => mao(x, y + 7, s, { c: 'semh' });
  /** número colorido que fica na cor da tinta enquanto está no quadradinho azul (q = quanto da cor) */
  const cor2 = (x, y, t, k, q) => (q >= 1 ? mao(x, y, t, { c: k + ' semh' }) : mao(x, y, t, { c: 'semh' }).replace('<text ', `<text style="fill:color-mix(in srgb,var(--lv-${k}) ${Math.round(100 * q)}%,var(--cad-tinta))" `));
  const chega = (p, d, s) => (p >= 1 ? mao(d.x, d.y, s, { c: 'semh' }) : ''), conta = (n, col) => ({ x: cx[col], y: c, l: 'm' });
  const fundoVoo = (d) => (d.y > y1 + 30 ? H - 6 : c + 66); // o caminho passa por baixo das contagens
  const caminho = (y, cor, P, S, res, cs, col) => {
    const D = [cima(F1, y), baixo(F1, y), cima(F2, y), baixo(F2, y)], aberto = P.map((p) => Math.min(1, p * 12)), some1 = 1 - Math.min(1, res * 3);
    pts += some(ponto(F1 - 51, y, cor, 8) + ponto(F1 - 32, y, cor, 8), aberto[0]);
    o += some(barra(F1, y), aberto[0]) + some(barra(F2, y), aberto[2]) + D.map((d, i) => some(caixinha(d.x + TN, d.y), aberto[i < 2 ? 0 : 2] * (i < 2 ? 1 - aberto[2] : 1) * some1)).join('');
    const de = [conta(S[0], col), conta(S[1], 't'), conta(S[2], col), conta(S[3], 't')];
    // o número sai por baixo das contagens, atravessa e entra na fração por baixo (o de baixo) ou pela esquerda (o de cima)
    D.forEach((d, i) => { voo += viaja(P[i], de[i], d, S[i], { sai: [0, fundoVoo(d) - c], chega: [0, fundoVoo(d) - d.y] }); nomes += chega(P[i], d, S[i]); });
    nomes += some(sinal((F1 + F2) / 2 + 2, y, '·'), aberto[2]) + some(sinal(F2 + 34, y, '='), fase(res, 0, 0.2)) + some(cor2(F3, y - 10, S[4], cs, 1 - E.res * (1 - E.fim)), fase(res, 0.05, 0.3) * (cs === 'sen' ? deixa(E.s1) : deixa(E.s2))) + some(barra(F3, y, 18) + (cs === 'cos' ? some(cor2(F3, y + 24, N.pt, cs, 1 - E.res * (1 - E.fim)), deixa(E.s3)) : mao(F3, y + 24, N.pt, { c: cs + ' semh' })), fase(res, 0.1, 0.35));
  };
  caminho(y1, 'f-b1', [E.a1, E.a2, E.a3, E.a4], [N.az, N.t, N.az2, N.t2, N.pa], E.pa, 'sen', 'az');
  caminho(y2, 'f-b2', [E.l1, E.l2, E.l3, E.l4], [N.la, N.t, N.la2, N.t2, N.pl], E.pl, 'cos', 'la');
  // um caminho ou o outro: o 6 e o 2 vão para a soma
  { const y = (y1 + y2) / 2, G = 514, d6 = cima(G - 20, y), d2 = cima(G + 20, y), ab = Math.min(1, E.s1 * 10);
    voo += viaja(E.s1, cima(F3, y1), d6, N.pa, { sai: [30, 0], chega: [0, -34] }) + viaja(E.s2, cima(F3, y2), d2, N.pl, { sai: [68, 60], chega: [76, 30] }) + viaja(E.s3, baixo(F3, y2), baixo(G + 2, y), N.pt, { sai: [50, 0], chega: [0, 44] });
    o += some(caixinha(F3 + TN, y2 + 24, N.pt) + caixinha(F3 + TN, y1 - 10) + caixinha(F3 + TN, y2 - 10), E.res * (1 - E.fim)) + some(caixinha(d6.x + TN, d6.y) + caixinha(d2.x + TN, d2.y), ab * (1 - E.fim)) + some(caixinha(G + 2 + TN, y + 24, N.pt), Math.min(1, E.s3 * 10) * (1 - E.fim)) + some(barra(G, y, 30), ab);
    nomes += (E.s1 >= 1 ? cor2(d6.x, d6.y, N.pa, 'sen', E.fim) : '') + (E.s2 >= 1 ? cor2(d2.x, d2.y, N.pl, 'cos', E.fim) : '') + some(mao(G + 2, y - 10, '+', { c: 'semh' }), ab) + (E.s3 >= 1 ? mao(G + 2, y + 24, N.pt, { c: 'semh' }) : '') + some(sinal(G + 43, y, '=') + mao(G + 67, y - 10, N.soma, { c: 'semh' }) + barra(G + 67, y, 12) + mao(G + 69, y + 24, N.pt, { c: 'semh' }) + texto(G + 69, y - 38, 'cor igual', { c: 'l', solto: true }), fase(E.s20, 0, 0.35)); }
  return o + pts + nomes + voo;
};
