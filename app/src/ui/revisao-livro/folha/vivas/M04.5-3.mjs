/**
 * Dois carros vão um ao encontro do outro: 300 km, a 60 e a 90 km/h. A frente do carro é o lugar dele: a faixa dos 300 km, embaixo da
 * estrada, está na mesma escala e se pinta até onde cada carro chegou. O ponteiro grande do relógio dá uma volta por hora. Primeiro eles se
 * encontram; depois a equação do Exemplo da página é montada e resolvida, linha por linha, com os números que saem do desenho, e fica na
 * tela até o fim: 60t + 90t = 300, 150t = 300, t = 300 sobre 150 = 2 h (dono, 30/12/2026: "Eu quero que ensine a equeacao e a resolucao").
 * O carro anda como na rua: arranca devagar, acelera, mantém a velocidade e freia, com a frente baixando e a luz de freio acesa; a roda gira
 * na medida do que ele anda. O relógio e a faixa andam pelo mesmo tempo, e por isso cada carro está sempre no km do problema.
 * O DESENHO é ilustração 2D: carros, rodas, cidades, árvores, morros e relógio são peças de ilustracoes/cenas/carros/. Cada carro vai na
 * sua pista (o azul na de cá, o laranja na de lá): quando se encontram, um passa pelo outro, não batem.
 */
import { some, seg, ret, deixa } from './ferramentas.mjs';
import { letras, nota2, rot, conta, caixa, anda as voa } from './escala.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, largura } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M04.5-3';
export const desc = 'Estrada de 300 km entre duas cidades. Um carro azul sai da esquerda a 60 km/h e um laranja sai da direita a 90 km/h. Eles se encontram em 2 horas. A conta: em t horas, 60t mais 90t é igual a 300; 150t é igual a 300; t é 300 sobre 150, que dá 2 horas. O azul andou 120 km e o laranja, 180 km.';
export const alturas = [330, 300, 270];
export const pecas = ['azul-2', 'laranja-2', 'roda', 'casas', 'predios', 'arvore', 'morro', 'relogio'].map((x) => 'carros/' + x);
const V1 = 60, V2 = 90, D = 300;
/** onde está a frente de cada carro depois de t horas, em km a partir da esquerda */
export const lugar = (t) => [V1 * t, D - V2 * t];
export const numeros = () => { const junto = V1 + V2, h = D / junto; return { D, v1: V1, v2: V2, um: 1, junto, h, d1: V1 * h, d2: V2 * h }; };
export const dados = ['D', 'v1', 'v2'];
const N = numeros(), lim = (x) => Math.max(0, Math.min(1, x)), mix = (a, b, p) => a + (b - a) * p, n1 = (x) => (Math.round(x * 10) / 10).toString();

/** o palco: 1,5 px por km. R = o pé da estrada, BAR = o alto da faixa dos 300 km, KMS = a base dos km de cada um, L1 e L2 = as linhas da equação, à esquerda; L3 = a do resultado, à direita e maior */
export const KM = 1.5, X0 = 114, X = (km) => X0 + km * KM, ALTO = 12;
export const medidas = (H) => { const R = H >= 330 ? 172 : H >= 300 ? 158 : 134, K = R + (H >= 330 ? 38 : 39), [a, b, c] = H >= 330 ? [38, 80, 82] : H >= 300 ? [34, 77, 79] : [32, 72, 74]; return { R, CA: R - 5, LA: R - 20, BAR: R + 9, KMS: K, L1: K + a, L2: K + b, L3: K + c }; };
/** largura dos números e nomes (Inter Tight 700), por px de letra: para o número de um nome sair do lugar exato dele */
const L21 = { 0: 0.6553, 1: 0.3994, 2: 0.5972, 3: 0.627, 5: 0.6138, 6: 0.6299, 8: 0.6313, 9: 0.6299 }, larg = (s, T) => [...String(s)].reduce((w, q) => w + L21[q] * T, 0);
/** os iguais da equação ficam em EX, um embaixo do outro; ACABA = onde ela termina */
const EX = (C) => 114 + C * 4.1, ACABA = (C) => EX(C) + C * 2.1;

const VOLTA = { reto: true, conta: 0.3 };
export const roteiro = {
  comeco: { a300: 0, aV: 0, aH: 0, t1: 0, k1: 0, k2: 0, aK1: 0, aK2: 0, t2: 0, enc: 0, aS: 0, p1: 0, p2: 0, v3: 0, aJ: 0, soma: 0, junta: 0, aD: 0, v300: 0, v150: 0, tig: 0, horas: 0, m1: 0, h1: 0, c1: 0, m2: 0, h2: 0, c2: 0 },
  momentos: [
    { fala: ['Entre as cidades:', ' {D} km.'], luz: { a300: 1 } },
    { fala: ['Uma hora:', { com: 'k1', t: ' {v1} e {v2} km.' }], luz: { aV: 1 }, move: { t1: { ate: 1, em: 2.6, ...VOLTA }, k1: { ate: 1, em: 0.4, depois: 't1' }, k2: { ate: 1, em: 0.4, depois: 'k1', conta: 0.6 } } },
    { fala: ['Mais uma hora:', { com: 'enc', t: ' eles se encontram.' }], luz: { aH: 1 }, move: { t2: { ate: 1, em: 2.6, ...VOLTA }, enc: { ate: 1, em: 0.4, depois: 't2', conta: 0.8 } } },
    { fala: ['Em t horas:', { com: 'v3', t: ' juntos, {D} km.' }], luz: { aS: 1 }, move: { p1: { ate: 1, em: 0.9, reto: true, conta: 0.3 }, p2: { ate: 1, em: 1.1, reto: true, conta: 0.3, depois: 'p1' }, v3: { ate: 1, em: 0.9, reto: true, conta: 0.6, depois: 'p2' } } },
    { fala: ['Junte os dois:', { com: 'junta', t: ' {junto}t = {D}.' }], luz: { aJ: 1 }, move: { soma: { ate: 1, em: 0.6 }, junta: { ate: 1, em: 0.3, depois: 'soma', conta: true } } },
    { fala: ['Divida por {junto}:', { com: 'horas', t: ' {h} horas.' }], luz: { aD: 1 }, move: { v300: { ate: 1, em: 0.8, reto: true, conta: 0.2 }, tig: { ate: 1, em: 0.35, depois: 'v300' }, v150: { ate: 1, em: 1, reto: true, conta: 0.4, depois: 'tig' }, horas: { ate: 1, em: 0.45, depois: 'v150', conta: true } } },
    { fala: ['Carro azul:', { com: 'c1', t: ' {d1} km.' }], luz: { aK1: 1 }, move: { m1: { ate: 1, em: 0.5 }, h1: { ate: 1, em: 1.5, reto: true, conta: 0.4, depois: 'm1' }, c1: { ate: 1, em: 0.4, depois: 'h1', conta: true } } },
    { fala: ['Carro laranja:', { com: 'c2', t: ' {d2} km.' }], luz: { aK2: 1 }, move: { m2: { ate: 1, em: 0.5 }, h2: { ate: 1, em: 1.3, reto: true, conta: 0.4, depois: 'm2' }, c2: { ate: 1, em: 0.4, depois: 'h2', conta: true } } },
  ],
};
export const linha = monta(roteiro, numeros);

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
const RX = 490, RY = (H) => (H < 300 ? 58 : 66);

export const desenho = (H, E = linha.fim) => {
  const { R, CA, LA, BAR, KMS, L1, L2, L3 } = medidas(H), { R: T, C, M: TM } = letras(H), ESP = T * 0.2, t = anda(E.t1) + anda(E.t2), pe = E.t2 > 0 ? E.t2 : E.t1, [a, b] = lugar(t).map(X), CH = R - 31;
  let f = '', o = '', n = '', v = '';
  const nome = (x, y, s, cor = '', luz = 0, a = 'start') => rot(x, y, s, T, { a, cor, luz }), quadro = (x, y, s) => caixa(x, y, s, T, true);
  // a paisagem: morros, árvores e as duas cidades
  const p = (q, x, w, h, px, py) => { o += ilustra('carros/' + q, { x, y: CH + 1.5, w, h, px, py }); };
  p('morro', 176, 180, 51, 0.0111, 0.9608); p('morro', 366, 180, 51, 0.0111, 0.9608); p('arvore', 172, 30, 37.33, 0.5, 0.9464); p('arvore', 360, 30, 37.33, 0.5, 0.9464); p('arvore', 534, 30, 37.33, 0.5, 0.9464);
  p('casas', 28, 116, 43.67, 0.0172, 0.9542); p('predios', 549, 92, 75.67, 0.0217, 0.9736);
  // a estrada, com uma pista para cada carro
  o += `<rect class="f-est" style="fill:#5B616B;stroke:#3A2C24;stroke-width:1.2" x="26" y="${n1(CH)}" width="612" height="31" rx="3"/>` + Array.from({ length: 17 }, (_, i) => `<rect class="f-est" style="fill:#F6EFD9" x="${38 + i * 36}" y="${n1(R - 16.5)}" width="18" height="2.2" rx="1"/>`).join('');
  o += carro('laranja', b, LA, t * V2 * KM, pe) + carro('azul', a, CA, t * V1 * KM, pe);
  // as velocidades, em cima da cidade de onde cada um saiu
  [[V1, 86, CH - 48, 'sen'], [V2, 595, CH - 80, 'cos']].forEach(([s, meio, y, cor]) => { const w = larg(s, T), x = meio - (w + ESP + T * 2.2) / 2; f += some(quadro(x + w / 2, y, s), E.aV); n += nome(x, y, s, cor, E.aV) + nome(x + w + ESP, y, 'km/h', cor); });
  // o relógio e as horas que já passaram
  o += relogio(RX, RY(H), t);
  const hx = RX - 33 - T, hy = RY(H) - 19, meioH = T * 0.3; f += some(quadro(hx, hy, N.h), E.horas * (1 - E.c2)) + some(quadro(hx, hy, N.um), E.aH * (1 - lim(E.t2 * 6)));
  n += some(nome(hx, hy, N.um, '', 0, 'middle'), E.k1 * (1 - lim(E.t2 * 6))) + some(some(nome(hx, hy, N.h, '', 0, 'middle'), deixa(E.h1) * deixa(E.h2)), E.enc) + some(nome(hx + meioH + ESP * 0.6, hy, 'h'), E.k1 * Math.max(1 - lim(E.t2 * 6), E.enc));
  // a faixa dos 300 km: pintada até a frente de cada carro; um corte marca onde acabou a 1.ª hora
  o += ret(X(0), BAR, D * KM, ALTO, 'f-b0', 0) + (t > 0 ? ret(X(0), BAR, a - X(0), ALTO, 'f-b1', 0) + ret(b, BAR, X(D) - b, ALTO, 'f-b2', 0) : '');
  o += some(lugar(1).map((k) => `<rect class="f-est" style="fill:var(--cad-papel)" x="${X(k) - 1.2}" y="${BAR}" width="2.4" height="${ALTO}"/>`).join(''), lim(E.t2 * 5));
  o += seg(X(0), BAR - 4, X(0), BAR + ALTO + 4, 'f-ax') + seg(X(D), BAR - 4, X(D), BAR + ALTO + 4, 'f-ax');
  // na hora das contas de cada carro, o 300 já está na conta: a linha fica só para elas
  const km = ESP + T * 1.45, some300 = 1 - lim(E.m1 * 2), w3 = larg(D, T), dx = X(D / 2) - (w3 + km) / 2, x3 = dx + w3 / 2; f += some(quadro(x3, KMS, D), Math.max(E.a300, E.aS * (1 - lim(E.v3 * 5))));
  n += some(nome(dx, KMS, D), deixa(E.v3) * some300) + some(nome(dx + w3 + ESP, KMS, 'km'), some300);
  // os km de cada um: os de 1 hora, que depois viram a conta das 2 horas
  const alvoH = {}, de = {};
  [[E.k1, V1, V1 / 2, V1 * N.h / 2, 'sen', E.p1, E.m1, E.h1, E.c1, N.d1, E.aK1, 1], [E.k2, V2, D - V2 / 2, D - V2 * N.h / 2, 'cos', E.p2, E.m2, E.h2, E.c2, N.d2, E.aK2, 2]].forEach(([k, s, km1, km2, cor, q, m, h, r, d, luz, i]) => {
    const w = larg(s, T), x = mix(X(km1) - (w + km) / 2, X(km2) - T * 3.9, m), z = x + w + T * 1.05; de[i] = { x: x + w / 2, y: KMS, l: 'm', T }; alvoH[i] = { x: z, y: KMS, l: 'm', T };
    if (k <= 0) return; f += some(quadro(x + w / 2, KMS, s), Math.min(k, Math.max(luz * (1 - r), E.aS * (1 - lim(q * 5))))) + (h >= 1 ? some(quadro(z, KMS, N.h), 1 - r) : '');
    n += some(some(nome(x, KMS, s, cor, Math.max(luz * (1 - r), E.aS)), deixa(q)) + some(nome(x + w + ESP, KMS, 'km', cor), 1 - lim(m * 3)) + some(nome(x + w + T * 0.38, KMS, '·', cor, 0, 'middle'), lim(h * 5 - 1)) + (h >= 1 ? nome(z, KMS, N.h, cor, 1 - r, 'middle') : '') + some(nome(z + T * 0.55, KMS, `= ${d} km`, cor), r), k);
  });
  // a conta, linha por linha: os três iguais ficam um embaixo do outro
  const W = (s) => largura(String(s), C), m = (x, y, s, op = {}) => conta(x, y, s, C, op), EQ = EX(C), F = EQ - C * 0.58, G = EQ + C * 0.58, SN = C * 0.55, wt = W('t'), M = (x, y) => ({ x, y, l: 'mao', dx: C * 0.1, T: C });
  const x90 = F - wt - 1 - W(V2) / 2, xm = x90 - W(V2) / 2 - SN, x60 = xm - SN - wt - 1 - W(V1) / 2, x150 = F - wt - 1 - W(N.junto) / 2, x300 = G + W(D) / 2, TX = ACABA(C) + (H < 300 ? 26 : 34), IT = TX + wt + C * 0.55, FX = IT + C * 1.45, IG = FX + C * 1.35, HX = IG + C * 0.5 + largura(String(N.h), TM) / 2, qd = (x, y, s) => caixa(x + C * 0.1, y, s, C);
  const l1 = [[E.p1, V1, x60, 'sen', E.p2], [E.p2, V2, x90, 'cos', E.v3]];
  l1.forEach(([q, s, x, cor, prox], i) => { if (q < 1) return; const luz = 1 - lim(prox * 6), j = Math.max(luz, E.aJ * (1 - E.soma)); n += m(x, L1, s, { cor, luz: j }) + some(m(x + W(s) / 2 + 1, L1, 't', { a: 'start', cor }), i ? lim(E.v3 * 6) : lim(E.p2 * 6)); f += some(qd(x, L1, s), j); });
  n += some(m(xm, L1, '+'), lim(E.p2 * 6)) + some(m(EQ, L1, '='), lim(E.v3 * 6)) + (E.v3 >= 1 ? m(x300, L1, D) : ''); f += E.v3 >= 1 ? some(qd(x300, L1, D), 1 - lim(Math.max(E.aJ, E.soma) * 4)) : '';
  n += some(some(m(x150, L2, N.junto), deixa(E.v150)) + m(F, L2, 't', { a: 'end' }) + m(EQ, L2, '=') + some(m(x300, L2, D), deixa(E.v300)), E.soma);
  f += some(some(qd(x150, L2, N.junto), 1 - lim(E.v150 * 5)) + some(qd(x300, L2, D), 1 - lim(E.v300 * 5)), E.aD * E.soma);
  n += some(m(TX, L3 - 2, 't', { a: 'start' }) + m(IT, L3 - 2, '='), E.tig) + some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.6" x1="${n1(FX - C * 0.85)}" y1="${n1(L3 - C * 0.26)}" x2="${n1(FX + C * 0.85)}" y2="${n1(L3 - C * 0.26)}"/>`, lim(E.v300 * 5 - 1)) + (E.v300 >= 1 ? m(FX, L3 - C * 0.5, D) : '') + (E.v150 >= 1 ? m(FX, L3 + C * 0.5, N.junto) : '');
  n += some(m(IG, L3 - 2, '=') + conta(HX, L3 + TM * 0.12, N.h, TM, { cor: 'f' }) + conta(HX + largura(String(N.h), TM) / 2 + TM * 0.22, L3 + TM * 0.12, 'horas', TM, { cor: 'f', a: 'start' }), E.horas);
  f += (E.v300 >= 1 ? some(qd(FX, L3 - C * 0.5, D), 1 - lim(E.v150 * 6)) : '') + (E.v150 >= 1 ? some(qd(FX, L3 + C * 0.5, N.junto), 1 - lim(E.horas * 6)) : '');
  // quem está a caminho
  v += voa(E.p1, de[1], M(x60, L1), V1) + voa(E.p2, de[2], M(x90, L1), V2, { sai: [-20, 18], chega: [120, KMS + 18 - L1] }) + voa(E.v3, { x: x3, y: KMS, l: 'm', T }, M(x300, L1), D, { sai: [-50, 2], chega: [14, -18] });
  v += voa(E.v300, M(x300, L2), M(FX, L3 - C * 0.5), D, { sai: [40, -10], chega: [-40, -4] }) + voa(E.v150, M(x150, L2), M(FX, L3 + C * 0.5), N.junto, { sai: [-30, C * 1.3], chega: [-90, Math.min(L2 + C * 1.1, H - 4) - L3 - C * 0.5] });
  const daH = { x: hx, y: hy, l: 'm', T }; v += voa(E.h1, daH, alvoH[1], N.h, { sai: [-40, 90], chega: [90, -60] }) + voa(E.h2, daH, alvoH[2], N.h, { sai: [0, 60], chega: [0, -40] });
  return o + f + n + v;
};

/** a frase à mão: ao lado do que muda no desenho, e depois ao lado da linha da conta que está sendo escrita */
export const frase = 'lado';
export const nota = (H, { k, pedacos, E }, _estilo = frase, { z = 1 } = {}) => {
  const { LA, CA, R, KMS, L1, L2, L3 } = medidas(H), [a, b] = lugar(anda(E.t1) + anda(E.t2)).map(X), t = nota2(z), alto = 22, fim = alto + t.salta + 8, cor = ['', '', '', '', '', '', 'sen', 'cos'][k];
  // a seta passa por cima dos morros: um fio da cor da folha por baixo dela, para se ver no claro e no escuro
  const aura = (svg) => svg.replace(/<path class="f-traco"[^>]* d="([^"]*)"\/>/g, (r, d) => `<path class="f-traco" style="stroke:var(--cad-papel);stroke-width:6.5" d="${d}"/>`) + (svg.match(/<path class="f-traco"[^>]*>/g) || []).join('');
  const la = (x, y, seta, depois = false) => aura(aoLado(pedacos, { x, y, cor, seta, depois, ...t }));
  if (k === 0) return la(268, alto, [[312, fim], [318, fim + 20], [334, R - 36]]);
  if (k === 1) return la(250, alto, [[250 + largura('Uma hora:', t.t1) + 9, alto - 6], [400, alto - 6], [RX - 62, RY(H) - 28]]);
  if (k === 2) return la(230, alto, [[300, fim], [304, fim + 14], [X(V1 * N.h) - 2, LA - 46]], true);
  // ao lado da conta: a seta curta aponta a linha
  const { C, M: TM } = letras(H), x = ACABA(C) + 50;
  if (k === 3) return la(x, KMS + (H < 330 ? 40 : 42), [[x - 8, KMS + 36], [x - 20, KMS + 34], [x - 34, L1 - 5]], true);
  if (k === 4) return la(x, L2 - 6, [[x - 8, L2 - 12], [x - 20, L2 - 14], [x - 34, L2 - 9]]);
  if (k === 5) { const u = ACABA(C) + 34 + C * 3.9; return la(u, KMS + (H < 300 ? 22 : H < 330 ? 25 : 27), [[u - 8, KMS + 21], [u - 22, KMS + 20], [u - 34, L3 - C * 1.25]]); }
  if (k === 7) return la(290, alto, [[340, fim], [350, fim + 8], [b + 34, LA - 42]]);
  return la(180, alto, [[208, fim], [202, fim + 14], [a - 42, CA - 40]]);
};
