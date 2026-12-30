/**
 * A caixa que perde uma bola: por que a segunda fração tem 4 embaixo. A mão tira duas bolas, uma de cada vez, sem devolver. As contagens
 * ficam escritas embaixo da caixa (azuis, laranja e total), mudam à vista quando a bola sai, e são elas que viajam para as frações
 * (dono, 30/12/2026): é daí que vem o 2 sobre 4. Depois todas voltam, saem duas laranja, e as duas chances se somam.
 * O DESENHO é ilustração 2D (peças em ilustracoes/cenas/caixa/); a frase fica à mão ao lado das contagens, que são o que muda.
 */
import { texto, mao, some, viaja, caixinha, deixa } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, fimDe } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'G20-2';
export const desc = 'Uma caixa com 3 bolas azuis e 2 laranja; uma mão tira duas, sem devolver. Azul e azul: 3 sobre 5 vezes 2 sobre 4, que dá 6 sobre 20. Laranja e laranja: 2 sobre 5 vezes 1 sobre 4, que dá 2 sobre 20. A mesma cor é um caso ou o outro: 6 mais 2, sobre 20, que dá 8 sobre 20, ou 2 sobre 5.';
export const alturas = [360];
export const pecas = ['caixa', 'frente', 'azul', 'laranja', 'azul-fio', 'laranja-fio', 'bandeja', 'mao-aberta', 'mao-pega'].map((x) => 'caixa/' + x);
const AZ = 3, LA = 2;
export const numeros = () => { const t = AZ + LA; return { az: AZ, la: LA, t, az2: AZ - 1, la2: LA - 1, t2: t - 1, az3: AZ - 2, la3: LA - 2, t3: t - 2, pa: AZ * (AZ - 1), pl: LA * (LA - 1), pt: t * (t - 1), soma: AZ * (AZ - 1) + LA * (LA - 1), s1: (AZ * (AZ - 1) + LA * (LA - 1)) / 4, s2: (t * (t - 1)) / 4 }; };
export const dados = ['az', 'la', 't']; // o que a frase dá de saída
/** a mão tira uma bola: desce, pega, leva e solta */
const SAI = (depois) => ({ ate: 1, em: 1.9, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
const V = (em, depois) => ({ ate: 1, em, reto: true, conta: 0.1, ...(depois ? { depois } : {}) });
export const roteiro = {
  comeco: { lugar: 0, duo: 0, m1: 0, m2: 0, m3: 0, m4: 0, fora: 0, cAz: 0, cT: 0, cLa: 0, a1: 0, a2: 0, sai: 0, a3: 0, a4: 0, saiB: 0, pa: 0, volta: 0, l1: 0, l2: 0, sai2: 0, l3: 0, l4: 0, sai3: 0, pl: 0, volta2: 0, s1: 0, s2: 0, s3: 0, s20: 0, res: 0, fim: 0 },
  momentos: [
    { fala: ['Qual a chance', ' da mesma cor?'], luz: { lugar: 1 }, move: { fora: { ate: 1, em: 0.4 } } },
    { fala: ['Um caso:', { com: 'a1', t: ' azul, {az} em {t}.' }], luz: { cAz: 1, cT: 1 }, move: { a1: V(1.4), a2: V(1.3, 'a1') } },
    { fala: ['Ela não volta:', { com: 'a3', t: ' {az2} em {t2}.' }], luz: { m1: 1, cAz: 1, cT: 1 }, move: { sai: SAI(), a3: V(1.7, 'sai'), a4: V(1.4, 'a3') } },
    { fala: ['Uma e outra:', { com: 'pa', t: ' multiplique.' }], luz: { m2: 1 }, move: { saiB: SAI(), pa: { ate: 1, em: 1, reto: true, conta: true, depois: 'saiB' } } },
    { fala: ['Outro caso:', { com: 'l1', t: ' laranja, {la} em {t}.' }], luz: { duo: 1, cLa: 1, cT: 1 }, move: { volta: { ate: 1, em: 0.8, reto: true }, l1: V(1.4, 'volta'), l2: V(1.3, 'l1') } },
    { fala: ['Ela não volta:', { com: 'l3', t: ' {la2} em {t2}.' }], luz: { m3: 1, cLa: 1, cT: 1 }, move: { sai2: SAI(), l3: V(1.7, 'sai2'), l4: V(1.4, 'l3') } },
    { fala: ['Uma e outra:', { com: 'pl', t: ' multiplique.' }], luz: { m4: 1 }, move: { sai3: SAI(), pl: { ate: 1, em: 0.8, reto: true, conta: true, depois: 'sai3' } } },
    { fala: ['Um ou outro:', { com: 's1', t: ' some as chances.' }], luz: { res: 1 }, move: { volta2: { ate: 1, em: 0.8, reto: true }, s1: V(1.6, 'volta2'), s2: V(1.4, 's1'), s3: V(1, 's2'), s20: { ate: 1, em: 0.7, reto: true, conta: true, depois: 's3' }, fim: { ate: 1, em: 0.4, reto: true, depois: 's20' } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), mix = (a, b, p) => a + (b - a) * p, suave = (p) => p * p * (3 - 2 * p), TN = 2.9;
/** o palco: a borda da parede da frente da caixa (bx, by), a bandeja, a base das contagens e a barra de cada linha da conta. A largura a mais da folha separa os dois lados */
export const medidas = (H, extra = 0) => { const e = -extra / 2, d = extra / 2; return { bx: 182 + e, by: 168, R: 16.5, bolaY: 158, band: { x: 418 + e, y: 72, bola: 86 }, c: 264, cx: { az: 104 + e, la: 180 + e, t: 256 + e }, y1: 152, y2: 226, y3: 303, F: [416 + d, 470 + d, 536 + d], ico: [366 + d, 385 + d], G: 440 + d }; };

export const desenho = (H, E = linha.fim, extra = 0) => {
  const M = medidas(H, extra), { bx, by, R, bolaY, band, c, cx, y1, y2, y3, F: [F1, F2, F3], G } = M, N = numeros();
  let o = '', nomes = '', voo = '', bolasDe = '', maos = '';
  const p = (nome, k) => ilustra('caixa/' + nome, k), bola = (x, y, i, k = 1, fio = '') => p((i < AZ ? 'azul' : 'laranja') + fio, { x, y, w: 37 * k, h: 37 * k });
  // as bolas em fila no fundo da caixa. A mão desce aberta, fecha na bola, sobe, passa por cima da aba e solta na bandeja
  const lugar = [0, 1, 2, 3, 4].map((i) => [bx + (i - 2) * 33.5, bolaY]), fora = [0, 1].map((k) => [band.x - 17 + 34 * k, band.bola]);
  const saida = { 2: [E.sai, E.volta, 0], 1: [E.saiB, E.volta, 1], 4: [E.sai2, E.volta2, 0], 3: [E.sai3, E.volta2, 1] };
  const PEGA = 0.24, SOLTA = 0.84;
  const caminho = (a, b, q) => { const c1 = [a[0] + 4, 66], c2 = [b[0] - 60, 58], em = (t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * t * (1 - t) ** 2 * c1[i] + 3 * t * t * (1 - t) * c2[i] + t ** 3 * b[i]), P = Array.from({ length: 31 }, (_, i) => em(i / 30)), L = [0]; for (let i = 1; i < 31; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const m = (q < 0.15 ? q * q / 0.3 : q > 0.85 ? 0.85 - (1 - q) ** 2 / 0.3 : q - 0.075) / 0.85, falta = m * L[30]; let i = 1; while (i < 30 && L[i] < falta) i++; const r = (falta - L[i - 1]) / (L[i] - L[i - 1]); return [mix(P[i - 1][0], P[i][0], r), mix(P[i - 1][1], P[i][1], r)]; };
  let dentro = '', atras = '', porCima = '';
  // enquanto a bola não passa da borda da caixa, ela e a mão ficam atrás da parede da frente
  const naCaixa = (x, y) => y + R + 2 > by && x < bx + 100;
  // a mão já espera em cima da caixa quando a frase começa
  const [espera, vem] = E.m1 && !E.sai ? [2, E.m1] : E.m2 && !E.saiB ? [1, E.m2] : E.m3 && !E.sai2 ? [4, E.m3] : E.m4 && !E.sai3 ? [3, E.m4] : [-1, 0], aberta = (x, y, op) => p('mao-aberta', { x, y: y + 1, w: 60, h: 95.67, px: 0.5467, py: 0.8718, op });
  if (espera >= 0) atras += aberta(lugar[espera][0], lugar[espera][1] - 62, vem);
  lugar.forEach((de, i) => {
    const s = saida[i]; if (!s) { dentro += bola(...de, i); return; }
    const [sai, volta, k] = s, para = fora[k], q = fase(sai, PEGA, SOLTA), v = volta >= 1 ? 0 : volta, [x, y] = volta > 0 ? caminho(de, para, 1 - v || 0) : caminho(de, para, q);
    const noAr = (sai > 0 && volta < 1), na = !noAr || naCaixa(x, y), b = volta >= 1 ? bola(...de, i) : bola(x, y, i) + (volta > 0 ? '' : some(bola(x, y, i, 1, '-fio'), fase(q, 0.12, 0.25) * (1 - fase(q, 0.85, 0.97))));
    if (na) dentro += b; else porCima += b;
    if (sai > 0 && sai < 1) { // a mão: chega de cima, aberta; segura; solta e sobe
      // depois de soltar, a mão abre, volta para o lado da caixa e só então some
      const desce = suave(fase(sai, 0, PEGA)), larga = fase(sai, SOLTA, 1), my = sai < PEGA ? mix(y - 62, y, desce) : y - 3 * larga, mx = x - 46 * suave(larga), abre = fase(sai, SOLTA, SOLTA + 0.04), op = 1 - fase(sai, 0.93, 1), k = { x: mx, y: my + 2.5, w: 53.67, h: 86.33, px: 0.5755, py: 0.8127 };
      const m = sai < PEGA ? aberta(x, my, 1) : aberta(mx, my, op * Math.min(1, 2 * abre)) + p('mao-pega', { ...k, op: Math.min(1, 2 - 2 * abre) });
      if (na && sai < SOLTA) atras += m; else maos += m;
    }
  });
  o += p('caixa', { x: bx, y: by, w: 289, h: 134.33, px: 0.5048, py: 0.6068 }) + dentro + atras + p('frente', { x: bx, y: by, w: 289, h: 134.33, px: 0.5048, py: 0.6068 }) + p('bandeja', { x: band.x, y: band.y, w: 126, h: 46.33, py: 0.13 });
  bolasDe += porCima;
  nomes += some(texto(band.x + 70, band.bola + 6, 'as duas que saem', { c: 'l', a: 'start', solto: true }), Math.max(E.fora, E.lugar));
  // as contagens, que mudam quando a bola sai (o número velho some antes de o novo entrar)
  const troca = (x, partes) => partes.map(([s, op]) => some(texto(x, c, s, { c: 'm semh', solto: true }), op)).join(''), antes = (q) => 1 - fase(q, 0.4, 0.52), depois = (q) => fase(q, 0.55, 0.68);
  const A = antes, D = depois, An = (q) => 1 - fase(q, 0.35, 0.6), Dn = (q) => fase(q, 0.65, 0.95), cheia = A(E.sai) + Dn(E.volta), umaAz = D(E.sai) * A(E.saiB), duasAz = D(E.saiB) * An(E.volta), semLa = A(E.sai2) + Dn(E.volta2), umaLa = D(E.sai2) * A(E.sai3), duasLa = D(E.sai3) * An(E.volta2);
  nomes += texto(cx.az, c - 28, 'azuis', { c: 'sen', solto: true }) + texto(cx.la, c - 28, 'laranja', { c: 'cos', solto: true }) + texto(cx.t, c - 28, 'total', { solto: true });
  const pronta = E.pa ? fase(E.volta, 0.9, 1) : 1; // depois das azuis, as contagens só acendem com a caixa cheia de novo
  o += some(caixinha(cx.az, c), E.cAz) + some(caixinha(cx.la, c), E.cLa * pronta) + some(caixinha(cx.t, c), E.cT * pronta);
  nomes += troca(cx.az, [[N.az, cheia * deixa(E.a1)], [N.az2, umaAz * deixa(E.a3)], [N.az3, duasAz]]) + troca(cx.la, [[N.la, semLa * deixa(E.l1)], [N.la2, umaLa * deixa(E.l3)], [N.la3, duasLa]]) + troca(cx.t, [[N.t, cheia * semLa * deixa(E.a2) * deixa(E.l2)], [N.t2, (umaAz + umaLa) * deixa(E.a4) * deixa(E.l4)], [N.t3, duasAz + duasLa]]);
  // os dois caminhos: 3 sobre 5 vezes 2 sobre 4; 2 sobre 5 vezes 1 sobre 4
  const barra = (x, y, w = 15) => `<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${x - w}" y1="${y}" x2="${x + w + 4}" y2="${y}"/>`, cima = (x, y) => ({ x, y: y - 10, l: 'mao', dx: TN }), baixo = (x, y) => ({ x, y: y + 24, l: 'mao', dx: TN }), sinal = (x, y, s) => mao(x, y + 7, s, { c: 'semh' });
  /** número colorido que fica na cor da tinta enquanto está no quadradinho azul (q = quanto da cor) */
  const cor2 = (x, y, t, k, q) => (q >= 1 ? mao(x, y, t, { c: k + ' semh' }) : mao(x, y, t, { c: 'semh' }).replace('<text ', `<text style="fill:color-mix(in srgb,var(--lv-${k}) ${Math.round(100 * q)}%,var(--cad-tinta))" `));
  const chega = (q, d, s) => (q >= 1 ? mao(d.x, d.y, s, { c: 'semh' }) : ''), conta = (col) => ({ x: cx[col], y: c, l: 'm' });
  const linhaDaConta = (y, i0, P, X, res, cs, col) => {
    const L = [cima(F1, y), baixo(F1, y), cima(F2, y), baixo(F2, y)], aberto = P.map((q) => Math.min(1, q * 12)), some1 = 1 - Math.min(1, res * 3);
    bolasDe += some(bola(M.ico[0], y, i0, 0.5, '-fio') + bola(M.ico[1], y, i0, 0.5, '-fio'), i0 ? Math.max(aberto[0], E.duo) : aberto[0]);
    o += some(barra(F1, y), aberto[0]) + some(barra(F2, y), aberto[2]) + L.map((d, i) => some(caixinha(d.x + TN, d.y), aberto[i < 2 ? 0 : 2] * (i < 2 ? 1 - aberto[2] : 1) * some1)).join('');
    const de = [conta(col), conta('t'), conta(col), conta('t')];
    // o número sai por baixo das contagens, atravessa o espaço vazio e entra na fração por baixo
    L.forEach((d, i) => { voo += viaja(P[i], de[i], d, X[i], { sai: [46, y > 200 && i === 0 ? 48 : 58], chega: [-6, (y > 200 && i === 2 ? 322 : 312) - d.y] }); nomes += chega(P[i], d, X[i]); });
    nomes += some(sinal((F1 + F2) / 2 + 2, y, '·'), aberto[2]) + some(sinal(F2 + 33, y, '='), fase(res, 0, 0.2)) + some(cor2(F3, y - 10, X[4], cs, 1 - E.res * (1 - E.fim)), fase(res, 0.05, 0.3) * (cs === 'sen' ? deixa(E.s1) : deixa(E.s2))) + some(barra(F3, y, 18) + (cs === 'cos' ? some(cor2(F3, y + 24, N.pt, cs, 1 - E.res * (1 - E.fim)), deixa(E.s3)) : mao(F3, y + 24, N.pt, { c: cs + ' semh' })), fase(res, 0.1, 0.35));
  };
  linhaDaConta(y1, 0, [E.a1, E.a2, E.a3, E.a4], [N.az, N.t, N.az2, N.t2, N.pa], E.pa, 'sen', 'az');
  linhaDaConta(y2, 3, [E.l1, E.l2, E.l3, E.l4], [N.la, N.t, N.la2, N.t2, N.pl], E.pl, 'cos', 'la');
  // um caso ou o outro: o 6 e o 2 vão para a soma, embaixo
  { const y = y3, d6 = cima(G - 20, y), d2 = cima(G + 20, y), ab = Math.min(1, E.s1 * 10);
    voo += viaja(E.s1, cima(F3, y1), d6, N.pa, { sai: [110, 40], chega: [215, 6] }) + viaja(E.s2, cima(F3, y2), d2, N.pl, { sai: [92, 20], chega: [110, 4] }) + viaja(E.s3, baixo(F3, y2), baixo(G + 2, y), N.pt, { sai: [40, 40], chega: [70, 0] });
    o += some(caixinha(F3 + TN, y2 + 24, N.pt) + caixinha(F3 + TN, y1 - 10) + caixinha(F3 + TN, y2 - 10), E.res * (1 - E.fim)) + some(caixinha(d6.x + TN, d6.y) + caixinha(d2.x + TN, d2.y), ab * (1 - E.fim)) + some(caixinha(G + 2 + TN, y + 24, N.pt), Math.min(1, E.s3 * 10) * (1 - E.fim)) + some(caixinha(G + 126 + TN, y - 10) + caixinha(G + 126 + TN, y + 24), E.fim) + some(barra(G, y, 26), ab);
    nomes += (E.s1 >= 1 ? cor2(d6.x, d6.y, N.pa, 'sen', E.fim) : '') + (E.s2 >= 1 ? cor2(d2.x, d2.y, N.pl, 'cos', E.fim) : '') + some(mao(G + 2, y - 10, '+', { c: 'semh' }), Math.min(1, E.s2 * 10)) + (E.s3 >= 1 ? mao(G + 2, y + 24, N.pt, { c: 'semh' }) : '') + some(sinal(G + 40.5, y, '=') + mao(G + 68, y - 10, N.soma, { c: 'semh' }) + barra(G + 66, y, 14) + mao(G + 68, y + 24, N.pt, { c: 'semh' }) , fase(E.s20, 0, 0.35)) + some(sinal(G + 95, y, '=') + mao(G + 126, y - 10, N.s1, { c: 'semh' }) + barra(G + 124, y, 12) + mao(G + 126, y + 24, N.s2, { c: 'semh' }), E.fim); }
  return o + bolasDe + maos + nomes + voo;
};

/** a frase, embaixo da caixa: a seta vai até o que muda (as contagens, a bandeja ou a conta). `z` = quanto a folha encolhe a figura na tela */
export const nota = (H, { k: m, pedacos }, { z = 1, extra = 0 } = {}) => {
  const { c, cx, F: [F1, F2, F3], y1, y2, y3 } = medidas(H, extra), min = Math.min(34, 26.2 / z), t1 = Math.max(28, min), t2 = Math.max(33, min), x = 48 - extra / 2, y = 318;
  const e = fimDe(x, pedacos[0].t, t1) + 8, cor = ['', 'sen', 'sen', 'sen', 'cos', 'cos', 'cos', ''][m], conta = m === 3 || m === 6 || m === 7;
  const seta = !m ? null : !conta ? [[e, y - 8], [cx.t - 4, y - 8], [cx.t, c + 14]] : m === 7 ? [[e, y - 8], [(e + F1) / 2, y - 26], [F1 - 34, y3 - 4]] : [[e, y - 8], [F2 + 20, y + 4], [F3, (m === 3 ? y1 : y2) + 38]];
  return aoLado(pedacos, { x, y, cor, seta, t1, t2, salta: 33, depois: conta });
};
