/**
 * QUEM EXPLICA É O CAMALEÃO, DE DENTRO DO DESENHO (dono, 30/12/2026: "Eu quero que o camaleao explique", "estudar forma de colocar no mapa
 * explicando de forma natural e original do app"). Ele anda na régua dos 300 km, embaixo da estrada: na 1.ª hora acompanha o carro azul e
 * fica azul; atravessa até o laranja, fica laranja, pega o 90 e volta com o carro na 2.ª; para no ponto do encontro. O 300, o 60, o 90 e o
 * 150 vão para a conta na língua dele, pelos vãos: nem ela nem o número passam por cima de outro número. Verde é quando fala dos dois juntos. Um olho segue o número; o outro, o aluno (camaleao-anda.mjs, fala.mjs).
 * Dois carros vão um ao encontro do outro: 300 km, a 60 e a 90 km/h. A frente do carro é o lugar dele: a faixa dos 300 km, embaixo da
 * estrada, está na mesma escala e se pinta até onde cada carro chegou. O ponteiro grande do relógio dá uma volta por hora. Primeiro eles se
 * encontram; depois a equação do Exemplo da página é montada e resolvida, linha por linha, com os números que saem do desenho, e fica na
 * tela até o fim: 60t + 90t = 300, 150t = 300, t = 300 sobre 150 = 2 h (dono, 30/12/2026: "Eu quero que ensine a equeacao e a resolucao").
 * O carro anda como na rua: arranca devagar, acelera, mantém a velocidade e freia, com a frente baixando e a luz de freio acesa; a roda gira
 * na medida do que ele anda. O relógio e a faixa andam pelo mesmo tempo, e por isso cada carro está sempre no km do problema.
 * O DESENHO é ilustração 2D: carros, rodas, cidades, árvores, morros e relógio são peças de ilustracoes/cenas/carros/. Cada carro vai na
 * sua pista (o azul na de cá, o laranja na de lá): quando se encontram, um passa pelo outro, não batem.
 */
import { some, seg, ret, deixa, esquinas } from './ferramentas.mjs';
import { letras, nota2, rot, conta, caixa, anda as voa } from './escala.mjs';
import { ilustra } from './ilustra.mjs';
import { largura } from './nota.mjs';
import { camaleao, boca, lado, linguaPor, pecas as doBicho } from './camaleao-anda.mjs';
import { comVoz, dito, falando, balao } from './fala.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M04.5-3';
export const desc = 'Estrada de 300 km entre duas cidades. Um carro azul sai da esquerda a 60 km/h e um laranja sai da direita a 90 km/h. Eles se encontram em 2 horas. A conta: em t horas, 60t mais 90t é igual a 300; 150t é igual a 300; t é 300 sobre 150, que dá 2 horas. O azul andou 120 km e o laranja, 180 km.';
export const alturas = [360, 330, 300];
export const pecas = ['azul-2', 'laranja-2', 'roda', 'casas', 'predios', 'arvore', 'morro', 'relogio'].map((x) => 'carros/' + x).concat(doBicho);
const V1 = 60, V2 = 90, D = 300;
/** onde está a frente de cada carro depois de t horas, em km a partir da esquerda */
export const lugar = (t) => [V1 * t, D - V2 * t];
export const numeros = () => { const junto = V1 + V2, h = D / junto; return { D, v1: V1, v2: V2, um: 1, junto, h, d1: V1 * h, d2: V2 * h }; };
export const dados = ['D', 'v1', 'v2'];
const N = numeros(), lim = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, p) => a + (b - a) * p, n1 = (x) => (Math.round(x * 10) / 10).toString();

/** o palco: 1,4 px por km. R = o pé da estrada; entre ela e a régua (BAR = o alto dela) fica o caminho do camaleão, de tamanho Z; KMS = a base dos km; L1 e L2 = as linhas da equação, à esquerda; L3 = a do resultado, maior */
export const KM = 1.4, X0 = 140, X = (km) => X0 + km * KM, ALTO = 12;
export const medidas = (H) => { const [R, Z, k, a, b, c] = H >= 360 ? [138, 0.7, 29, 37, 77, 79] : H >= 330 ? [132, 0.67, 29, 31, 68, 70] : [124, 0.6, 28, 29, 55, 55], BAR = Math.round(R + 6 + 97.5 * Z), K = BAR + k; return { R, Z, CA: R - 5, LA: R - 20, BAR, KMS: K, L1: K + a, L2: K + b, L3: K + c }; };
/** largura dos números e nomes (Inter Tight 700), por px de letra: para o número de um nome sair do lugar exato dele */
const L21 = { 0: 0.6553, 1: 0.3994, 2: 0.5972, 3: 0.627, 5: 0.6138, 6: 0.6299, 8: 0.6313, 9: 0.6299 }, larg = (s, T) => [...String(s)].reduce((w, q) => w + L21[q] * T, 0);
/** os iguais da equação ficam em EX, um embaixo do outro; ACABA = onde ela termina. A conta fica à esquerda para a língua chegar a tudo do ponto do encontro */
const EX = (C) => 56 + C * 4.1, ACABA = (C) => EX(C) + C * 2.1;

/** o número que sai volta ao lugar dele só quando a cópia já está longe */
const volta = (p) => (p <= 0 || p >= 1 ? 1 : lim((p - 0.6) / 0.25)), caixaDe = ([x, y, w, h]) => ret(n1(x - w / 2), n1(y - h / 2), n1(w), n1(h), 'f-vez', 4);
/** ao se virar ele gira em volta do nariz: a cauda corre mais que o resto; e a língua, só ela, dispara */
export const rapido = 28;
const VOLTA = { reto: true, conta: 0.3 }, VIRA = { em: 0.75, conta: 0.05 }, LEVA = { reto: true, conta: 0.15 };
export const roteiro = {
  comeco: { a300: 0, aV1: 0, aV2: 0, aH: 0, t1: 0, n2: 0, voz: 0, k1: 0, k2: 0, aK: 0, t2: 0, enc: 0, aS: 0, p1: 0, p2: 0, q2: 0, v3: 0, vira: 0, aJ: 0, soma: 0, junta: 0, aD: 0, v300: 0, v150: 0, horas: 0, c1: 0, c2: 0, s1: 0, s2: 0 },
  momentos: [
    { fala: ['Em t horas, juntos:', { com: 'voz', t: ' {D} km.' }], luz: { a300: 1 }, move: { voz: { ate: 1, em: 0.6, apos: 0.6, conta: 0.2 }, v3: { ate: 1, em: 1.1, ...LEVA, depois: 'voz' } } },
    { fala: ['Azul, uma hora:', { com: 'k1', t: ' {v1} km.' }], luz: { aV1: 1 }, move: { t1: { ate: 1, em: 2.8, apos: 0.4, ...VOLTA }, k1: { ate: 1, em: 0.4, depois: 't1', conta: 0.7 }, p1: { ate: 1, em: 1.2, ...LEVA, depois: 'k1', conta: 0.5 } } },
    { fala: ['Laranja, uma hora:', { com: 'k2', t: ' {v2} km.' }], luz: { aV2: 1 }, move: { n2: { ate: 1, em: 3.4, apos: 0.4, conta: 0.2 }, k2: { ate: 1, em: 0.4, depois: 'n2', conta: 0.7 }, p2: { ate: 1, em: 0.7, ...LEVA, depois: 'k2' }, vira: { ate: 1, ...VIRA, depois: 'p2' }, q2: { ate: 1, em: 1.9, ...LEVA, depois: 'vira', conta: 0.5 } } },
    { fala: ['Mais uma hora:', { com: 'enc', t: ' eles se encontram.' }], luz: { aH: 1 }, move: { t2: { ate: 1, em: 3.2, apos: 0.4, ...VOLTA }, enc: { ate: 1, em: 0.4, depois: 't2', conta: 1.3 } } },
    { fala: ['Em t horas:', { com: 'voz', t: ' {v1}t mais {v2}t.' }], luz: { aS: 1 }, move: { voz: { ate: 2, em: 0.8, apos: 0.5, conta: true } } },
    { fala: ['{v1} mais {v2}:', { com: 'junta', t: ' {junto}t = {D}.' }], luz: { aJ: 1 }, move: { soma: { ate: 1, em: 0.6, apos: 0.4 }, junta: { ate: 1, em: 0.3, depois: 'soma', conta: true } } },
    { fala: ['Divida por {junto}:', { com: 'horas', t: ' {h} horas.' }], luz: { aD: 1 }, move: { v300: { ate: 1, em: 1.2, apos: 0.6, reto: true, conta: 0.6 }, v150: { ate: 1, em: 1.5, depois: 'v300', ...LEVA, conta: 0.4 }, horas: { ate: 1, em: 0.45, depois: 'v150', conta: true } } },
    { fala: ['No encontro:', { com: 's1', t: ' {d1}' }, { com: 's2', t: ' e {d2} km.' }], luz: { aK: 1 }, move: { c1: { ate: 1, em: 0.5, apos: 0.4 }, s1: { ate: 1, em: 0.3, depois: 'c1', conta: 0.7 }, c2: { ate: 1, em: 0.5, depois: 's1' }, s2: { ate: 1, em: 0.3, depois: 'c2', conta: true } } },
  ],
};
/** a cor diz de quem ele fala: azul, o carro azul; laranja, o laranja; verde, os dois juntos. A pele muda devagar, junto com a fala */
const tinge = (L) => {
  const agora = { az: 0, la: 0 }, t = (k, nome) => L.M[k].trilhas.find((x) => x.nome === nome), plano = [[], [['az', 1, 0, 0.5]], [['az', 0, 0.1, 0.8], ['la', 1, 0.1, 0.8]], [['la', 0, 0, 0.5]], [['az', 1, 0, 0.5], ['az', 0, t(4, 'voz').b + 0.3, t(4, 'voz').b + 0.8], ['la', 1, t(4, 'voz').b + 0.3, t(4, 'voz').b + 0.8]], [['la', 0, 0, 0.5]], [], [['az', 1, 0.1, 0.6], ['az', 0, t(7, 'c2').a - 0.1, t(7, 'c2').a + 0.4], ['la', 1, t(7, 'c2').a - 0.1, t(7, 'c2').a + 0.4], ['la', 0, t(7, 's2').b + 0.8, t(7, 's2').b + 1.3]]];
  L.M.forEach((m, k) => { m.antes = { ...m.antes, ...agora }; for (const [nome, para, a, b] of plano[k]) { m.trilhas.push({ nome, de: agora[nome], para, a, b, luz: true }); agora[nome] = para; } m.depois = { ...m.depois, ...agora }; });
  L.fim = { ...L.fim, ...agora }; return L;
};
export const linha = tinge(comVoz(monta(roteiro, numeros), []));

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
  return `<ellipse class="f-som" style="fill:#3A3E46" cx="${n1(x0 + k.c / 2)}" cy="${n1(y - 0.5)}" rx="${n1(k.c / 2 - 1)}" ry="3.2"/>` + ilustra('carros/' + nome + '-2', { x, y: Y, w: k.w, h: k.h, px: k.px, py: k.py, gira: g }) + k.rodas.map((r) => ilustra('carros/roda', { x: x0 + r, y: y - 7, w: 15.5, h: 15.5, gira: k.d * andou / 7.2 * 180 / Math.PI })).join('') + (acesa > 0 ? brilho(9, 8, '#FF3B2F', 0.4) + brilho(3, 4.6, '#FF2A1F', 1) + brilho(1.3, 2.4, '#FFD9C9', 1) : '');
};
/** o relógio: o ponteiro grande dá uma volta por hora, o pequeno anda de uma marca à outra */
const relogio = (x, y, t) => { const c = y - 22.6, p = (g, l, w) => `<line class="f-pt" style="stroke:#3A2C24;stroke-width:${w};stroke-linecap:round" x1="${x}" y1="${n1(c)}" x2="${n1(x + l * Math.sin(g))}" y2="${n1(c - l * Math.cos(g))}"/>`; return ilustra('carros/relogio', { x, y, w: 50, h: 52.67, px: 0.5, py: 0.962 }) + p(t * Math.PI / 6, 8.5, 3) + p(t * 2 * Math.PI, 14, 2.2); };
const RX = 490, RY = (H) => (H < 330 ? 55 : 58);

/** O CAMALEÃO NA RÉGUA: o nariz dele está sempre no km de que ele fala. Cada 20 km é um passo inteiro */
const PASSO_KM = 20;
export const km = (E) => V1 * anda(E.t1) + (D - V2 - V1) * E.n2 - V2 * anda(E.t2);
export const pose = (H, E) => { const { BAR, Z } = medidas(H), c = (V1 * anda(E.t1) + (D - V2 - V1) * E.n2 + V2 * anda(E.t2)) / PASSO_KM; return { x: X(km(E)), y: BAR, s: Z, k: lado(E.vira), c, passo: PASSO_KM * KM, az: E.az, la: E.la, /* no começo a cauda cai na ponta da régua; quando ele anda, ela sobe e equilibra */ cauda: 8 + 49 * lim((E.t1 + E.n2) * 1.4 - 0.2) }; };
/** o número na língua: ela sai, gruda, leva (`v` de 0 a 1 é o caminho do número) e volta para a boca */
const SAI = 0.12, SOLTA = 0.88, noAr = (p) => lim((p - SAI) / (SOLTA - SAI)), estica = (p) => (p <= 0 || p >= 1 ? 0 : p < SAI ? p / SAI : p > SOLTA ? (1 - p) / (1 - SOLTA) : 1);
const envolve = (p) => { const q = lim(Math.min(p, 1 - p) / 0.14); return q * q * (3 - 2 * q); };

export const desenho = (H, E = linha.fim) => {
  const { R, CA, LA, BAR, KMS, L1, L2, L3, Z } = medidas(H), { R: T, C, M: TM } = letras(H), ESP = T * 0.2, t = anda(E.t1) + anda(E.t2), pe = E.t2 > 0 ? E.t2 : E.t1, [a, b] = lugar(t).map(X), CH = R - 31;
  let f = '', o = '', n = '', v = ''; const V = { v3: noAr(E.v3), p1: noAr(E.p1), p2: noAr(E.p2 * SOLTA), q2: E.q2 > 0 ? noAr(SAI + E.q2 * (1 - SAI)) : 0, v300: noAr(E.v300), v150: noAr(E.v150) }, NOVE = V.p2 >= 1 ? 0.5 + V.q2 / 2 : V.p2 / 2;
  const nome = (x, y, s, cor = '', luz = 0, a = 'start') => rot(x, y, s, T, { a, cor, luz }), quadro = (x, y, s) => caixa(x, y, s, T, true);
  // a paisagem: morros, árvores e as duas cidades
  const p = (q, x, w, h, px, py) => { o += ilustra('carros/' + q, { x, y: CH + 1.5, w, h, px, py }); };
  p('morro', 176, 180, 51, 0.0111, 0.9608); p('morro', 366, 180, 51, 0.0111, 0.9608); p('arvore', 172, 30, 37.33, 0.5, 0.9464); p('arvore', 360, 30, 37.33, 0.5, 0.9464); p('arvore', 534, 30, 37.33, 0.5, 0.9464);
  p('casas', 28, 116, 43.67, 0.0172, 0.9542); p('predios', 549, 92, 75.67, 0.0217, 0.9736);
  // a estrada, com uma pista para cada carro
  o += `<rect class="f-est" style="fill:#5B616B;stroke:#3A2C24;stroke-width:1.2" x="26" y="${n1(CH)}" width="612" height="31" rx="3"/>` + Array.from({ length: 17 }, (_, i) => `<rect class="f-est" style="fill:#F6EFD9" x="${38 + i * 36}" y="${n1(R - 16.5)}" width="18" height="2.2" rx="1"/>`).join('');
  o += carro('laranja', b, LA, t * V2 * KM, pe) + carro('azul', a, CA, t * V1 * KM, pe);
  // as velocidades, em cima da cidade de onde cada um saiu
  [[V1, 86, CH - 48, 'sen'], [V2, 595, CH - 80, 'cos']].forEach(([s, meio, y, cor]) => { const w = larg(s, T), x = meio - (w + ESP + T * 2.2) / 2; const aV = s === V1 ? E.aV1 : E.aV2; f += some(quadro(x + w / 2, y, s), aV); n += nome(x, y, s, cor, aV) + nome(x + w + ESP, y, 'km/h', cor); });
  // o relógio e as horas que já passaram
  o += relogio(RX, RY(H), t);
  const hx = RX - 33 - T, hy = RY(H) - 19, meioH = T * 0.3; f += some(quadro(hx, hy, N.um), E.aH * (1 - lim(E.t2 * 6)));
  n += some(nome(hx, hy, N.um, '', 0, 'middle'), E.k1 * (1 - lim(E.t2 * 6))) + some(nome(hx, hy, N.h, '', 0, 'middle'), E.enc) + some(nome(hx + meioH + ESP * 0.6, hy, 'h'), E.k1 * Math.max(1 - lim(E.t2 * 6), E.enc));
  // a faixa dos 300 km: pintada até a frente de cada carro; um corte marca onde acabou a 1.ª hora
  // a régua sobra um pouco antes do 0 e depois do 300, como toda régua: é onde ele pisa antes de começar
  o += '<!--regua-->' + `<path class="f-est" style="fill:none;stroke:var(--tinta);stroke-width:1.2;opacity:.45" d="M${X(0)} ${BAR}H31a4 4 0 0 0 -4 4v${ALTO - 8}a4 4 0 0 0 4 4H${X(0)}M${X(D)} ${BAR}H${X(D) + 34}a4 4 0 0 1 4 4v${ALTO - 8}a4 4 0 0 1 -4 4H${X(D)}"/>` + ret(X(0), BAR, D * KM, ALTO, 'f-b0', 0) + (t > 0 ? ret(X(0), BAR, a - X(0), ALTO, 'f-b1', 0) + ret(b, BAR, X(D) - b, ALTO, 'f-b2', 0) : '');
  o += some(lugar(1).map((k) => `<rect class="f-est" style="fill:var(--cad-papel)" x="${X(k) - 1.2}" y="${BAR}" width="2.4" height="${ALTO}"/>`).join(''), lim(E.t2 * 5));
  o += seg(X(0), BAR - 4, X(0), BAR + ALTO + 4, 'f-ax') + seg(X(D), BAR - 4, X(D), BAR + ALTO + 4, 'f-ax');
  // o 300 é dos dois: sai daqui para a conta e, quando os dois se aproximam, dá lugar aos km de cada um
  const kmL = ESP + T * 1.45, some300 = 1 - lim(E.t2 * 4), w3 = larg(D, T), dx = X(D / 2) - (w3 + kmL) / 2, x3 = dx + w3 / 2; f += some(quadro(x3, KMS, D), E.a300 * (1 - lim(V.v3 * 5)) * some300);
  n += some(some(nome(dx, KMS, D), deixa(V.v3)) + nome(dx + w3 + ESP, KMS, 'km'), some300);
  // os km de cada hora, embaixo do pedaço da régua que foi andado nela; no fim, as duas horas de cada um viram uma soma
  const de = {}, MAIS = T * 1.05; [[E.k1, V1, V1 / 2, 1, 'sen', V.p1, E.c1, N.d1], [E.enc, V1, V1 * 1.5, 0, 'sen', 0, E.c1, N.d1], [E.k2, V2, D - V2 / 2, 0, 'cos', NOVE, E.c2, N.d2], [E.enc, V2, D - V2 * 1.5, 1, 'cos', 0, E.c2, N.d2]].forEach(([k, s, onde, primeiro, cor, q, r, d], i) => {
    // a soma se junta no meio do pedaço todo: 60 + 60 = 120 km
    const w = larg(s, T), meio = s === V1 ? V1 : D - V2, dir = primeiro ? 0 : 1, tudo = 2 * w + MAIS + ESP + T * 0.95 + larg(d, T) + kmL, junto = X(meio) - tudo / 2 + dir * (w + MAIS), x = mix(X(onde) - (w + kmL) / 2, junto, r); if (i % 2 === 0) de[s] = { x: x + w / 2, y: KMS, l: 'm', T }; if (k <= 0) return;
    const luz = i % 2 ? 0 : 1 - lim(q * 5); f += some(quadro(x + w / 2, KMS, s), luz * k);
    n += some(some(nome(x, KMS, s, cor, luz), s === V1 ? volta(q) : deixa(q)) + some(nome(x + w + ESP, KMS, 'km', cor), 1 - lim(r * 3)), k) + (primeiro ? some(nome(junto + w + MAIS / 2, KMS, '+', cor, 0, 'middle'), lim(r * 3 - 2)) : some(nome(x + w + ESP, KMS, `= ${d} km`, cor), lim(r * 3 - 2)));
  });
  // a conta, linha por linha: os três iguais ficam um embaixo do outro
  const W = (s) => largura(String(s), C), m = (x, y, s, op = {}) => conta(x, y, s, C, op), EQ = EX(C), F = EQ - C * 0.58, G = EQ + C * 0.58, SN = C * 0.55, wt = W('t'), M = (x, y) => ({ x, y, l: 'mao', dx: C * 0.1, T: C });
  const x90 = F - wt - 1 - W(V2) / 2, xm = x90 - W(V2) / 2 - SN, x60 = xm - SN - wt - 1 - W(V1) / 2, x150 = F - wt - 1 - W(N.junto) / 2, x300 = G + W(D) / 2, TX = ACABA(C) + (H < 300 ? 26 : 34), IT = TX + wt + C * 0.55, FX = IT + C * 1.45, IG = FX + C * 1.35, HX = IG + C * 0.5 + largura(String(N.h), TM) / 2, qd = (x, y, s) => caixa(x + C * 0.1, y, s, C);
  const l1 = [[V.p1, V1, x60, 'sen', E.n2, E.az], [NOVE, V2, x90, 'cos', E.t2, E.la]];
  // desde o começo a conta mostra o que falta: um lugar para cada carro, com o t das horas
  const vaga = lim(V.v3 * 4 - 3); l1.forEach(([q, s, x, cor]) => { n += some(m(x + W(s) / 2 + 1, L1, 't', { a: 'start', cor }), vaga) + some(`<line class="f-r" style="stroke:var(--lv-${cor});stroke-width:1.8" x1="${n1(x - W(s) / 2)}" y1="${L1 + 3}" x2="${n1(x + W(s) / 2)}" y2="${L1 + 3}"/>`, vaga * (1 - lim(q * 6 - 5))); });
  l1.forEach(([q, s, x, cor, prox, vez]) => { if (q < 1) return; const luz = 1 - lim(prox * 6), j = Math.max(luz, E.aS * vez, E.aJ * (1 - E.soma)); n += m(x, L1, s, { cor, luz: j }) + ''; f += some(qd(x, L1, s), j); });
  n += some(m(xm, L1, '+'), vaga) + some(m(EQ, L1, '='), lim(V.v3 * 4 - 3)) + (V.v3 >= 1 ? m(x300, L1, D) : ''); f += V.v3 >= 1 ? some(qd(x300, L1, D), E.a300) : '';
  n += some(some(m(x150, L2, N.junto), volta(V.v150)) + m(F, L2, 't', { a: 'end' }) + m(EQ, L2, '=') + some(m(x300, L2, D), volta(V.v300)), E.soma);
  f += some(some(qd(x150, L2, N.junto), 1 - lim(V.v150 * 5)) + some(qd(x300, L2, D), 1 - lim(V.v300 * 5)), E.aD * E.soma);
  // o "t =" e o traço se escrevem juntos, na hora em que o 300 chega em cima deles
  const chega3 = lim(V.v300 * 6 - 5); n += some(m(TX, L3 - 2, 't', { a: 'start' }) + m(IT, L3 - 2, '='), chega3) + some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.6" x1="${n1(FX - C * 0.85)}" y1="${n1(L3 - C * 0.26)}" x2="${n1(FX + C * 0.85)}" y2="${n1(L3 - C * 0.26)}"/>`, chega3) + (V.v300 >= 1 ? m(FX, L3 - C * 0.5, D) : '') + (V.v150 >= 1 ? m(FX, L3 + C * 0.5, N.junto) : '');
  n += some(m(IG, L3 - 2, '=') + conta(HX, L3 + TM * 0.12, N.h, TM, { cor: 'f' }) + conta(HX + largura(String(N.h), TM) / 2 + TM * 0.22, L3 + TM * 0.12, 'horas', TM, { cor: 'f', a: 'start' }), E.horas);
  f += (V.v300 >= 1 ? some(qd(FX, L3 - C * 0.5, D), 1 - lim(V.v150 * 6)) : '') + (V.v150 >= 1 ? some(qd(FX, L3 + C * 0.5, N.junto), 1 - lim(E.horas * 6)) : '');
  // o camaleão, e o número que a língua dele leva
  const B = pose(H, E), quem = Math.max(...['v3', 'p1', 'p2', 'q2', 'v300', 'v150'].map((x) => envolve(E[x]))), cabeca = 13 * quem; B.cabeca = cabeca;
  const b0 = boca(B), segura = { x: b0[0] + 21 * B.k, y: b0[1] + 9, l: 'm', T }, L300 = M(x300, L2), F3 = M(FX, L3 - C * 0.5), F1 = M(FX, L3 + C * 0.5), fundo = Math.min(L2 + C * 1.05, H - 1);
  // `via` = por onde a língua passa da boca até o número (os vãos entre os nomes); a ponta gruda na beirada dele, do lado de onde ela chega
  let alvo = null; const leva = (p, a, z, s, op, via = () => [], raio = 14) => { if (p <= 0 || p >= 1) return; const q = noAr(p), Tq = a.T + (z.T - a.T) * q, larga = larg(s, Tq) * mix(1, 0.78, q) + mix(7, 1.5, q); let svg = voa(q, a, z, s, op); const r = /<rect[^>]*x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"/.exec(svg), k = r ? r.slice(1).map(Number) : null, tam = q >= 1 ? z.T : a.T, pt = q >= 1 ? z : a, c = k ? [k[0] + k[2] / 2, k[1] + k[3] / 2, Math.max(k[2], larga), Math.max(k[3], Tq)] : [pt.x + (q >= 1 ? z.dx || 0 : 0), pt.y - tam * 0.34, larga, tam];
    // a caixinha cobre o número inteiro, em cima do papel: ele se lê até quando passa pela régua
    if (k) { const cx = caixaDe(c); svg = svg.replace(/<rect[^>]*\/>/, cx.replace('class="f-vez"', 'style="fill:var(--folha)"') + cx); }
    const meio = via(c), u = meio.length ? meio[meio.length - 1] : b0, dx = u[0] - c[0], dy = u[1] - c[1], e = Math.min(1, 1 / Math.max(Math.abs(dx) / (c[2] / 2 + 4), Math.abs(dy) / (c[3] / 2 + 4))); v += svg; alvo = { onde: c, pts: [b0, ...meio, [c[0] + dx * e, c[1] + dy * e]], sai: estica(p), raio }; };
  // os vãos: por cima da régua até a ponta dela; por baixo dos dois "60 km"; ao lado do "= 300"; e por baixo da 2.ª linha
  const PONTA = x90 - 10, desce = Math.min(b0[0] - 8, X(V1 * 2) - 6), BAIXO = KMS + (L1 - KMS - C * 0.72) / 2 + 2, LADO = (x300 + W(D) / 2 + TX) / 2 + 2;
  leva(E.v3, { x: x3, y: KMS, l: 'm', T }, M(x300, L1), D, { sai: [-40, 6], chega: [50, -4] }, () => [[b0[0] + 9, BAR + 8]]);
  if (E.p2 > 0 && E.p2 < 1) leva(E.p2 * SOLTA, de[V2], segura, V2, { sai: [-14, -14], chega: [6, 22] });
  else if (E.p2 >= 1 && E.q2 <= 0) { v += caixa(segura.x, segura.y, V2, T, true) + `<text class="f-t t-m t-semh t-viaja" style="font-size:${T}px" x="${n1(segura.x)}" y="${n1(segura.y)}" text-anchor="middle">${V2}</text>`; alvo = { onde: [segura.x, segura.y - 5, 20, 12], pts: [b0, [segura.x - 11 * B.k, segura.y - 5]], sai: 1 }; }
  else if (E.q2 > 0 && E.q2 < 1) leva(SAI + E.q2 * (1 - SAI), segura, M(x90, L1), V2, { por: esquinas([[segura.x, segura.y], [PONTA, segura.y], [PONTA, KMS + 8], [x90, L1]], 26) }, (c) => (c[1] > segura.y + 6 ? [[PONTA + 2, segura.y - 4]] : []));
  leva(E.p1, de[V1], M(x60, L1), V1, { por: esquinas([[de[V1].x, KMS], [x60 - 13, KMS + 1], [x60, L1]], 12) }, (c) => [[desce, BAR + 7], [desce - 2, BAIXO], [c[0] + 22, BAIXO]]);
  leva(E.v300, L300, F3, D, { sai: [30, -8], chega: [-40, -6] }, () => [[desce, KMS + 6]]);
  leva(E.v150, M(x150, L2), F1, N.junto, { por: esquinas([[x150, L2], [x150, fundo], [FX - C * 1.1, fundo], [FX, L3 + C * 0.5]], 16) }, (c) => [[desce - 4, KMS + 8], [LADO, L2 - C * 0.55], ...(c[0] < LADO ? [[LADO, L2 + C * 0.42], [c[0] + 8, L2 + C * 0.42]] : [[LADO, L3 + C * 0.42]])], 22);
  // um olho segue o número (ou o caminho); o outro fica no aluno, e os dois ficam nele enquanto ele fala parado
  const olho = [b0[0] - 13 * Z * B.k, b0[1] - 16 * Z], anda2 = Math.max(...[E.t1, E.n2, E.t2].map((x) => envolve(x))), vai = alvo ? [alvo.onde[0] - olho[0], alvo.onde[1] - olho[1]] : null, L = vai ? Math.hypot(...vai) || 1 : 1, fr = Math.sign(B.k);
  const olhar = vai ? [vai[0] / L * fr * quem, vai[1] / L * quem] : [0.75 * anda2 * (1 - E.eu), 0.1 * anda2];
  const bicho = camaleao({ ...B, olhar, longe: [0, 0.15], boca: Math.max(falando(E), alvo ? 0.9 : 0) }, alvo ? linguaPor(alvo.pts, alvo.sai, alvo.raio) : '');
  return o.replace('<!--regua-->', bicho.tras) + bicho.frente + f + n + v;
};

/** a fala dele, num balão que sai da boca e anda com ele. Quando ele se vira para pegar um número do outro lado, o balão some e volta com ele */
const PARA = [1, 1, 1, -1, -1, -1, -1, -1];
export const nota = (H, { k, pedacos, E }, { z = 1 } = {}) => {
  const { R, BAR } = medidas(H), B = pose(H, E), t = nota2(z), ar = H < 330 ? 5 : 8, fr = PARA[k], aqui = lim(B.k * fr * 1.6 - 0.5) * (k === 2 ? 1 - lim(E.p2 * 4) : 1), folga = 14, linha2 = [1, lim(E.t1 * 14 - 12.6), lim(E.n2 * 14 - 12.6), lim(E.t2 * 14 - 12.6), 1, 1, lim(E.v150 * 5 - 3.8), lim(E.c1 * 2.5 - 1)][k], m = linha.M[k], b = boca(B), alto = 0.74 * t.t1 + t.salta + 0.24 * t.t2 + 2 * ar;
  const cabe = Math.max(largura(pedacos[0].t.replace(/\.$/, ''), t.t1), largura(pedacos.slice(1).map((p) => p.t.trim()).join(' ').replace(/\.$/, ''), t.t2)) + 26 + folga, x = fr > 0 ? Math.min(b[0] + 17, 636 - cabe) : Math.max(b[0] - 17, 40 + cabe);
  return some(balao(pedacos, dito(m, E), { x, y: Math.max(R + 3, BAR - 7 - alto), boca: [b[0] + 2 * fr, b[1] - 1], antes: k && PARA[k - 1] === fr ? linha.M[k - 1].partes : null, lado: fr, ar, folga, linha2, ...t }), aqui);
};
