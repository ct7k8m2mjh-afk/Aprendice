/**
 * O CAMALEÃO EXPLICA OS CARROS (Rodada 7; dono, 31/12/2026: "voce pode melhorar.", "tudo"; roteiro em cenas/RODADA-7-CAMALEAO.md).
 * Os carros andam 1 hora e param. Com a estrada parada, ele pergunta, monta e resolve a conta. Só quando ela diz "2 horas" os carros andam a
 * segunda hora e se encontram: o encontro é a prova da conta. Ele fica na mureta, fala olhando para o aluno, e mede com o focinho: a régua dos
 * 300 km é um trecho da mureta, na escala da estrada. Os números 60, 90 e 300 vão do desenho para a conta na língua dele; dentro da conta, os
 * termos andam sozinhos. A cor diz de quem ele fala: azul, laranja, os dois juntos (metade de cada) ou verde.
 * A frente do carro é o lugar dele: a régua se pinta até onde cada carro chegou, e o ponteiro grande do relógio dá uma volta por hora. O carro
 * arranca devagar, acelera, mantém a velocidade e freia; a roda gira na medida do que ele anda. Cada carro vai na sua pista.
 */
import { some, esquinas, viaja } from './ferramentas.mjs';
import { conta, caixa } from './escala.mjs';
import { ilustra } from './ilustra.mjs';
import { largura } from './nota.mjs';
import { bicho, boca, pecas as doBicho } from './bicho.mjs';
import { atua, corpo, voz, falando, busca, diz, balao, falaDe, bote, dura, largou, lingua, momentos } from './conversa.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M04.5-3';
export const desc = 'Estrada de 300 km entre duas cidades. Um carro azul sai da esquerda a 60 km/h e um laranja sai da direita a 90 km/h. Um camaleão explica. Em 1 hora, o azul anda 60 km e o laranja, 90 km. Em t horas, 60t mais 90t é igual a 300; 150t é igual a 300; t é 300 sobre 150, que dá 2 horas. Em 2 horas eles se encontram: o azul andou 120 km e o laranja, 180 km.';
export const alturas = [360, 330, 300];
export const pecas = ['azul-3', 'laranja-3', 'roda', 'casas-2', 'predios-2', 'arvore-2', 'relogio-2'].map((x) => 'carros/' + x).concat(doBicho.filter((x) => !/festa|aberta-(azul|laranja)/.test(x)));
/** cena explicada pelo camaleão novo: a fala pode ter 10 palavras, em duas linhas, e a cena, até 60 s (dono, 31/12/2026: "tudo") */
export const camaleao = true;
/** onde o cenário termina, a partir da direita da folha: ali alinha o "Assistir de novo" */
export const borda = 54;
/** a língua, só ela, dispara */
export const rapido = 36;
const V1 = 60, V2 = 90, D = 300;
/** onde está a frente de cada carro depois de t horas, em km a partir da esquerda */
export const lugar = (t) => [V1 * t, D - V2 * t];
export const numeros = () => { const junto = V1 + V2, h = D / junto; return { D, v1: V1, v2: V2, um: 1, junto, h, d1: V1 * h, d2: V2 * h }; };
/** `junto`: ele soma na fala (60 mais 90 são 150) enquanto os dois trechos de 1 hora estão acesos na régua */
export const dados = ['D', 'v1', 'v2', 'um', 'junto'];
const N = numeros(), lim = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, p) => a + (b - a) * p, n1 = (x) => (Math.round(x * 10) / 10).toString(), suave = (p) => p * p * (3 - 2 * p);
/** cores de dia e de noite */
const TERRA = 'light-dark(#F0E4C8,#3B342B)', MURETA = 'light-dark(#D9C7A0,#6B5D49)', VAZIA = 'light-dark(#FBF6E8,#26231E)', MORRO = 'light-dark(#BCD79B,#2F5A45)', TRACO = '#3A2C24', NO_TRECHO = 'light-dark(#FFFFFF,#121417)';

/**
 * O palco. `extra` = quanto a folha é mais larga que os 668 px (a régua e a conta se alargam e a letra cresce, para a janela baixa). E, W1 = as
 * pontas da estrada; X(km) = a régua; R = o pé da estrada; BAR = o alto da mureta; L1 e L2 = as linhas da conta; FY = o traço da fração
 */
export const palco = (H, extra = 0) => {
  const k = Math.min(1.1, extra / 151), E0 = 30 - extra / 2, W1 = 615 + extra / 2, X0 = E0 + 119, KM = (W1 - 70 - X0) / D, [ceu, rua] = H >= 360 ? [86, 28] : H >= 330 ? [76, 28] : [72, 26], R = ceu + rua, BAR = R + 80, C = 33 + 7 * k, [L1, L2] = H >= 360 ? [270, 306] : H >= 330 ? [260, 295] : [244 + 3 * k, 276 + 6 * k];
  return { k, E0, W1, KM, X: (km) => X0 + km * KM, ceu, R, BAR, PE: BAR + 24, L1, L2, FY: L2 - C * 0.24, T: 16 + 2.5 * k, C, TM: 41 + 11 * k };
};
/** largura dos números da letra de imprensa (Inter Tight 700), por px de letra */
const LI = { 0: 0.6553, 1: 0.3994, 2: 0.5972, 3: 0.627, 5: 0.6138, 6: 0.6299, 8: 0.6313, 9: 0.6299 }, larg = (s, T) => [...String(s)].reduce((w, q) => w + (LI[q] ?? 0.6) * T, 0);
/** os lugares da conta: x60 e x90 = o meio dos números; os iguais das duas linhas ficam um embaixo do outro. A conta começa antes da régua: entre 150t = 300 e t = ? o vão é de uma letra e meia, senão as duas se leem como uma só */
const lugares = (P) => {
  const { C, X, L1, L2, FY, TM } = P, w = (s) => largura(String(s), C), SN = C * 0.42, wt = w('t') + 1, a = X(0) - 36 + 9 * P.k, x60 = a + w(V1) / 2, t60 = a + w(V1) + 1, mais = t60 + wt + SN, x90 = mais + SN + w(V2) / 2, t90 = x90 + w(V2) / 2 + 1, ig = t90 + wt + SN, x300 = ig + SN + w(D) / 2, x150 = ig - SN - wt - w(N.junto) / 2, t150 = x150 + w(N.junto) / 2 + 1;
  const TX = X(0) + 200 + 60 * P.k, IT = TX + wt + SN, FX = IT + SN + C * 0.84, IG = FX + C * 0.72 + SN, HX = IG + SN + 2;
  return { w, SN, x60, t60, mais, x90, t90, ig, x300, x150, t150, TX, IT, FX, IG, HX, base: FY + C * 0.24, cima: FY - C * 0.17, baixo: FY + C * 0.7, HB: FY + TM * 0.22 };
};
/** distâncias da língua: da boca até o número e da boca até a conta (elas dão a duração de cada bote) */
const VOO = { p60: [44, 98], p90: [262, 98], p300: [118, 125] };

const F = { 1: ['Em quanto tempo', 'eles se encontram?'], 2: ['Em {um} hora, o azul', 'andou {v1} km.'], 3: ['Da saída ao encontro,', 'chamo o tempo de t.'], 4: ['Em t horas, o azul', 'anda {v1} vezes t.'], 5: ['E o laranja anda', '{v2} vezes t.'], 6: ['Até o encontro, os dois', 'andam os {D} km.'], 7: ['[sen:{v1}] mais [cos:{v2}] são', '{junto} km a cada hora.'], 8: ['Quantos {junto}', 'cabem em {D}?'], 9: ['{D} dividido por {junto}', 'dá {h}.'], 10: ['{d1} mais {d2} são {D}.', 'Fechou!'] };
const li = (n) => F[n].join(' ').replace(/\{(\w+)\}/g, (_, q) => N[q]);
const pega = (nome, op = {}) => ({ ate: 1, em: dura(...VOO[nome]), reto: true, conta: 0.05, ...op }), HORA = 1.8;
export const roteiro = {
  comeco: { voz: 0, t1: 0, k1: 0, tq: 0, p60: 0, c60: 0, anda: 0, p90: 0, c90: 0, p300: 0, soma: 0, f300: 0, f150: 0, res: 0, risco: 0, calma: 0, t2: 0, fim: 0, a60: 0, a90: 0, a300: 0, aJ: 0, aD: 0, aP: 0 },
  momentos: [
    { fala: diz(...F[1]), luz: { aP: 1 }, move: { voz: voz(0, li(1), { fecha: false }) } },
    { fala: diz(...F[2]), move: { t1: { ate: 1, em: HORA, reto: true, conta: 0.1 }, k1: { ate: 1, em: 0.3, depois: 't1', apos: -0.3 }, voz: [{ ate: 2, em: 0.15 }, { ...voz(1, li(2), { fecha: false })[0], depois: 'k1' }] } },
    { fala: diz(...F[3]), move: { voz: voz(2, li(3), { antes: true, apos: 0.4 }), tq: { ate: 1, em: 0.35, depois: 'voz', apos: -0.35, conta: 0.55 } } },
    { fala: diz(...F[4]), luz: { a60: 1 }, move: { voz: voz(3, li(4)), p60: pega('p60', { depois: 'voz', apos: -0.35 }), c60: { ate: 1, em: 1.15, reto: true, depois: 'p60', apos: -0.15, conta: 0.1 } } },
    { fala: diz(...F[5]), luz: { a90: 1 }, move: { anda: { ate: 1, em: 1, reto: true, conta: 0.05 }, voz: voz(4, li(5), { depois: 'anda' }), p90: pega('p90', { depois: 'voz' }), c90: { ate: 1, em: 0.78, reto: true, depois: 'p90', apos: -0.15, conta: 0.1 } } },
    { fala: diz(...F[6]), luz: { a300: 1 }, move: { voz: voz(5, li(6)), p300: pega('p300', { depois: 'voz', apos: -0.35, conta: 0.95 }) } },
    { fala: diz(...F[7]), luz: { aJ: 1 }, move: { voz: voz(6, li(7)), soma: { ate: 1, em: 0.9, depois: 'voz', apos: -0.35, conta: 0.7 } } },
    { fala: diz(...F[8]), luz: { aD: 1 }, move: { voz: voz(7, li(8), { fecha: false, fica: 0.3 }), calma: { ate: 1, em: 0.1, depois: 'voz' } } },
    { fala: diz(...F[9], 'res'), luz: { aD: 1 }, move: { f300: { ate: 1, em: 0.8, reto: true, conta: 0.05 }, f150: { ate: 1, em: 0.85, apos: 0.62, reto: true, conta: 0.05 }, voz: [{ ate: 16, em: 0.15 }, { ate: 17, em: falando(F[9][0].replace(/\{(\w+)\}/g, (_, q) => N[q])), reto: true, depois: 'f150', conta: 0.5 }], res: { ate: 1, em: 0.4, depois: 'voz', conta: true } } },
    { fala: diz(...F[10]), move: { t2: { ate: 1, em: HORA, reto: true, conta: 0.1 }, fim: { ate: 1, em: 0.35, depois: 't2', apos: -0.3 }, voz: [{ ate: 18, em: 0.15 }, { ...voz(9, li(10), { fecha: false })[0], depois: 'fim' }] } },
  ],
};
/** as cores por que ele passa, na ordem */
export const CORES = ['verde', 'azul', 'verde', 'azul', 'laranja', 'meio', 'laranja', 'verde'];
/** ele fala olhando para o aluno; só olha o desenho quando algo anda, na hora de buscar o número e enquanto a conta se escreve, e volta */
const ESTRADA = { ox: -0.4, oy: -1, lx: 0.9, ly: -0.8, osso: 1, cabeca: -6, vira: 0 };
const GESTOS = [
  (t) => [['aluno', 0], [ESTRADA, t('voz').b + 0.35]],
  // um olho segue o azul, o outro o laranja
  (t) => [[ESTRADA, 0], [{ cor: 1 }, t('t1').b - 0.1], [{ ox: 0.3, lx: 0.4 }, t('t1').a + 0.5], [{ ox: 0.7, lx: -0.1, cabeca: -3 }, t('t1').a + 1.2], ['aluno', t('k1').a - 0.15]],
  (t) => [[{ cor: 2 }, 0], ['aluno', 0], ['explica', t('tq').a - 0.2], ['aluno', t('tq').b + 0.3]],
  (t) => [[{ cor: 3 }, 0], ['aluno', 0], ...busca(t('p60')), ['explica', t('p60').b - 0.4], ['aluno', t('c60').b + 0.05]],
  (t) => [[{ ox: 0.9, oy: -0.1, lx: 0.8, ly: 0, osso: 1, cabeca: 2, vira: 0 }, 0], [{ cor: 4 }, t('anda').b], ['aluno', t('anda').b - 0.15], ...busca(t('p90')), ['explica', t('p90').b - 0.4], ['aluno', t('c90').b + 0.05]],
  (t) => [[{ cor: 5 }, 0], ['aluno', 0.05], ...busca(t('p300')), ['explica', t('p300').b - 0.4], ['aluno', t('p300').b + 0.7]],
  (t) => [[{ cor: 6 }, 0], [{ cor: 7 }, 0.3], ['aluno', 0], ['explica', t('soma').a - 0.15], ['aluno', t('soma').b + 0.5]],
  (t) => [['aluno', 0], ['pensa', t('voz').b + 0.15], ['aluno', t('voz').b + 1.3]],
  (t) => [['explica', 0], ['aluno', t('voz', 1).a - 0.15], [{ risco: 1 }, t('res').a - 0.2], [{ pulo: 1 }, t('res').b - 0.05], [{ festa: 1 }, t('res').b + 0.1]],
  (t) => [[{ festa: 0 }, t('voz').b], [{ ...ESTRADA, ox: 0.9, oy: -0.4 }, t('voz').b], [{ pulo: 2 }, t('t2').b - 0.45], ['aluno', t('fim').b - 0.05], [{ pulo: 3, osso: 2.4 }, t('voz', 1).b - 0.4]],
];
export const linha = atua(monta(roteiro, numeros), (t, k) => GESTOS[k](t));
/** a atuação em dados, em milésimos, para qualquer corpo (o 3D usa esta lista); os campos estão explicados em atuacao.mjs, `momentos` */
export const atuacao = momentos(linha, { cores: CORES, lugar: [['anda', 0, V1], ['t2', V1, 2 * V1]], botes: { p60: { numero: V1, voo: VOO.p60 }, p90: { numero: V2, voo: VOO.p90 }, p300: { numero: D, voo: VOO.p300 } } });

/** a hora de estrada: 30% do tempo acelerando, 28% na mesma velocidade, 30% freando; no resto o carro já parou e a carroceria assenta */
const AC = 0.3, FR = 0.3, FIM = 0.88, area = (s) => s ** 3 - s ** 4 / 2, PICO = 1 / (FIM - (AC + FR) / 2);
export const anda = (p) => (p <= 0 ? 0 : p >= FIM ? 1 : p < AC ? PICO * AC * area(p / AC) : p <= FIM - FR ? PICO * (p - AC / 2) : 1 - PICO * FR * area((FIM - p) / FR));
/** quanto a carroceria inclina: negativo = a traseira senta na arrancada; positivo = a frente baixa na freada; depois ela volta e assenta */
const morro = (s) => (s <= 0 || s >= 1 ? 0 : 4 * s * (1 - s)), inclina = (p) => -2 * morro(p / AC) + 3.4 * morro((p - FIM + FR) / FR) - 0.8 * morro((p - FIM) / (0.985 - FIM));
/** a luz de freio: acende quando o pé encosta e apaga quando o carro assentou */
const freio = (p) => lim((p - FIM + FR) / 0.05) * (1 - lim((p - FIM - 0.03) / 0.07));

/** o carro com a frente em x e as rodas no chão y; `andou` em px faz a roda girar (raio 7,2). `p` = o instante da hora de estrada, de 0 a 1 */
const CARRO = { azul: { w: 90, h: 37.67, px: 0.9778, py: 0.9469, d: 1, c: 86, rodas: [19.7, 68.8], luz: [4.4, 19.6] }, laranja: { w: 71, h: 40.67, px: 0.0282, py: 0.9508, d: -1, c: 67, rodas: [13.4, 53.4], luz: [66.3, 21.6] } };
const carro = (nome, x, y, andou, p) => {
  const k = CARRO[nome], x0 = k.d > 0 ? x - k.c : x, g = k.d * inclina(p), Y = y + 0.45 * inclina(p), acesa = freio(p), rad = g * Math.PI / 180, ux = k.luz[0] - k.w * k.px, uy = k.luz[1] - k.h * k.py, lx = x + ux * Math.cos(rad) - uy * Math.sin(rad), ly = Y + ux * Math.sin(rad) + uy * Math.cos(rad);
  const brilho = (rx, ry, c, op) => `<ellipse class="f-est" style="fill:${c};opacity:${n1(op * acesa * 10) / 10}" cx="${n1(lx)}" cy="${n1(ly)}" rx="${rx}" ry="${ry}"/>`;
  return `<ellipse class="f-som" style="fill:#3A3E46" cx="${n1(x0 + k.c / 2)}" cy="${n1(y - 0.5)}" rx="${n1(k.c / 2 - 1)}" ry="3.2"/>` + ilustra('carros/' + nome + '-3', { x, y: Y, w: k.w, h: k.h, px: k.px, py: k.py, gira: g }) + k.rodas.map((r) => ilustra('carros/roda', { x: x0 + r, y: y - 7, w: 15.5, h: 15.5, gira: k.d * andou / 7.2 * 180 / Math.PI })).join('') + (acesa > 0 ? brilho(9, 8, '#FF3B2F', 0.4) + brilho(3, 4.6, '#FF2A1F', 1) + brilho(1.3, 2.4, '#FFD9C9', 1) : '');
};
/** o relógio, num poste: o ponteiro grande dá uma volta por hora, o pequeno anda de uma marca à outra */
const relogio = (x, y, pe, t) => { const c = y - 18.2, p = (g, l, w) => `<line class="f-pt" style="stroke:#3A2C24;stroke-width:${w};stroke-linecap:round" x1="${n1(x)}" y1="${n1(c)}" x2="${n1(x + l * Math.sin(g))}" y2="${n1(c - l * Math.cos(g))}"/>`; return `<rect class="f-est" style="fill:light-dark(#8A7A66,#6B5D49);stroke:${TRACO};stroke-width:1" x="${n1(x - 2.2)}" y="${n1(y - 3)}" width="4.4" height="${n1(pe - y + 3)}"/>` + ilustra('carros/relogio-2', { x, y, w: 40, h: 42.13, px: 0.5, py: 0.962 }) + p(t * Math.PI / 6, 6.8, 2.6) + p(t * 2 * Math.PI, 11.2, 1.9); };

/** O CAMALEÃO: o focinho está sempre no km de que ele fala */
const CICLO = 40, C0 = 0.47, passeia = (p) => (p < 0.15 ? p * p / 0.3 : p > 0.85 ? 0.85 - (1 - p) ** 2 / 0.3 : p - 0.075) / 0.85;
export const km = (E) => V1 * passeia(E.anda) + V1 * anda(E.t2);
export const pose = (H, E, extra = 0) => { const P = palco(H, extra), k = km(E); return { x: P.X(k), y: P.BAR, s: 1, c: C0 + k * P.KM / CICLO, ciclo: CICLO, ...corpo(E, CORES, linha.M) }; };

const impresso = (x, y, s, T, cor, { a = 'middle', c = '' } = {}) => `<text class="f-t t-m t-semh${c}" style="font-size:${n1(T)}px;fill:${cor}" x="${n1(x)}" y="${n1(y)}" text-anchor="${a}">${s}</text>`;
const cheio = (x, y, w, h, cor, resto = '', rx = 0) => `<rect class="f-est" style="fill:${cor}${resto}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''}/>`;
export const desenho = (H, E = linha.fim, extra = 0, _z = 1, so = false) => {
  const P = palco(H, extra), { X, KM, E0, W1, ceu, R, BAR, PE, L1, L2, T, C, TM } = P, Q = lugares(P), t = anda(E.t1) + anda(E.t2), pe = E.t2 > 0 ? E.t2 : E.t1, [a, b] = lugar(t).map(X), CA = R - 5, LA = R - 18;
  let o = '', n = '', f = '', v = '';
  // a paisagem: um morro, as duas cidades e duas árvores
  const p = (q, x, w, h, px, py) => { o += ilustra('carros/' + q, { x, y: ceu + 1.5, w, h, px, py }); }, mx = X(62), mw = 150 + extra * 0.3;
  o += `<path class="f-est" style="fill:${MORRO}" d="M${n1(mx)} ${ceu + 1}C${n1(mx + mw * 0.24)} ${ceu - 44} ${n1(mx + mw * 0.6)} ${ceu - 46} ${n1(mx + mw)} ${ceu + 1}Z"/>`;
  p('arvore-2', X(55), 26, 32.4, 0.5, 0.9464); p('arvore-2', X(262), 26, 32.4, 0.5, 0.9464); p('casas-2', E0, 112, 42.2, 0.0172, 0.9542); p('predios-2', W1 - 84, 84, 69.1, 0.0217, 0.9736);
  const RX = X(190.5), RY = 39; o += relogio(RX, RY, ceu + 1, t);
  // a estrada, com uma pista para cada carro
  o += cheio(E0, ceu, W1 - E0, R - ceu, '#5B616B') + Array.from({ length: Math.floor((W1 - E0 - 14) / 36) }, (_, i) => cheio(E0 + 12 + i * 36, ceu + 12, 18, 2.2, '#F6EFD9', '', 1)).join('');
  o += carro('laranja', b, LA, t * V2 * KM, pe) + carro('azul', a, CA, t * V1 * KM, pe);
  // a velocidade anda em cima do carro
  const TP = T, wp = 74 + 12 * P.k, abre = Math.max(0, wp + 6 - (b + 35 - a + 43)) / 2; /* no encontro, uma placa não encosta na outra */ [[V1, a - 43 - abre, CA - 57, 'sen'], [V2, Math.min(b + 35 + abre, W1 - wp / 2 - 1), LA - 57, 'cos']].forEach(([s, x, y, cor]) => { o += cheio(x - wp / 2, y, wp, 19, 'var(--folha)', `;stroke:var(--lv-${cor});stroke-width:1.2`, 5); n += impresso(x, y + 9.5 + TP * 0.36, s + ' km/h', TP, `var(--lv-${cor})`); });
  // o relógio diz a hora: "?" antes, 1 h depois da primeira, 2 h no encontro
  const h1 = E.k1 * (1 - lim(E.t2 * 6)), TH = 18 + 2 * P.k; n += [['?', 1 - lim(E.t1 * 8)], [N.um, h1], [N.h, E.fim]].map(([q, op]) => some(impresso(RX + (q === N.h ? 27 : -26), RY - 12, q + ' h', TH, 'var(--cad-tinta)', { a: q === N.h ? 'start' : 'end' }), op)).join('');
  // o barranco: terra clara, sem canto redondo nem contorno fechado
  const B = PE + 18, on = Array.from({ length: 13 }, (_, i) => `${n1(W1 - (W1 - E0) * (i + 1) / 13)} ${n1(B + [2, -1.5, 3, 0.5, -2, 2.5, 0, 3, -1, 1.5, -2, 2, 0][i])}`); o += `<path class="f-est" style="fill:${TERRA}" d="M${n1(E0)} ${R}H${n1(W1)}V${B}L${on.join('L')}Z"/>`;
  const bi = pose(H, E, extra), bo = boca(bi);
  // a mureta, onde ele pisa; a régua é um trecho dela
  let m = cheio(E0, BAR, W1 - E0, 24, MURETA, `;stroke:${TRACO};stroke-width:1.2`) + cheio(X(0), BAR, D * KM, 24, VAZIA) + (t > 0 ? cheio(X(0), BAR, a - X(0), 24, 'var(--lv-sen)') + cheio(b, BAR, X(D) - b, 24, 'var(--lv-cos)') : '');
  for (let i = 0; i <= 10; i++) { const q = i * 30, no = q < V1 * t - 1 || q > D - V2 * t + 1; m += i % 10 ? cheio(X(q) - 0.6, BAR + (no ? 20 : 16), 1.2, no ? 4 : 8, no ? NO_TRECHO : TRACO, ';opacity:.55') : cheio(X(q) - 1, BAR - 2, 2, 28, 'var(--tinta)'); }
  m += cheio(X(0), BAR, D * KM, 24, 'none', `;stroke:${TRACO};stroke-width:1.2`);
  m += some(lugar(1).map((k) => cheio(X(k) - 1.2, BAR + 1, 2.4, 22, NO_TRECHO)).join(''), lim(E.t2 * 5) * (1 - E.fim));
  const ty = BAR + 12 + T * 0.36, some1 = 1 - lim(E.t2 * 5);
  const aceso = (a, w) => cheio(a + 3, BAR + 3, w - 6, 18, 'none', `;stroke:${NO_TRECHO};stroke-width:1.6`), J = E.aJ; m += some(aceso(X(0), V1 * KM), Math.max(E.a60, J)) + some(aceso(X(D - V2), V2 * KM), Math.max(E.a90, J));
  n += some(impresso(X(V1 / 2), ty, V1 + ' km', T, NO_TRECHO), E.k1 * some1) + some(impresso(X(D - V2 / 2), ty, V2 + ' km', T, NO_TRECHO), E.k1 * some1);
  n += some(impresso(X(V1), ty, `${V1} · ${N.h} = ${N.d1} km`, T, NO_TRECHO) + impresso(X(D - V2), ty, `${V2} · ${N.h} = ${N.d2} km`, T, NO_TRECHO), E.fim);
  // os 300 km: a linha de medida embaixo da régua
  const y3 = PE + 10, w3 = larg(D, T) + T * 2.1, x3 = X(D / 2) - w3 / 2, cota = `<path class="f-est" style="fill:none;stroke:var(--cad-tinta);stroke-width:1.5" d="M${n1(X(0))} ${n1(y3 - 5)}V${n1(y3 + 5)}M${n1(X(D))} ${n1(y3 - 5)}V${n1(y3 + 5)}M${n1(X(0))} ${n1(y3)}H${n1(x3 - 8)}M${n1(X(D))} ${n1(y3)}H${n1(x3 + w3 + 8)}"/>`;
  m += cota + (E.a300 > 0 ? [[X(0), 1], [X(D), -1]].map(([x, s]) => `<path class="f-est" style="fill:none;stroke:var(--cad-tinta);stroke-width:3.4" d="M${n1(x)} ${n1(y3)}H${n1(x + s * (X(D / 2) - w3 / 2 - 8 - X(0)) * E.a300)}"/>`).join('') : '');
  n += impresso(X(D / 2), y3 + T * 0.36, D + ' km', T, 'var(--cad-tinta)');
  // a conta
  const c = (x, y, s, op = {}) => conta(x, y, s, C, op), qd = (x, y, s) => caixa(x + C * 0.06, y, s, C), foi = (nome) => E[nome] >= largou(...VOO[nome]) - 1e-9, junta = (nome) => lim((E[nome] - largou(...VOO[nome])) / (1 - largou(...VOO[nome]))), tt = Q.TX, saindo = (q) => (q <= 0 || q >= 1 ? 1 : lim((q - 0.3) / 0.2));
  const vem = (q, x) => (q <= 0 ? '' : q >= 1 ? c(x, L1, 't', { a: 'start', cor: x === Q.t60 ? 'sen' : 'cos' }) : `<text class="f-mao t-semh" style="font-size:${n1(C)}px" x="${n1(mix(tt, x, suave(q)))}" y="${n1(mix(Q.base, L1, suave(q)))}" text-anchor="start">t</text>`);
  // a passagem 60t + 90t = 300 → 150t = 300: uma cópia da linha desce, e 60t + 90t vira 150t
  const s = E.soma, desce = lim(s / 0.55), nasce = lim((s - 0.54) / 0.22), volta = 1, ds = suave(desce), vista = lim((ds - 0.62) / 0.3), somem = Math.min(vista, 1 - lim((s - 0.4) / 0.13)), cop = (x, q, op = {}) => (s <= 0 || s >= 0.55 ? '' : some(c(x, mix(L1, L2, ds), q, op), somem));
  n += (foi('p60') ? some(c(Q.x60, L1, V1, { cor: 'sen' }), volta) : '') + (E.c60 >= 1 ? some(vem(1, Q.t60), volta) : vem(E.c60, Q.t60)) + (foi('p90') ? some(some(c(Q.mais, L1, '+'), junta('p90')) + c(Q.x90, L1, V2, { cor: 'cos' }), volta) : '') + (E.c90 >= 1 ? some(vem(1, Q.t90), volta) : vem(E.c90, Q.t90)) + (foi('p300') ? some(some(c(Q.ig, L1, '='), junta('p300')) + c(Q.x300, L1, D), volta) : '');
  n += cop(Q.x60, V1, { cor: 'sen' }) + cop(Q.t60, 't', { a: 'start', cor: 'sen' }) + cop(Q.mais, '+') + cop(Q.x90, V2, { cor: 'cos' }) + cop(Q.t90, 't', { a: 'start', cor: 'cos' });
  n += s <= 0 ? '' : some(c(Q.ig, mix(L1, L2, ds), '=') + c(Q.x300, mix(L1, L2, ds), D), vista);
  n += some(c(Q.x150, L2, N.junto) + c(Q.t150, L2, 't', { a: 'start' }), nasce);
  f += some(qd(Q.x150, L2, N.junto), E.aD * (1 - lim(E.f150 * 6))) + some(qd(Q.x300, L2, D), E.aD * (1 - lim(E.f300 * 6)));
  // t = ?, e depois a fração e a resposta
  n += some(some(c(tt, Q.base, 't', { a: 'start' }), Math.min(saindo(E.c60), saindo(E.c90))) + c(Q.IT, Q.base, '='), E.tq) + some(c(Q.FX, Q.base, '?'), E.tq * (1 - lim(E.f300 * 5)));
  n += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.8" x1="${n1(Q.FX - C * 0.72)}" y1="${n1(P.FY)}" x2="${n1(Q.FX + C * 0.72)}" y2="${n1(P.FY)}"/>`, lim(E.f150 * 4 - 3)) + (E.f300 >= 1 ? c(Q.FX, Q.cima, D) : '') + (E.f150 >= 1 ? c(Q.FX, Q.baixo, N.junto) : '');
  f += (E.f300 >= 1 ? some(qd(Q.FX, Q.cima, D), 1 - lim(E.res * 4)) : '') + (E.f150 >= 1 ? some(qd(Q.FX, Q.baixo, N.junto), 1 - lim(E.res * 4)) : '');
  const r = lim(E.res * 1.5), wh = largura(N.h + ' horas', TM); n += some(c(Q.IG, Q.base, '='), r) + `<g style="--lv-p:#2B2722;--tinta:#2B2722;--lapis:#2B2722">` + some(conta(Q.HX, Q.HB, N.h, TM, { cor: 'l', a: 'start' }), r) + some(conta(Q.HX + largura(N.h + ' ', TM), Q.HB, 'horas', TM, { cor: 'l', a: 'start' }), Math.min(r, lim(E.risco * 3 - 2))) + '</g>';
  // o traço de quem confere, o mesmo do caderno (--giz-r1): vai e volta embaixo da resposta
  // a resposta: marca-texto no verde do caderno, com a letra escura nos dois temas. Com o risco fino embaixo, a barra ganhava dela na tela desfocada
  if (E.risco > 0) f += `<rect class="f-est" x="${n1(Q.HX - 2)}" y="${n1(Q.HB - TM * 0.7)}" width="${n1((wh + 9) * E.risco)}" height="${n1(TM * 0.88)}" rx="4" style="fill:#CFF002;stroke:none"/>`;
  // na divisão, uma cópia do 300 sobe para cima do traço e uma do 150 vai para baixo. Elas passam por baixo da linha, sem tocar em nada: onde falta espaço, encolhem no caminho
  const fundo = Math.min(L2 + C * 0.8, H), curto = Math.min(C, (fundo - L2 - 3.5) / 0.7), vai = (p, s, de, ate) => {
    const q = /x="([-\d.]+)" y="([-\d.]+)"/.exec(viaja(p, { x: de, y: L2, l: 'mao' }, { x: Q.FX, y: ate, l: 'mao' }, s, { por: esquinas([[de, L2], [de, fundo], [Q.FX, fundo], [Q.FX, ate]], 9) }).split('<text')[1]); if (!q) return;
    const x = +q[1], y = +q[2], tam = mix(C, curto, Math.min(suave(lim(p / 0.2)), 1 - suave(lim((p - 0.78) / 0.22)))); f += caixa(x + tam * 0.06, y, s, tam); v += `<text class="f-mao t-semh t-viaja" style="font-size:${n1(tam)}px" x="${n1(x)}" y="${n1(y)}" text-anchor="middle">${s}</text>`;
  };
  vai(E.f300, D, Q.x300, Q.cima); vai(E.f150, N.junto, Q.x150, Q.baixo);
  // o bote: a língua sai reta, gruda na beirada do número e traz uma cópia; ele espera na boca e vai para a conta
  let lin = '', pega = false; for (const [nome, s, dx, dy, cor, cx, cl] of [['p60', V1, X(V1 / 2), ty, 'sen', Q.x60, NO_TRECHO], ['p90', V2, X(D - V2 / 2), ty, 'cos', Q.x90, NO_TRECHO], ['p300', D, X(D / 2), y3 + T * 0.36, '', Q.x300, '']]) {
    if (E[nome] <= 0 || E[nome] >= 1) continue; pega = true;
    const kmw = larg(s, T), todo = kmw + T * 2.1, B1 = bote(E[nome], bo, [dx - todo / 2 - 4, dy - T * 0.36], [cx, L1 - C * 0.8], VOO[nome]); lin = lingua(bo, B1.ponta); if (!B1.n) continue;
    const q = B1.n.q, naMao = q > 1.5, Tn = q <= 1 ? mix(T, 22, q) : mix(22, C, q - 1), wn = naMao ? largura(String(s), Tn) : larg(s, Tn), solta = lim(q - 1), xn = B1.n.x + mix(4 + wn / 2, 0, solta) - (nome === 'p60' ? 27 * Math.sin(Math.PI * solta) : 0) /* desce ao lado do 60 da régua */, y = B1.n.y + mix(Tn * 0.36, C * 0.8, solta);
    v += `<text class="${naMao ? 'f-mao' : 'f-t t-m'} t-viaja" style="font-size:${n1(Tn)}px;stroke:var(--folha);stroke-width:6px;paint-order:stroke;fill:${cor ? `var(--lv-${cor})` : 'var(--cad-tinta)'}" x="${n1(xn)}" y="${n1(y)}" text-anchor="middle">${s}</text>`;
  }
  const bb = bicho(pega ? { ...bi, boca: 1 } : bi, lin);
  return so ? o + m + f + n + v : o + bb.tras + m + f + n + bb.frente + v;
};
/** o desenho sem ele, para os testes: ele nunca para, a conta sim */
export const semBicho = (H, E) => desenho(H, E, 0, 1, true);

/** a fala: um balão à direita da boca, no barranco, sempre no mesmo lugar em relação ao focinho */
export const nota = (H, { E }, { z = 1, extra = 0 } = {}) => {
  const P = palco(H, extra), q = falaDe(linha.M, E); if (!q) return '';
  const b = pose(H, E, extra); return balao(q.linhas, { x: b.x + 20, y: P.R + 9, boca: boca({ x: b.x, y: b.y }), tam: Math.min(28, 24 / z ** 0.42), abre: q.abre });
};
