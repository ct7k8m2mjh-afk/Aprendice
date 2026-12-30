/**
 * O gráfico que nasce da conta: x² − 6x + 5. Primeiro, o que o maior expoente do x já conta: com 1 dá reta, com 2 dá parábola. Depois
 * cada x entra no lugar do x da função, a conta dá o y, o y vira um ponto, e os pontos são a parábola. O azul claro marca sempre a
 * mesma coisa: o número da vez. Ritmo (dono, 29/12/2026): o que só se move é rápido; a conta se escreve como na lousa, da esquerda
 * para a direita, um termo por vez, e fica pronta na tela, parada, 2 s ou mais antes de o x trocar.
 */
import { PA, texto, mao, some, seg, ponto, ret, plano, caminho } from './ferramentas.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M05.2';
export const desc = 'Parábola de x² − 6x + 5. Corta o eixo x em 1 e em 5, corta o eixo y em 5 e tem o vértice em (3, −4). O x do vértice é o meio das raízes: 1 mais 5, sobre 2, que dá 3. O eixo de simetria, tracejado, passa por ele.';
export const alturas = [360, 330, 300, 270, 240];
const B = 6, C = 5, XS = [0, 1, 2, 3, 4, 5, 6];
export const f = (x) => x * x - B * x + C;
const e3 = (v) => v.join(', ').replace(/, (?=[^,]*$)/, ' e ');
/** todo número escrito sai daqui: os x, os y, a passagem de cada conta (x² e 6 · x), as raízes (pela conta) e o vértice (no meio delas) */
export const numeros = () => { const r = Math.sqrt(B * B - 4 * C), raizes = [(B - r) / 2, (B + r) / 2], xv = (raizes[0] + raizes[1]) / 2; return { b: B, c: C, xs: XS, alturas: XS.map(f), quadrados: XS.map((x) => x * x), produtos: XS.map((x) => B * x), dois: 2, antes: e3(XS.filter((x) => x && x <= xv)), depois: e3(XS.filter((x) => x > xv)), y0: f(0), raizes, zero: 0, xv, yv: f(xv) }; };
/**
 * O relógio da conta, em segundos. De 0 a 3: `t` troca o x (e a conta com o número novo fica um instante sozinha), `c` escreve a linha
 * de baixo, um termo de cada vez e o resultado por último, e `h` levanta a haste. De 4 a 6 a conta é uma linha só: primeiro ela, depois
 * o resultado. O motor segura 1,6 s entre a conta pronta e a haste; com o ponto no lugar, a conta ainda fica quase meio segundo (LIGA), para
 * se ver que o resultado dela é a altura do ponto. No 0, a linha se escreve inteira, da esquerda para a direita (ESCREVE).
 */
const TERMO = { quadrado: [0, 0.22], produto: [0.45, 0.67], soma: [0.9, 1.12], conta: [1.38, 1.6] }, PASSA = 1.6, UMA = { linha: [0, 0.25], conta: [0.55, 0.8] }, SOLTA = 0.8, LIGA = 0.45;
const ESCREVE = [0, 0.11, 0.24, 0.4, 0.54, 0.66, 0.78], LETRA = 0.22; // f( · 0 · ) = · 0² · − 6 · · 0 · + 5
const passo = (x, o, c, antes) => ({ ['t' + x]: { ate: 1, reto: true, ...o, ...antes }, ['c' + x]: { ate: 1, em: c, reto: true, conta: true, depois: 't' + x }, ['h' + x]: { ate: 1, em: Math.abs(f(x)) > 4 ? 0.35 : 0.3, reto: true, depois: 'c' + x } });
const tres = (de, o, c, apos) => Object.assign({}, ...[0, 1, 2].map((i) => passo(de + i, o, c, i ? { depois: 'h' + (de + i - 1), apos } : {})));
export const dados = ['dois', 'zero']; // "troque o x por 0": é a ordem, não o resultado
export const roteiro = {
  comeco: { a2: 0, nome: 0, minis: 0, reta: 0, para: 0, apaga: 0, eixos: 0, janela: 0, escrita: 0, lista: 0, aX: 0, aMeio: 0, t0: 0, ...Object.fromEntries(XS.flatMap((x) => [['t' + x, 0], ['c' + x, 0], ['h' + x, 0]])), cai: 0, sobe: 0, mais: 0, lapis: 0, aRaiz: 0, raizes: 0, meio: 0, soma: 0, tres: 0, eixo: 0, vertice: 0 },
  momentos: [
    { fala: 'O maior expoente do x é {dois}.', luz: { a2: 1, nome: 1 } },
    { fala: ['Expoente 1 dá reta,', { com: 'para', t: ' e {dois} dá parábola.' }], luz: { minis: 1 }, move: { reta: { ate: 1, em: 0.4, reto: true }, para: { ate: 1, em: 0.7, apos: 0.3, depois: 'reta', reto: true }, apaga: { ate: 1, em: 0.3, apos: -0.1, depois: 'para' } } },
    { fala: ['Troque o x por {zero}:', { com: 'h0', t: ' o y dá {y0}.' }], luz: { aX: 1, janela: 1, escrita: 1 }, move: { eixos: { ate: 1, em: 0.3 }, ...passo(0, { em: 0.95, conta: 0.45 }, PASSA, { depois: 'eixos', apos: 0.05 }) } },
    { fala: ['Com 1', { com: 't2', t: ', 2' }, { com: 't3', t: ' e 3,' }, { com: 'cai', t: ' o y desce.' }], luz: { janela: 1, escrita: 1 }, move: { ...tres(1, { em: 0.35, conta: 0.45 }, PASSA, LIGA), cai: { ate: 1, em: 0.3, depois: 'h3', reto: true } } },
    { fala: ['Com 4', { com: 't5', t: ', 5' }, { com: 't6', t: ' e 6,' }, { com: 'sobe', t: ' volta a subir.' }], luz: { janela: 1, lista: 1 }, sai: ['cai'], move: { ...tres(4, { em: 0.25 }, SOLTA, 0.1), sobe: { ate: 1, em: 0.4, depois: 'h6', reto: true } } },
    { fala: ['Ligue os pontos:', { com: 'lapis', t: ' é uma **parábola**.' }], sai: ['sobe'], move: { mais: { ate: 1, em: 0.4, reto: true }, lapis: { ate: 1, em: 1.45, depois: 'mais', reto: true }, a2: { ate: 1, em: 0.25, depois: 'mais' } } },
    { fala: ['Onde o y é {zero},', { com: 'raizes', t: ' estão as [sen:raízes].' }], luz: { aRaiz: 1 }, sai: ['a2'], move: { raizes: { ate: 1, em: 0.25 } } },
    { fala: ['No meio delas', { com: 'vertice', t: ' fica o x do [cos:vértice].' }], luz: { aRaiz: 1, aMeio: 1 }, move: { meio: { ate: 1, em: 0.4 }, soma: { ate: 1, em: 0.7, depois: 'meio', apos: 0.05, reto: true, conta: 0.4 }, tres: { ate: 1, em: 0.25, depois: 'soma', conta: true },
      aMeio: { ate: 0, em: 0.25, depois: 'tres' }, eixo: { ate: 1, em: 0.3, depois: 'tres', reto: true }, vertice: { ate: 1, em: 0.3, depois: 'eixo', apos: -0.1 } } },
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

/* a conta à mão (Caveat 28): onde cada pedaço começa. Na passagem, o x² fica embaixo do x², o 6 · x embaixo do 6 · x (`prod` é o meio dele) e o + 5 embaixo do + 5. x1 e S = o meio do lugar de cada x e de cada número. A letra é inclinada: a tinta fica à direita desse meio (TX no x, TN nos números), e é nela que a janela azul se centra */
const T = { ini: 236, x1: [258.4, 303.2, 360.8], S: [262, 311, 391], fecha: 270.5, menos: 333.4, prod: 375, mais: 404.5, igual: 442, res: 460, sinal: 286.5 }, TX = 1.7, TN = 2.9;
const NY = 29, PO = 6.5, LAPIS = 4; // a base dos números do eixo, abaixo dele · o raio dos pontos e da ponta do lápis
const janela = (x, y, w = 19, h = 25) => ret(x - w / 2, y - 20, w, h, 'f-vez', 5);

export const desenho = (H, E = linha.fim) => {
  const { x0, y0, ex, ey, cima, l, L1, L2, L3 } = medidas(H), p = plano({ x0, y0, ex, ey, de: -0.9, ate: 7, baixo: -4.3, cima }), { X, Y } = p, N = numeros();
  let o = '', fundo = '', pts = '', nomes = '';
  const J = E.janela, t = (x) => E['t' + x], k = XS.findLast((x) => x && t(x) > 0) || 0, traco = risca(curva(l, X, Y), macio(E.lapis, 0.08), 'f-arco'), fim = E.lapis > 0 ? (traco.ponta[0] - X(0)) / ex : -9, rabisca = E.lapis > 0 && E.lapis < 1;
  const passou = (x) => (E.lapis > 0 ? lim((fim - x) * ex / Math.min(20, (3 + l - x) * ex * 0.9)) : 0); // 1 depois que o lápis passou por x
  // a janela azul do x da vez: no eixo (vai de número em número) e nas letras x da função. O 1 e o 5 ficam 0,9 px para fora da curva
  const xis = (x) => (x ? X(x) + (N.raizes.indexOf(x) === 0 ? -0.9 : N.raizes.includes(x) ? 0.9 : 0) : X(0) - 14), jx = k ? mix(xis(k - 1), xis(k), macio(t(k))) : xis(0);
  fundo += some(janela(jx, y0 + NY + 1.5, 21, 24), J * E.eixos) + some(T.x1.map((x) => janela(x + TX, L1 + 1, 13, 20)).join(''), E.aX) + some(ret(309, L1 - 22, 12, 17, 'f-vez', 4), Math.max(E.a2, E.minis * lim(E.para * 4)));
  fundo += some(N.raizes.map((x) => ret(xis(x) - 10.5, y0 + NY - 18.5, 21, 24, 'f-tri', 5)).join(''), E.aMeio) + some(janela(X(N.xv), y0 + NY + 1.5, 21, 24), E.aMeio * E.tres);
  // os números do eixo; os das raízes ficam azuis no lugar em que já estavam
  const riscos = XS.slice(1).map((x) => seg(X(x), y0 - 5, X(x), y0 + 5, 'f-ax')).join('');
  const numeracao = XS.map((x) => { const r = N.raizes.includes(x) ? E.raizes : 0; return r > 0.01 && r < 0.999 ? `<text class="f-t t-semh" style="fill:color-mix(in srgb,var(--lv-p) ${Math.round(100 * r)}%,var(--tinta))" x="${xis(x)}" y="${y0 + NY}" text-anchor="middle">${x}</text>` : texto(xis(x), y0 + NY, num(x), { c: r ? 'semh p' : 'semh', solto: true }); }).join('');
  // a haste de um x: do eixo até a altura h. Para baixo, ela passa por trás do número (some do meio dele)
  const haste = (x, h, grossa, numero) => { const e = grossa ? 'f-r" style="stroke-width:5' : 'f-ax', a = numero && h < 0 ? y0 + 35 : y0, b = Y(h); return Math.abs(b - y0) < 1 ? '' : numero && h < 0 ? seg(X(x), y0, X(x), Math.min(b, y0 + 9), e) + (b > a ? seg(X(x), a, X(x), b, e) : '') : seg(X(x), y0, X(x), b, e); };
  // os x inteiros: altura, ponto e valor. A haste da vez é forte até a conta seguinte começar; do outro lado do 3 a gêmea acende junto
  XS.forEach((x) => {
    const w = E['h' + x], al = macio(w); if (!w) return;
    const alvo = f(x), h = alvo * al, tem = x === 3 || x === 0 || N.raizes.includes(x), fica = 1 - passou(x);
    // a queda inteira acende do 0 ao 3; a subida, aos pares, do meio para fora
    const d = Math.abs(x - 3), juntas = Math.max(x <= 3 ? fase(E.cai, x * 0.2, x * 0.2 + 0.4) : 0, fase(E.sobe, d * 0.2, d * 0.2 + 0.4));
    const forte = (y) => (y === k ? (y ? 1 : lim(w * 8)) : y === k - 1 ? 1 - fase(E['c' + k], 0, k > 3 ? 0.3 : 0.15) : 0), luz = Math.max(juntas, forte(x), x < 3 ? forte(6 - x) * E['h' + (6 - x)] : 0);
    fundo += some(haste(x, h, false, x > 0), fica) + some(haste(x, h, true, x > 0), luz * J);
    const a0 = 38 / (Math.abs(alvo) * ey), nasce = alvo < 0 ? lim((al - a0) / (1 - a0) * 1.4) : lim(al * (alvo ? 5 : 2));
    pts += some(ponto(X(x), Y(h), 'f-A', mix(1.9, PO + 1.5 * luz * J, nasce)), lim(nasce * 1.7) * (tem ? 1 : fica)); // nasce da ponta da haste
    if (x) nomes += some(texto(X(x) + (x < 3 ? -1 : 1) * (alvo ? 15 : 16), alvo ? Y(alvo) + 7 : y0 - 15, num(alvo), { c: 'm', a: alvo ? (x < 3 ? 'end' : 'start') : 'middle', solto: true }), fase(w, 0.5, 1) * J);
  });
  // mais um ponto entre cada dois; o lápis passa e fica só a curva
  if (E.mais > 0 && E.lapis < 1) for (let x = 0.5; x < 6; x++) {
    const a = (x / 6) * 0.35, al = macio(fase(E.mais, a, a + 0.65)), fica = 1 - passou(x); if (!al || !fica) continue;
    fundo += some(seg(X(x), y0, X(x), Y(f(x) * al), 'f-ax'), fica * lim(al * 4)); pts += some(ponto(X(x), Y(f(x) * al), 'f-A', 4.5), fica * lim(al * 4));
  }
  if (E.lapis > 0) o += traco.svg;
  if (rabisca) pts += some(ponto(X(fim), Y(f(fim)), 'f-A', LAPIS), lim(E.lapis * 20) * lim((1 - E.lapis) * 20));
  // a função, à mão; logo abaixo dela, a conta do x da vez e a passagem
  nomes += mao(T.ini, L1, 'f(x) = x² − 6x + 5', { a: 'start', c: 'semh' });
  nomes += some(texto(315, L2, `expoente ${N.dois}`, { c: 'semh', solto: true }), E.nome);
  if (E.minis > 0) o += some(minis(), E.minis);
  if (E.escrita > 0) nomes += some(conta(), E.escrita);
  if (E.lista > 0) nomes += some(lista(), E.lista);
  // o nome da curva, ao lado dela, quando o lápis passa por ali: é o tipo do gráfico, e fica até o fim
  nomes += some(texto(X(3 + Math.sqrt(4 - 43 / ey)) + 28, y0 + 58, 'parábola', { a: 'start', solto: true }), lim((fim - 4.5) * 1.5));
  // as raízes: o y é 0
  if (E.aRaiz > 0) pts += N.raizes.map((x) => some(ponto(X(x), y0, 'f-P', mix(PO, 8, E.aRaiz)), E.aRaiz)).join('');
  nomes += some(texto(X(N.raizes[0]) + 14, y0 - 9, 'raiz', { c: 'p', a: 'start', solto: true }) + texto(X(N.raizes[1]) - 14, y0 - 9, 'raiz', { c: 'p', a: 'end', solto: true }), E.raizes);
  // o meio delas: os dois lados andam igual até se encontrar; dali sai o eixo de simetria, até o vértice
  if (E.meio > 0 && E.eixo < 1) o += some(seg(X(N.raizes[0]), y0, X(mix(N.raizes[0], N.xv, E.meio)), y0, 'f-sen') + seg(X(N.raizes[1]), y0, X(mix(N.raizes[1], N.xv, E.meio)), y0, 'f-sen'), 1 - E.eixo);
  if (E.eixo > 0) { const v = X(N.xv), topo = mix(y0, L1 + 11, E.eixo), pe = mix(y0, Y(N.yv), E.eixo); o += seg(v, topo, v, Math.min(pe, y0 + 12), 'f-pj') + (pe > y0 + 34 ? some(seg(v, y0 + 34, v, pe, 'f-pj'), lim((pe - y0 - 34) / 30)) : ''); }
  // a conta do meio, à mão, à esquerda do eixo de simetria: fração empilhada, com o = na pauta e na altura da barra
  { const b = H < 270 ? L3 - 14 : L3, fx = 235; nomes += some(mao(fx - 25.5, b - 17, num(N.raizes[0]), { a: 'start', c: 'sen semh' }) + mao(fx, b - 17, '+', { c: 'semh' }) + mao(fx + 25.5, b - 17, num(N.raizes[1]), { a: 'end', c: 'sen semh' }), E.soma * 3) + some(`<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${fx - 28}" y1="${b - 7}" x2="${fx + 28}" y2="${b - 7}"/>` + mao(fx, b + 13, N.dois, { c: 'semh' }), E.soma * 3 - 2) + some(mao(fx + 36, b, `= ${num(N.xv)}`, { a: 'start', c: 'cos semh' }), E.tres); }
  pts += some(ponto(X(N.xv), Y(N.yv), 'f-b2', mix(PO, 9, E.vertice)), E.vertice);
  // o y do ponto mais baixo fica à vista, embaixo dele, desde que o lápis passa até o eixo descer: é o −4 do vértice
  nomes += some(texto(X(N.xv), Y(N.yv) + 32, num(N.yv), { c: 'm', solto: true }), lim(fim - N.xv - 0.3) * lim((0.8 - E.eixo) / 0.7));
  nomes += some(texto(X(N.xv), Y(N.yv) + 32, `vértice (${num(N.xv)}, ${num(N.yv)})`, { c: 'm cos', solto: true }) + texto(X(N.xv) + 10, L2, 'eixo de simetria', { c: 'l', a: 'start', solto: true }), E.vertice);
  nomes += some(texto(X(0) - 14, Y(C) + 7, `c = ${C}`, { c: 'm', a: 'end', solto: true }), fase(E.h0, 0.5, 1));
  return some(p.eixos + riscos, E.eixos) + fundo + o + pts + some(numeracao, E.eixos) + nomes;

  /** o que o expoente conta: uma reta e uma parábola, no lugar em que o gráfico vai nascer; no fim a reta apaga */
  function minis() {
    const nome = L1 + PA * Math.round((H - L1) * 0.7 / PA), topo = L1 + 34, e = (nome - 30 - topo) / 10, ax = topo + 6 * e, larg = 62 / Math.sqrt(10);
    const um = (cx, expoente, linha) => seg(cx - 78, ax, cx + 78, ax, 'f-ax') + seg(cx - 3 * larg, topo - 4, cx - 3 * larg, nome - 26, 'f-ax') + linha + texto(cx, nome, `expoente ${expoente}`, { c: 'semh', solto: true });
    const reta = E.reta > 0 ? some(risca([[200 - 74, topo + 9 * e], [200 + 66, topo + e]], E.reta, 'f-c').svg, E.reta * 8) : '', para = E.para > 0 ? risca(curva(Math.sqrt(10), (x) => 440 + (x - 3) * larg, (y) => ax - y * e, 80), E.para, 'f-arco').svg : '';
    return some(um(200, N.raizes[0], reta), 1 - 0.72 * E.apaga) + some(um(440, N.dois, para), lim(E.para * 4));
  }

  /** a segunda linha: com o 0, ela se escreve embaixo da função, da esquerda para a direita, o 0 no lugar de cada x; depois só trocam o x e a passagem */
  function conta() {
    const [s1, s2, s3] = T.S, esc = (x, s, op) => some(mao(x, L2, s, { a: 'start', c: 'semh' }), op), caixa = (s) => janela(s + TN, L2, 16);
    let c = '';
    if (E.t0 < 1) {
      const q = ESCREVE.map((a) => fase(E.t0, a, a + LETRA)), zero = (s, t, op) => some(caixa(s), op) + esc(s - 6.3, t, op);
      return esc(T.ini, 'f(', q[0]) + zero(s1, '0', q[1]) + esc(T.fecha, ') =', q[2]) + zero(s2, '0²', q[3]) + esc(T.menos, '− 6 ·', q[4]) + zero(s3, '0', q[5]) + esc(T.mais, '+ 5', q[6]);
    }
    c += T.S.map(caixa).join('') + esc(T.ini, 'f(', 1) + esc(T.fecha, ') =', 1) + esc(T.menos, '− 6 ·', 1) + esc(T.mais, '+ 5', 1);
    // o número velho sobe e some; o novo vem de baixo
    const n = fase(t(k), 0.3, 1), rola = (x, s) => (n < 0.5 && k ? some(mao(x, L2 - 10 * n, s(k - 1), { a: 'start', c: 'semh' }), 1 - 2 * n) : '') + some(mao(x, L2 + 20 * (1 - n), s(k), { a: 'start', c: 'semh' }), 2 * n - 1);
    c += rola(s1 - 6.3, String) + rola(s2 - 6.3, (v) => v + '²') + rola(s3 - 6.3, String);
    // a passagem velha sai antes de o x trocar: nunca há um x com a conta de outro na tela
    const velha = k ? 1 - fase(t(k), 0, 0.3) : 0;
    return c + (velha > 0 ? some(passagem(k - 1, PASSA), velha) : passagem(k, E['c' + k] * PASSA));
  }
  /** de 4 a 6, a conta de cada x numa linha só, uma embaixo da outra (onde só cabem duas, a do 6 entra no lugar da do 4) */
  function lista() {
    const n = y0 - L1 > 100 ? 3 : 2, ini = n > 2 ? 204 : 208;
    return XS.slice(4).map((x) => {
      const w = E['c' + x] * SOLTA, y = L2 + PA * ((x - 4) % n), fica = x + n <= 6 ? 1 - fase(t(x + n), 0, 0.6) : 1, m = (dx, s) => mao(ini + dx, y, s, { a: 'start', c: 'semh' });
      return some(some(janela(ini + 26 + TN, y, 16), x === k ? 1 : x === k - 1 ? 1 - fase(t(k), 0, 0.7) : 0) + m(0, 'f(') + m(19.7, x) + m(34.5, `) = ${N.quadrados[x]} − ${N.produtos[x]} + ${C}`), fase(w, ...UMA.linha) * fica) + some(m(191.8, `= ${num(f(x))}`), fase(w, ...UMA.conta) * fica);
    }).join('');
  }
  /** a terceira linha, aos s segundos do x: o = e o primeiro termo juntos, como se escreve na lousa; cada termo desce de onde saiu, e o resultado por último */
  function passagem(x, s) {
    const desce = (px, t, quando, a = 'start') => { const p = fase(s, ...quando); return some(mao(px, L3 - 10 * (1 - macio(p)), t, { a, c: 'semh' }), p); };
    return desce(T.S[1] - 6.3, num(N.quadrados[x]), TERMO.quadrado) + desce(T.menos, '−', TERMO.produto) + desce(T.prod, num(N.produtos[x]), TERMO.produto, 'middle') + desce(T.mais, '+ 5', TERMO.soma)
      + some(mao(T.sinal, L3, '=', { a: 'start', c: 'semh' }), fase(s, ...TERMO.quadrado)) + some(mao(T.igual, L3, '=', { a: 'start', c: 'semh' }) + mao(T.res, L3, num(f(x)), { a: 'start', c: 'semh' }), fase(s, ...TERMO.conta));
  }
};
