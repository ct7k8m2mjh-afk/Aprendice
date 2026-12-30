/**
 * O gráfico que nasce da conta: x² − 6x + 5. Primeiro, o que o maior expoente do x já conta: com 1 dá reta, com 2 dá parábola. Depois,
 * o que o dono pediu em 30/12/2026 ("Você precisa tirar o numero do grafico" e "Tem que aparecer primeiro no grafico e depois na
 * equacao ou ao mesmo tempo"): o x acende no eixo, SAI dele e viaja até cada lugar do x na conta, que só então se escreve; a conta se faz à
 * mão, um termo por vez; o ponto sobe até a altura dele, e o y se escreve no gráfico e na conta no mesmo instante. São três contas devagar
 * (0, 1 e 3) e os outros x vêm juntos. O 5 da função e o c = 5 acendem juntos. As raízes 1 e 5 vão do eixo para a fração; o meio delas
 * acende no eixo, no 3, e é de lá que o 3 sai para a fração. Nenhum número aparece do nada: a peça da viagem é `viaja`, de ferramentas.mjs.
 */
import { PA, texto, mao, some, seg, ponto, ret, plano, caminho, viaja, caixinha, deixa } from './ferramentas.mjs';
import { emLinhas } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M05.2';
export const desc = 'Parábola de x² − 6x + 5. Corta o eixo x em 1 e em 5, corta o eixo y em 5 e tem o vértice em (3, −4). O x do vértice é o meio das raízes: 1 mais 5, sobre 2, que dá 3. O eixo de simetria, tracejado, passa por ele.';
export const alturas = [360, 330, 300, 270, 240];
const B = 6, C = 5, XS = [0, 1, 2, 3, 4, 5, 6], CONTAS = [0, 1, 3], OUTROS = XS.filter((x) => !CONTAS.includes(x));
export const f = (x) => x * x - B * x + C;
const e3 = (v) => v.join(', ').replace(/, (?=[^,]*$)/, ' e ');
/** todo número escrito sai daqui: os x, os y, a passagem de cada conta (x² e 6 · x), as raízes (pela conta) e o vértice (no meio delas) */
export const numeros = () => { const r = Math.sqrt(B * B - 4 * C), raizes = [(B - r) / 2, (B + r) / 2], xv = (raizes[0] + raizes[1]) / 2; return { b: B, c: C, xs: XS, alturas: XS.map(f), quadrados: XS.map((x) => x * x), produtos: XS.map((x) => B * x), dois: 2, outros: e3(OUTROS), x0: CONTAS[0], x1: CONTAS[1], x3: CONTAS[2], y0: f(CONTAS[0]), y1: f(CONTAS[1]), y3: f(CONTAS[2]), raizes, r1: raizes[0], r5: raizes[1], zero: 0, xv, yv: f(xv) }; };
/**
 * O relógio de uma conta. `v` = a viagem do x: a conta de antes sai (LIMPA) e o x vai até os três lugares (VOO0: com o 0, um de cada
 * vez; VOO: com o 1 e o 3, também, mais depressa). `c` = a linha de baixo, um termo por vez e o resultado por último (TERMO). `r` = o
 * resultado viaja até a altura dele. `h` = a haste vai do eixo até ali e o ponto nasce. O motor segura 1,6 s com a conta pronta na tela.
 */
const LIMPA = 0.12, VOO0 = [[0.02, 0.35], [0.33, 0.67], [0.64, 1]], VOO = [[0.1, 0.42], [0.38, 0.7], [0.65, 1]];
const TERMO = { quadrado: [0, 0.18], produto: [0.41, 0.59], soma: [0.82, 1] }, JUNTOS = [0.1, 0.45]; // JUNTOS: o y no gráfico e o resultado na conta, na mesma hora
const passo = (x, em, antes) => ({ ['v' + x]: { ate: 1, em, reto: true, conta: 0.15, ...antes }, ['c' + x]: { ate: 1, em: 1.9, reto: true, conta: 0.7, depois: 'v' + x }, ['y' + x]: { ate: 1, em: 0.55, reto: true, conta: true, depois: 'c' + x } });
export const dados = ['dois', 'x0']; // o que a frase dá de saída
export const roteiro = {
  comeco: { a2: 0, nome: 0, minis: 0, reta: 0, para: 0, apaga: 0, eixos: 0, vez: 0, aX: 0, a0: 0, a1: 0, a3: 0, ...Object.fromEntries(CONTAS.flatMap((x) => ['v', 'c', 'y'].map((k) => [k + x, 0]))), c5: 0, aOutros: 0, outros: 0, mais: 0, lapis: 0, aRaiz: 0, raizes: 0, aMeio: 0, soma: 0, metade: 0, meia: 0, tres: 0, eixo: 0, vertice: 0 },
  momentos: [
    { fala: ['O maior expoente', ' é {dois}.'], luz: { a2: 1, nome: 1 } },
    { fala: ['Com 1: reta,', { com: 'para', t: ' com {dois}: parábola.' }], luz: { minis: 1 }, move: { reta: { ate: 1, em: 0.4, reto: true }, para: { ate: 1, em: 0.7, apos: 0.3, depois: 'reta', reto: true }, apaga: { ate: 1, em: 0.3, apos: -0.1, depois: 'para' } } },
    { fala: ['x = {x0}:', { com: 'y0', t: ' y = {y0}' }, { com: 'c5', t: ', o c.' }], luz: { aX: 1, vez: 1, a0: 1 }, move: { eixos: { ate: 1, em: 0.3 }, ...passo(0, 3.5, { depois: 'eixos' }), c5: { ate: 1, em: 0.3, reto: true, conta: 0.8, depois: 'y0' } } },
    { fala: ['x = {x1}:', { com: 'y1', t: ' y = {y1}.' }], luz: { aX: 1, vez: 1, a1: 1 }, move: passo(1, 2.6) },
    { fala: ['x = {x3}:', { com: 'y3', t: ' y = {y3}.' }], luz: { aX: 1, vez: 1, a3: 1 }, move: passo(3, 2.6) },
    { fala: ['Faça os outros:', { com: 'lapis', t: ' é a parábola.' }], luz: { aOutros: 1 }, move: { outros: { ate: 1, em: 1.4, reto: true, conta: 0.1 }, mais: { ate: 1, em: 0.4, reto: true, depois: 'outros' }, lapis: { ate: 1, em: 1.45, depois: 'mais', reto: true } } },
    { fala: ['Onde y = {zero}:', { com: 'raizes', t: ' as raízes.' }], luz: { aRaiz: 1 }, move: { raizes: { ate: 1, em: 0.25 } } },
    { fala: ['No meio delas:', { com: 'vertice', t: ' o vértice.' }], luz: { aRaiz: 1, aMeio: 1 }, move: { soma: { ate: 1, em: 1.9, reto: true, conta: 0.3 }, metade: { ate: 1, em: 0.3, reto: true, conta: 0.4, depois: 'soma' }, meia: { ate: 1, em: 0.7, reto: true, conta: 0.7, depois: 'metade' }, tres: { ate: 1, em: 1, reto: true, conta: 0.7, depois: 'meia' }, eixo: { ate: 1, em: 0.3, depois: 'tres', reto: true }, vertice: { ate: 1, em: 0.5, reto: true, depois: 'eixo', apos: 0.1 } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), num = (v) => String(v).replace('-', '−'), mix = (a, b, p) => a + (b - a) * p;
/** fase: quanto de `q` já andou entre a e b. macio: ritmo quase constante, que arranca e chega sem tranco */
const fase = (q, a, b) => lim((q - a) / (b - a)), macio = (p, k = 0.2) => (p < k ? p * p / (2 * k) : p > 1 - k ? 1 - k - (1 - p) * (1 - p) / (2 * k) : p - k / 2) / (1 - k);
/** o palco: a mesma escala da figura de sempre. y0 = o eixo x, L1, L2 e L3 = as linhas da pauta em que a função, a conta e a passagem sentam */
export const medidas = (H) => { const y0 = 25 + 30 * Math.round(((H - 40) * 0.56 + 8 - 25) / 30), ey = Math.min((y0 - 10) / 6.1, (H - y0 - 40) / 4), cima = (y0 - 8) / ey, L1 = y0 > 160 ? 53 : 23; return { x0: 134, ex: 62, y0, ey, cima, l: Math.sqrt(4 + Math.min(cima, 6)), L1, L2: L1 + 30, L3: L1 + 60 }; };
/** o traço de quem desenha à mão: os primeiros `p` do comprimento de uma linha, em ritmo constante. Devolve o caminho e a ponta */
const risca = (P, p, c) => { const d = P.map(([x, y], i) => (i ? Math.hypot(x - P[i - 1][0], y - P[i - 1][1]) : 0)), n1 = (v) => (Math.round(v * 10) / 10).toString(); let s = d.reduce((a, b) => a + b, 0) * p, i = 1, o = `M${n1(P[0][0])} ${n1(P[0][1])}`; while (i < P.length - 1 && s > d[i]) { o += `L${n1(P[i][0])} ${n1(P[i][1])}`; s -= d[i++]; } const t = lim(s / d[i]), z = [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)]; return { svg: caminho(`${o}L${n1(z[0])} ${n1(z[1])}`, c), ponta: z }; };
const curva = (l, X, Y, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const x = 3 - l + 2 * l * i / n; return [X(x), Y(f(x))]; });
/* a conta à mão (Caveat 28): onde cada pedaço começa. S = o meio do lugar de cada x; na linha de baixo, cada termo fica embaixo do de cima. A letra é inclinada: a tinta fica à direita do meio (TX no x, TN nos números), e é nela que o quadradinho azul se centra. x1 = os x da função; c1 = o meio do 5 dela; res = o meio do resultado (sinal: metade do que o − ocupa) */
const T = { ini: 236, x1: [258.4, 303.2, 360.8], c1: 397.9, S: [262, 311, 391], fecha: 270.5, menos: 333.4, prod: 375, mais: 404.5, igual: 442, res: 466.3, sinal: 6.3, um: 286.5 }, TX = 1.7, TN = 2.9;
const NY = 29, PO = 6.5, LAPIS = 4; // a base dos números do eixo, abaixo dele · o raio dos pontos e da ponta do lápis

export const desenho = (H, E = linha.fim) => {
  const { x0, y0, ex, ey, cima, l, L1, L2, L3 } = medidas(H), p = plano({ x0, y0, ex, ey, de: -0.9, ate: 7, baixo: -4.3, cima }), { X, Y } = p, N = numeros();
  let o = '', fundo = '', pts = '', nomes = '', voo = '';
  const v = (x) => E['v' + x], k = CONTAS.findLast((x) => x && v(x) > 0) || 0, i = CONTAS.indexOf(k), traco = risca(curva(l, X, Y), macio(E.lapis, 0.08), 'f-arco'), fim = E.lapis > 0 ? (traco.ponta[0] - X(0)) / ex : -9, rabisca = E.lapis > 0 && E.lapis < 1;
  const passou = (x) => (E.lapis > 0 ? lim((fim - x) * ex / Math.min(20, (3 + l - x) * ex * 0.9)) : 0); // 1 depois que o lápis passou por x
  // onde fica cada número do eixo: o 1 e o 5, 0,9 px para fora da curva
  const xis = (x) => (x ? X(x) + (x === N.r1 ? -0.9 : x === N.r5 ? 0.9 : 0) : X(0) - 14), noEixo = (x) => ({ x: xis(x), y: y0 + NY, l: 'n' });
  // onde fica o y de cada x que foi para a conta: ao lado, em cima ou embaixo do ponto dele. O do 0 já nasce no lugar do c
  const yDe = (x) => (x === N.xv ? { x: X(x), y: Y(N.yv) + 32, l: 'm' } : !x ? { x: X(0) - 20.5, y: Y(C) + 7, l: 'm' } : { x: X(x) + 17, y: y0 - 11, l: 'm' });
  // o quadradinho azul: no x da vez, no eixo, e em cada lugar do x na função
  CONTAS.forEach((x) => { fundo += some(caixinha(xis(x), y0 + NY), E['a' + x] * E.eixos); });
  fundo += some(T.x1.map((x) => ret(x + TX - 6.5, L1 - 19, 13, 20, 'f-vez', 5)).join(''), E.aX) + some(ret(309, L1 - 22, 12, 17, 'f-vez', 4), Math.max(E.a2, E.minis * lim(E.para * 4)));
  fundo += some(OUTROS.map((x) => caixinha(xis(x), y0 + NY)).join(''), E.aOutros) + some(N.raizes.map((x) => caixinha(xis(x), y0 + NY)).join(''), E.aMeio * (1 - E.vertice)) + some(caixinha(xis(N.xv), y0 + NY), fase(E.meia, 0.7, 1) * (1 - E.vertice));
  // os números do eixo
  const riscos = XS.slice(1).map((x) => seg(X(x), y0 - 5, X(x), y0 + 5, 'f-ax')).join('') + [-4, -3, -2, -1, 1, 2, 3, 4, 5].map((y) => seg(X(0) - (y === -1 ? 0 : 4), Y(y), X(0) + 4, Y(y), 'f-ax')).join(''), saindo = (x) => (x === k && E.vez > 0 ? Math.min(...(k ? VOO : VOO0).map((w) => deixa(fase(v(k), ...w)))) : 1) * (x === N.r1 ? deixa(fase(E.soma, 0, 0.55)) : x === N.r5 ? deixa(fase(E.soma, 0.42, 1)) : x === N.xv ? deixa(E.tres) : 1), numeracao = XS.map((x) => some(texto(xis(x), y0 + NY, num(x), { c: 'semh', solto: true }), saindo(x))).join('');
  // a haste de um x: do eixo até a altura h. Para baixo, ela passa por trás do número (some do meio dele)
  const haste = (x, h, grossa) => { const e = grossa ? 'f-r" style="stroke-width:5' : 'f-ax', a = h < 0 ? y0 + 35 : y0, b = Y(h); return Math.abs(b - y0) < 1 ? '' : h < 0 ? seg(X(x), y0, X(x), Math.min(b, y0 + 9), e) + (b > a ? seg(X(x), a, X(x), b, e) : '') : seg(X(x), y0, X(x), b, e); };
  // o ponto de cada x inteiro: a haste sobe (ou desce) até a altura dele e o ponto nasce na ponta. Dos x da conta, a haste da vez é forte
  XS.forEach((x) => {
    const j = OUTROS.indexOf(x), w = j < 0 ? fase(E['y' + x], 0, 0.6) : fase(E.outros, j * 0.24, j * 0.24 + 0.28), al = macio(w); if (!w) return;
    const alvo = f(x), h = alvo * al, tem = x === N.xv || x === 0 || N.raizes.includes(x), fica = 1 - passou(x), prox = j < 0 ? CONTAS[CONTAS.indexOf(x) + 1] : 0;
    const luz = j < 0 ? lim(w * 8) * E.vez * (prox ? 1 - fase(v(prox), 0, LIMPA) : 1) : 0;
    fundo += some(haste(x, h, false), fica) + some(haste(x, h, true), luz);
    const a0 = 38 / (Math.abs(alvo) * ey), nasce = alvo < 0 ? lim((al - a0) / (1 - a0) * 1.4) : lim(al * (alvo ? 5 : 2));
    pts += some(ponto(X(x), Y(h), 'f-A', mix(1.9, PO + 1.5 * luz, nasce)), lim(nasce * 1.7) * (tem ? 1 : fica));
  });
  // o y se escreve ao lado do ponto na mesma hora em que o resultado se escreve na conta. O do 0 fica: é o c; o do 3, até virar o vértice
  CONTAS.forEach((x) => { const op = fase(E['y' + x], ...JUNTOS); if (!op) return; const d = yDe(x), prox = CONTAS[CONTAS.indexOf(x) + 1], fica = x === N.xv ? 1 - fase(E.vertice, 0, 0.4) : x ? 1 - E.aMeio : 1; nomes += some(texto(d.x, d.y, num(f(x)), { c: 'm semh', solto: true }), op * fica); fundo += some(caixinha(d.x, d.y, num(f(x))), op * E.vez * (prox ? 1 - fase(v(prox), 0, LIMPA) : 1)); });
  // mais um ponto entre cada dois; o lápis passa e fica só a curva
  if (E.mais > 0 && E.lapis < 1) for (let x = 0.5; x < 6; x++) {
    const a = (x / 6) * 0.35, al = macio(fase(E.mais, a, a + 0.65)), fica = 1 - passou(x); if (!al || !fica) continue;
    fundo += some(seg(X(x), y0, X(x), Y(f(x) * al), 'f-ax'), fica * lim(al * 4)); pts += some(ponto(X(x), Y(f(x) * al), 'f-A', 4.5), fica * lim(al * 4));
  }
  if (E.lapis > 0) o += traco.svg;
  if (rabisca) pts += some(ponto(X(fim), Y(f(fim)), 'f-A', LAPIS), lim(E.lapis * 20) * lim((1 - E.lapis) * 20));
  // a função, à mão; logo abaixo dela, a conta do x da vez e a passagem
  nomes += mao(T.ini, L1, 'f(x) = x² − 6x +', { a: 'start', c: 'semh' }) + mao(T.c1, L1, C, { c: 'semh' });
  nomes += some(texto(315, L2, `expoente ${N.dois}`, { c: 'semh', solto: true }), E.nome);
  if (E.minis > 0) o += some(minis(), E.minis);
  if (E.vez > 0) nomes += some(conta(), E.vez);
  // o y do 0 é o + 5 da função: o 5 dela acende junto com o "c =" ao lado do 5 do gráfico
  { const d = yDe(0); fundo += some(caixinha(T.c1 + TN, L1), E.c5 * (1 - fase(v(1), 0, LIMPA))); nomes += some(texto(d.x - 11.5, d.y, 'c =', { c: 'm', a: 'end', solto: true }), E.c5); }
  // o nome da curva, ao lado dela, quando o lápis passa por ali: é o tipo do gráfico, e fica até o fim
  nomes += some(texto(X(3 + Math.sqrt(4 - 43 / ey)) + 28, y0 + 58, 'parábola', { a: 'start', solto: true }), lim((fim - 4.5) * 1.5));
  // as raízes: o y é 0. O nome fica do lado de fora da curva: por dentro passam os números
  if (E.aRaiz > 0) pts += N.raizes.map((x) => some(ponto(X(x), y0, 'f-P', mix(PO, 8, E.aRaiz)), E.aRaiz)).join('');
  nomes += some(texto(X(N.r5) - 17, y0 - 11, N.zero, { c: 'm', solto: true }), E.aRaiz * (1 - E.aMeio)); // a outra raiz: ali o y também é 0
  nomes += some(texto(X(N.r1) - 22, y0 - 9, 'raiz', { c: 'p', a: 'end', solto: true }) + texto(X(N.r5) + 22, y0 - 9, 'raiz', { c: 'p', a: 'start', solto: true }), E.raizes);
  // a metade da soma: o 1 e o 5 saem do eixo e entram na fração. No eixo, das raízes até o meio há a mesma distância: o 3 acende ali e vai para a fração
  if (E.meia > 0) fundo += some(N.raizes.map((x) => seg(X(x), y0, X(mix(x, N.xv, macio(fase(E.meia, 0, 0.75)))), y0, 'f-r" style="stroke-width:5')).join(''), lim(E.meia * 8) * (1 - E.vertice));
  { const b = H < 270 ? L3 - 14 : L3, fx = 238, cima2 = b - 17, m1 = { x: fx - 19.2, y: cima2, l: 'mao', dx: TN }, m5 = { x: fx + 19.2, y: cima2, l: 'mao', dx: TN }, m3 = { x: fx + 58, y: b, l: 'mao', dx: TN };
    // a cor entra quando o quadradinho azul sai
    const tinge = (t, c) => (E.vertice > 0 && E.vertice < 1 ? t.replace('<text ', `<text style="fill:color-mix(in srgb,var(--lv-${c}) ${Math.round(100 * E.vertice)}%,var(--cad-tinta))" `) : t);
    const chega = (q, d, s, c) => (q >= 1 ? some(caixinha(d.x + TN, d.y), 1 - E.vertice) + tinge(mao(d.x, d.y, s, { c: E.vertice >= 1 ? c + ' semh' : 'semh' }), c) : ''), q1 = fase(E.soma, 0, 0.55), q5 = fase(E.soma, 0.42, 1);
    voo += viaja(q1, noEixo(N.r1), m1, N.r1, { sai: [48, -8], chega: [0, 50] }) + viaja(q5, noEixo(N.r5), m5, N.r5, { sai: [-50, -26], chega: [10, 60] });
    nomes += chega(q1, m1, N.r1, 'sen') + chega(q5, m5, N.r5, 'sen') + some(mao(fx, cima2, '+', { c: 'semh' }), fase(E.soma, 0.6, 0.75));
    nomes += some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${fx - 28}" y1="${b - 7}" x2="${fx + 28}" y2="${b - 7}"/>` + mao(fx, b + 13, N.dois, { c: 'semh' }), E.metade);
    const abre = fase(E.tres, 0, 0.1); nomes += some(mao(fx + 36, b, '=', { a: 'start', c: 'semh' }), abre) + (E.tres >= 1 ? tinge(mao(m3.x, b, num(N.xv), { c: E.vertice >= 1 ? 'cos semh' : 'semh' }), 'cos') : ''); fundo += some(caixinha(m3.x + TN, b, num(N.xv)), abre * (1 - E.vertice));
    voo += viaja(E.tres, noEixo(N.xv), m3, N.xv); }
  if (E.eixo > 0) { const x = X(N.xv), topo = mix(y0, L1 + 11, E.eixo), pe = mix(y0, Y(N.yv), E.eixo); o += seg(x, topo, x, Math.min(pe, y0 + 12), 'f-pj') + (pe > y0 + 34 ? some(seg(x, y0 + 34, x, pe, 'f-pj'), lim((pe - y0 - 34) / 30)) : ''); }
  pts += some(ponto(X(N.xv), Y(N.yv), 'f-b2', mix(PO, 9, E.vertice)), E.vertice);
  nomes += some(texto(X(N.xv), Y(N.yv) + 32, `vértice (${num(N.xv)}, ${num(N.yv)})`, { c: 'm cos', solto: true }), fase(E.vertice, 0.45, 1)) + some(texto(X(N.xv) + 10, L2, 'eixo de simetria', { c: 'l', a: 'start', solto: true }), E.vertice);
  return some(p.eixos + riscos, E.eixos) + fundo + o + pts + some(numeracao, E.eixos) + nomes + voo;

  /** o que o expoente conta: uma reta e uma parábola, no lugar em que o gráfico vai nascer; no fim a reta apaga */
  function minis() {
    const nome = L1 + PA * Math.round((H - L1) * 0.7 / PA), topo = L1 + 34, e = (nome - 30 - topo) / 10, ax = topo + 6 * e, larg = 62 / Math.sqrt(10);
    const um = (cx, expoente, linha) => seg(cx - 78, ax, cx + 78, ax, 'f-ax') + seg(cx - 3 * larg, topo - 4, cx - 3 * larg, nome - 26, 'f-ax') + linha + texto(cx, nome, `expoente ${expoente}`, { c: 'semh', solto: true });
    const reta = E.reta > 0 ? some(risca([[200 - 74, topo + 9 * e], [200 + 66, topo + e]], E.reta, 'f-c').svg, E.reta * 8) : '', para = E.para > 0 ? risca(curva(Math.sqrt(10), (x) => 440 + (x - 3) * larg, (y) => ax - y * e, 80), E.para, 'f-arco').svg : '';
    return some(um(200, N.raizes[0], reta), 1 - 0.72 * E.apaga) + some(um(440, N.dois, para), lim(E.para * 4));
  }
  /** as duas linhas da conta do x da vez: a de cima já está escrita, com o lugar de cada x vazio, e o número chega do eixo */
  function conta() {
    const esc = (x, y, s, op = 1) => some(mao(x, y, s, { a: 'start', c: 'semh' }), op), q = v(k), voos = k ? VOO : VOO0, velha = k ? 1 - fase(q, 0, LIMPA) : 0, ant = CONTAS[i - 1];
    // a conta do 0 só se escreve quando o 0 sai do eixo (dono, 30/12: nada aparece antes na conta)
    const cheia = k ? 1 : fase(q, 0, 0.05), res = (x, op) => some(mao(T.res + (f(x) < 0 ? T.sinal : 0), L3, num(f(x)), { c: 'semh' }), op);
    let c = some(T.S.map((s) => caixinha(s + TN, L2)).join('') + esc(T.ini, L2, 'f(') + esc(T.fecha, L2, ') =') + esc(T.S[1] + 6.3, L2, '²') + esc(T.menos, L2, '− 6 ·') + esc(T.mais, L2, '+ 5'), cheia);
    T.S.forEach((s, j) => {
      const pj = fase(q, ...voos[j]);
      if (pj >= 1) c += some(mao(s, L2, k, { c: 'semh' }), cheia); else voo += viaja(pj, noEixo(k), { x: s, y: L2, l: 'mao', dx: TN }, k, { sai: [0, L3 + 27 - y0 - NY], chega: [j ? 0 : 9, 78] });
      if (k && velha) c += some(mao(s, L2, ant, { c: 'semh' }), velha);
    });
    // a linha de baixo: cada termo desce de onde saiu, e o resultado por último; a do x anterior sai antes de o novo chegar
    const baixo = (x, w, z, op) => {
      const desce = (px, t, quando, a = 'start') => { const d = fase(w, ...quando); return some(mao(px, L3 - 10 * (1 - macio(d)), t, { a, c: 'semh' }), d); };
      return some(desce(T.S[1], num(N.quadrados[x]), TERMO.quadrado, 'middle') + desce(T.menos + (N.produtos[x] < 10 ? 7 : 0), '−', TERMO.produto) + desce(T.prod, num(N.produtos[x]), TERMO.produto, 'middle') + desce(T.mais, '+ 5', TERMO.soma) + esc(T.um, L3, '=', fase(w, ...TERMO.quadrado)) + esc(T.igual, L3, '=', z) + res(x, z), op);
    };
    if (k && velha) c += baixo(ant, 1, 1, velha);
    if (E['c' + k]) c += baixo(k, E['c' + k], fase(E['y' + k], ...JUNTOS), cheia);
    // o quadradinho azul acende em volta do resultado na mesma hora em que acende em volta do y, no gráfico
    const azul = (x, op) => some(caixinha(T.res + (f(x) < 0 ? T.sinal : 0) + TN, L3, num(f(x))), op * E.vez); fundo += azul(k, fase(E['y' + k], ...JUNTOS)); if (k && velha) fundo += azul(ant, velha);
    return c;
  }
};

/**
 * A frase ao lado do que muda: em cima, ao lado da função; nas três contas, embaixo do eixo, com a seta no x da vez; depois, à direita da
 * curva, embaixo do nome dela, na cor da raiz e do vértice.
 */
export const nota = (H, { k: m, pedacos: p }, { z = 1 } = {}) => {
  const min = Math.min(34, 26.2 / z), t1 = Math.max(28, min), t2 = Math.max(33, min), { x0, ex, y0, L1 } = medidas(H), vez = CONTAS[m - 2], X = x0 + vez * ex + (vez ? 0 : -14), alto = L1 > 40;
  const [x, y] = m < 2 ? [alto || !m ? 444 : 511, Math.max(28, L1 - 14)] : m < 5 ? [492, y0 + 82] : [458, y0 + 98], alvo = m === 0 ? alto && [323, L1 - 20] : m > 1 && m < 5 ? [X + 12, y0 + NY + 8] : null;
  return emLinhas([[p[0]], p.slice(1)], { x, y, cor: m === 6 ? 'sen' : m === 7 ? 'cos' : '', alvo, meio: m === 0 ? [390, L1 - 40] : alvo && [X + 40, y + 2], lado: 'esq', t1, t2, salta: 34 });
};
