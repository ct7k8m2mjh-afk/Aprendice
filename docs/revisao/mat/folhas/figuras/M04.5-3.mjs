/**
 * Dois carros vão um ao encontro do outro: 300 km, a 60 e a 90 km/h. A frente do carro é o lugar dele: a faixa dos 300 km, embaixo da
 * estrada, está na mesma escala e se pinta até onde cada carro chegou. O ponteiro grande do relógio dá uma volta por hora. Em 1 hora,
 * 60 + 90 = 150 km; na hora seguinte, os dois se encontram; 300 sobre 150 dá as mesmas 2 horas do relógio. Todo número de uma conta
 * sai, à vista, do desenho (dono, 30/12/2026).
 * O DESENHO é ilustração 2D: carros, rodas, cidades, árvores, morros e relógio são peças de ilustracoes/cenas/carros/. Cada carro vai na
 * sua pista (o azul na de cá, o laranja na de lá): quando se encontram, um passa pelo outro, não batem.
 */
import { texto, mao, some, seg, ret, viaja, caixinha, deixa } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M04.5-3';
export const desc = 'Estrada de 300 km entre duas cidades. Um carro azul sai da esquerda a 60 km/h e um laranja sai da direita a 90 km/h. Em 1 hora, juntos, andam 150 km. Como 300 sobre 150 dá 2, eles se encontram em 2 horas: o azul andou 120 km e o laranja, 180 km.';
export const alturas = [330, 300, 270];
export const pecas = ['azul', 'laranja', 'roda', 'casas', 'predios', 'arvore', 'morro', 'relogio'].map((x) => 'carros/' + x);
const V1 = 60, V2 = 90, D = 300;
/** onde está a frente de cada carro depois de t horas, em km a partir da esquerda */
export const lugar = (t) => [V1 * t, D - V2 * t];
export const numeros = () => { const junto = V1 + V2, h = D / junto; return { D, v1: V1, v2: V2, um: 1, junto, h, d1: V1 * h, d2: V2 * h }; };
export const dados = ['D', 'v1', 'v2'];
const N = numeros(), lim = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, p) => a + (b - a) * p, n1 = (x) => (Math.round(x * 10) / 10).toString();

/** o palco: 1,5 px por km. R = o pé da estrada, BAR = o alto da faixa dos 300 km, KMS = a base dos km de cada um, A = a conta */
export const KM = 1.5, X0 = 114, X = (km) => X0 + km * KM, ALTO = 12;
export const medidas = (H) => { const R = H >= 330 ? 184 : H >= 300 ? 171 : 153, s = H >= 330 ? 6 : H >= 300 ? 2 : 0; return { R, CA: R - 5, LA: R - 20, BAR: R + 9 + s / 2, KMS: R + 44 + s, A: H - 27 }; };
/** largura dos nomes maiores (Inter Tight 21): para o número de um nome sair do lugar exato dele */
const L21 = { 0: 0.6553, 1: 0.3994, 2: 0.5972, 3: 0.627, 5: 0.6138, 6: 0.6299, 8: 0.6313, 9: 0.6299, ' ': 0.1992 }, larg = (s) => [...String(s)].reduce((w, q) => w + L21[q] * 21, 0);
/* a conta: a soma e a fração */
const S1 = 58, S2 = 114, S3 = 179, FX = 356, HX = 424, TN = 2.9;

const VOLTA = { reto: true, conta: 0.3 };
export const roteiro = {
  comeco: { a300: 0, aV: 0, t1: 0, k1: 0, k2: 0, aK1: 0, aK2: 0, p1: 0, p2: 0, soma: 0, t2: 0, enc: 0, v300: 0, v150: 0, horas: 0, m1: 0, h1: 0, c1: 0, m2: 0, h2: 0, c2: 0 },
  momentos: [
    { fala: ['Entre as cidades:', ' {D} km.'], luz: { a300: 1 } },
    { fala: ['Uma hora:', { com: 'k1', t: ' {v1} e {v2} km.' }], luz: { aV: 1 }, move: { t1: { ate: 1, em: 1.8, ...VOLTA }, k1: { ate: 1, em: 0.4, depois: 't1' }, k2: { ate: 1, em: 0.4, depois: 'k1', conta: 0.6 } } },
    { fala: ['Juntos:', { com: 'soma', t: ' {junto} km por hora.' }], luz: { aK1: 1, aK2: 1 }, move: { p1: { ate: 1, em: 1, reto: true, conta: 0.2 }, p2: { ate: 1, em: 1.6, reto: true, conta: 0.5, depois: 'p1' }, soma: { ate: 1, em: 0.4, depois: 'p2', conta: true } } },
    { fala: ['Mais uma hora:', { com: 'enc', t: ' eles se encontram.' }], luz: { aV: 1 }, move: { t2: { ate: 1, em: 1.8, ...VOLTA }, enc: { ate: 1, em: 0.4, depois: 't2', conta: 0.8 } } },
    { fala: ['Encontro em', { com: 'horas', t: ' {h} horas.' }], luz: { a300: 1 }, move: { v300: { ate: 1, em: 1.1, reto: true, conta: 0.2 }, v150: { ate: 1, em: 0.9, reto: true, conta: 0.6, depois: 'v300' }, horas: { ate: 1, em: 0.45, depois: 'v150', conta: true } } },
    { fala: ['Carro azul:', { com: 'c1', t: ' {d1} km.' }], luz: { aK1: 1 }, move: { m1: { ate: 1, em: 0.5 }, h1: { ate: 1, em: 1.5, reto: true, conta: 0.4, depois: 'm1' }, c1: { ate: 1, em: 0.4, depois: 'h1', conta: true } } },
    { fala: ['Carro laranja:', { com: 'c2', t: ' {d2} km.' }], luz: { aK2: 1 }, move: { m2: { ate: 1, em: 0.5 }, h2: { ate: 1, em: 1.3, reto: true, conta: 0.4, depois: 'm2' }, c2: { ate: 1, em: 0.4, depois: 'h2', conta: true } } },
  ],
};
export const linha = monta(roteiro, numeros);

/** o carro com a frente em x e as rodas no chão y; `andou` em px faz a roda girar (raio 7,2). A sombra fica embaixo dele */
const CARRO = { azul: { w: 90, h: 37.67, px: 0.9778, py: 0.9469, d: 1, c: 86, rodas: [19.7, 68.8] }, laranja: { w: 71, h: 40.67, px: 0.0282, py: 0.9508, d: -1, c: 67, rodas: [13.4, 53.4] } };
const carro = (nome, x, y, andou) => { const k = CARRO[nome], x0 = k.d > 0 ? x - k.c : x; return `<ellipse class="f-som" style="fill:#3A3E46" cx="${n1(x0 + k.c / 2)}" cy="${n1(y - 0.5)}" rx="${n1(k.c / 2 - 1)}" ry="3.2"/>` + ilustra('carros/' + nome, { x, y, w: k.w, h: k.h, px: k.px, py: k.py }) + k.rodas.map((r) => ilustra('carros/roda', { x: x0 + r, y: y - 7, w: 15.5, h: 15.5, gira: k.d * andou / 7.2 * 180 / Math.PI })).join(''); };
/** o relógio: o ponteiro grande dá uma volta por hora, o pequeno anda de uma marca à outra */
const relogio = (x, y, t) => { const c = y - 22.6, p = (g, l, w) => `<line class="f-pt" style="stroke:#3A2C24;stroke-width:${w};stroke-linecap:round" x1="${x}" y1="${n1(c)}" x2="${n1(x + l * Math.sin(g))}" y2="${n1(c - l * Math.cos(g))}"/>`; return ilustra('carros/relogio', { x, y, w: 50, h: 52.67, px: 0.5, py: 0.962 }) + p(t * Math.PI / 6, 8.5, 3) + p(t * 2 * Math.PI, 14, 2.2); };
/** o nome na cor do carro; com o quadradinho azul aceso (`luz`), ele vai para a cor da tinta, que tem contraste */
const tom = (svg, c, luz) => (luz <= 0 ? svg.replace(' t-semh', ` t-${c} t-semh`) : svg.replace('<text ', `<text style="fill:color-mix(in srgb,var(--lv-${c}) ${Math.round(100 * (1 - luz))}%,var(--cad-tinta))" `));
const RX = 490, RY = (H) => (H < 300 ? 58 : 66);

export const desenho = (H, E = linha.fim) => {
  const { R, CA, LA, BAR, KMS, A } = medidas(H), t = E.t1 + E.t2, [a, b] = lugar(t).map(X), CH = R - 31;
  let f = '', o = '', n = '', v = '';
  const nome = (x, y, s, c, luz, w = {}) => tom(texto(x, y, s, { c: 'm semh', solto: true, ...w }), c, luz);
  // a paisagem: morros, árvores e as duas cidades
  const p = (q, x, w, h, px, py) => { o += ilustra('carros/' + q, { x, y: CH + 1.5, w, h, px, py }); };
  p('morro', 176, 180, 51, 0.0111, 0.9608); p('morro', 366, 180, 51, 0.0111, 0.9608); p('arvore', 172, 30, 37.33, 0.5, 0.9464); p('arvore', 360, 30, 37.33, 0.5, 0.9464); p('arvore', 534, 30, 37.33, 0.5, 0.9464);
  p('casas', 28, 116, 43.67, 0.0172, 0.9542); p('predios', 549, 92, 75.67, 0.0217, 0.9736);
  // a estrada, com uma pista para cada carro
  o += `<rect class="f-est" style="fill:#5B616B;stroke:#3A2C24;stroke-width:1.2" x="26" y="${n1(CH)}" width="612" height="31" rx="3"/>` + Array.from({ length: 17 }, (_, i) => `<rect class="f-est" style="fill:#F6EFD9" x="${38 + i * 36}" y="${n1(R - 16.5)}" width="18" height="2.2" rx="1"/>`).join('');
  o += carro('laranja', b, LA, t * V2 * KM) + carro('azul', a, CA, t * V1 * KM);
  // as velocidades, em cima da cidade de onde cada um saiu
  const w1 = larg(V1), w2 = larg(V2), v1x = 48, v2x = 549, y1 = CH - 47, y2 = CH - 79;
  f += some(caixinha(v1x + w1 / 2, y1, V1) + caixinha(v2x + w2 / 2, y2, V2), E.aV);
  n += nome(v1x, y1, V1, 'sen', E.aV, { a: 'start' }) + nome(v1x + w1 + 6, y1, 'km/h', 'sen', 0, { a: 'start' }) + nome(v2x, y2, V2, 'cos', E.aV, { a: 'start' }) + nome(v2x + w2 + 5, y2, 'km/h', 'cos', 0, { a: 'start' });
  // o relógio e as horas que já passaram
  o += relogio(RX, RY(H), t);
  const hx = RX - 51, hy = RY(H) - 16, aceso = E.horas * (1 - E.c2); f += some(caixinha(hx, hy, N.h), aceso);
  n += some(texto(hx, hy, N.um, { c: 'm semh', solto: true }), E.k1 * (1 - lim(E.t2 * 6))) + some(some(texto(hx, hy, N.h, { c: 'm semh', solto: true }), deixa(E.h1) * deixa(E.h2)), E.enc) + some(texto(hx + 9, hy, 'h', { c: 'm semh', a: 'start', solto: true }), E.k1 * Math.max(1 - lim(E.t2 * 6), E.enc));
  // a faixa dos 300 km: pintada até a frente de cada carro; um corte marca onde acabou a 1.ª hora
  o += ret(X(0), BAR, D * KM, ALTO, 'f-b0', 0) + (t > 0 ? ret(X(0), BAR, a - X(0), ALTO, 'f-b1', 0) + ret(b, BAR, X(D) - b, ALTO, 'f-b2', 0) : '');
  o += some(lugar(1).map((k) => `<rect class="f-est" style="fill:var(--cad-papel)" x="${X(k) - 1.2}" y="${BAR}" width="2.4" height="${ALTO}"/>`).join(''), lim(E.t2 * 5));
  o += seg(X(0), BAR - 4, X(0), BAR + ALTO + 4, 'f-ax') + seg(X(D), BAR - 4, X(D), BAR + ALTO + 4, 'f-ax');
  const w3 = larg(D), dx = X(D / 2) - 31; f += some(caixinha(dx + w3 / 2, KMS, D), E.a300);
  n += some(texto(dx, KMS, D, { c: 'm semh', a: 'start', solto: true }), deixa(E.v300)) + texto(dx + w3 + 5, KMS, 'km', { c: 'm semh', a: 'start', solto: true });
  // os km de cada um: os de 1 hora, que depois viram a conta das 2 horas
  const alvoH = {}, de = {};
  [[E.k1, V1, X(V1 / 2) - 31, 118, 'sen', E.p1, E.m1, E.h1, E.c1, N.d1, E.aK1, 1], [E.k2, V2, X(D - V2 / 2) - 31, 408, 'cos', E.p2, E.m2, E.h2, E.c2, N.d2, E.aK2, 2]].forEach(([k, s, x1, x2, c, p, m, h, r, d, luz, i]) => {
    const w = larg(s), x = mix(x1, x2, m), z = x + w + 18; de[i] = { x: x + w / 2, y: KMS, l: 'm' }; alvoH[i] = { x: z + 6.3, y: KMS, l: 'm' };
    if (k <= 0) return; f += some(caixinha(x + w / 2, KMS, s), Math.min(k, luz * (1 - r))) + (h >= 1 ? some(caixinha(z + 6.3, KMS, N.h), 1 - r) : '');
    n += some(some(nome(x, KMS, s, c, luz * (1 - r), { a: 'start' }), deixa(p)) + some(nome(x + w + 7, KMS, 'km', c, 0, { a: 'start' }), 1 - lim(m * 3)) + some(nome(x + w + 9.5, KMS, '·', c, 0), lim(h * 5 - 1)) + (h >= 1 ? nome(z + 6.3, KMS, N.h, c, 1 - r) : '') + some(nome(z + 17, KMS, `= ${d} km`, c, 0, { a: 'start' }), r), k);
  });
  // a conta
  const m = (x, y, s, w = {}) => mao(x, y, s, { c: 'semh', ...w });
  n += (E.p1 >= 1 ? m(S1, A, V1) + some(m((S1 + S2) / 2 + 1, A, '+'), lim(E.p2 * 6)) : '') + (E.p2 >= 1 ? m(S2, A, V2) : '') + some(m(S2 + 20, A, '=', { a: 'start' }) + some(m(S3, A, N.junto), deixa(E.v150)) + m(S3 + 33, A, 'km', { a: 'start' }), E.soma);
  n += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${FX - 26}" y1="${A - 7}" x2="${FX + 26}" y2="${A - 7}"/>`, lim(E.v300 * 5 - 1)) + (E.v300 >= 1 ? m(FX, A - 17, D) : '') + (E.v150 >= 1 ? m(FX, A + 13, N.junto) : '');
  n += some(m(FX + 36, A, '=', { a: 'start' }) + mao(HX - 2, A, N.h, { c: 'f semh' }) + mao(HX + 10, A, 'h', { c: 'f semh', a: 'start' }), E.horas);
  f += some(caixinha(S3 + TN, A, N.junto), E.a300 * E.soma * (1 - lim((E.v150 - 0.6) * 4)));
  // quem acabou de chegar à conta fica no quadradinho azul até o próximo sair
  const chegou = (p, x, y, s, q) => (p >= 1 ? some(caixinha(x + TN, y, s), 1 - lim(q * 6)) : ''); f += chegou(E.p1, S1, A, V1, E.p2) + chegou(E.p2, S2, A, V2, E.soma) + chegou(E.v300, FX, A - 17, D, E.v150) + chegou(E.v150, FX, A + 13, N.junto, E.horas);
  // quem está a caminho
  const na = (x, y) => ({ x, y, l: 'mao', dx: TN });
  v += viaja(E.p1, de[1], na(S1, A), V1) + viaja(E.p2, de[2], na(S2, A), V2, H < 300 ? { sai: [-20, 36], chega: [50, -42] } : { sai: [0, 46], chega: [100, -54] }) + viaja(E.v300, { x: dx + w3 / 2, y: KMS, l: 'm' }, na(FX, A - 17), D, { sai: [0, 44], chega: [10, -30] }) + viaja(E.v150, na(S3, A), na(FX, A + 13), N.junto, H < 330 ? { sai: [0, -48], chega: [-90, -34] } : { sai: [0, -70], chega: [-100, -48] });
  v += viaja(E.h1, { x: hx, y: hy, l: 'm' }, alvoH[1], N.h, { sai: [-40, 90], chega: [90, -60] }) + viaja(E.h2, { x: hx, y: hy, l: 'm' }, alvoH[2], N.h, { sai: [0, 60], chega: [0, -40] });
  return o + f + n + v;
};

/** a frase à mão, ao lado do que muda, com a seta (nota.mjs) */
export const frase = 'lado';
export const nota = (H, { k, pedacos, E }, _estilo = frase, { z = 1 } = {}) => {
  const { R, CA, LA, A, KMS } = medidas(H), [a, b] = lugar(E.t1 + E.t2).map(X), min = Math.min(34, 26.2 / z), t1 = Math.max(27, min), t2 = Math.max(H < 300 ? 29 : 32, min), salta = Math.max(H < 300 ? 28 : 32, t2 - 1), alto = H < 300 ? 24 : 28, cor = ['', '', '', '', '', 'sen', 'cos'][k];
  // a seta passa por cima dos morros: um fio da cor da folha por baixo dela, para se ver no claro e no escuro
  const aura = (svg) => svg.replace(/<path class="f-traco" d="([^"]*)"\/>/g, (r, d) => `<path class="f-traco" style="stroke:var(--cad-papel);stroke-width:6.5" d="${d}"/>`) + (svg.match(/<path class="f-traco"[^>]*>/g) || []).join('');
  const la = (x, y, seta) => aura(aoLado(pedacos, { x, y, cor, seta, t1, t2, salta }));
  if (k === 2) return la(H < 330 ? 340 : 312, A - (H < 330 ? 4 : 10));
  if (k === 4) return la(498, A - 20, [[492, A - 26], [478, A - 30], [456, A - 17]]);
  const base = alto + salta;
  if (k === 0) return la(236, alto, [[300, base + 8], [306, base + 26], [328, R - 36]]);
  if (k === 6) return la(258, alto, [[346, base + 8], [354, base + 16], [b + 36, LA - 42]]);
  if (k === 3) return la(200, alto, [[306, base + 8], [312, base + 20], [X(V1 * N.h) - 2, LA - 46]]);
  const x = k === 5 ? 166 : 200; return la(x, alto, [[x + 24, base + 8], [x + 16, base + 18], [Math.min(a - 40, x + 60), CA - 40]]);
};
