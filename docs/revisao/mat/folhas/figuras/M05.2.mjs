/**
 * O gráfico que nasce da conta: x² − 6x + 5. Cada x entra no lugar do x da função, a conta dá o y, o y vira um ponto,
 * e os pontos de todos os x são a parábola. O azul claro marca sempre a mesma coisa: o x da vez, no eixo e dentro da conta.
 * De 0 a 3 a conta aparece inteira, com a passagem embaixo (cada termo desce para baixo de onde saiu), e fica pronta na tela mais
 * de 1 s antes de o x trocar. De 4 a 6 cada x tem a conta dele numa linha só, e as três ficam: dá para conferir que o y é o mesmo do
 * outro lado. A frase só diz "cai", "sobe igual" e "é a parábola" com o desenho já na tela.
 */
import { PA, texto, mao, some, seg, ponto, ret, plano } from './ferramentas.mjs';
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
 * O relógio de cada x, em segundos. Com a conta (de 0 a 3): sai a passagem velha, troca o x, e um termo de cada vez desce para a
 * linha de baixo; depois o resultado; só com ele escrito a barra anda, e a conta pronta fica 1,2 s antes de o próximo x entrar (o 3
 * não tem próximo: a conta dele fica até o fim do momento). De 4 a 6: a janela anda, a linha da conta se escreve, sai o resultado,
 * a barra e a gêmea crescem.
 */
const VEZ = [0, 2.28, 2.28, 1.62], GEMEA = 0.88, COM = { anda: [0, 0.3], some: [0, 0.12], troca: [0.12, 0.32], quadrado: [0.42, 0.58], produto: [0.56, 0.72], soma: [0.7, 0.86], conta: [0.95, 1.08], altura: [1.16, 1.56], valor: [1.4, 1.6] };
const SEM = { ...COM, anda: [0, 0.22], linha: [0.08, 0.28], conta: [0.34, 0.48], altura: [0.48, 0.8], valor: [0.66, 0.82] }, PASSA = COM.conta[1] - COM.quadrado[0], tempo = (x) => (x > 3 ? GEMEA : VEZ[x]);
export const roteiro = {
  comeco: { janela: 0, escrita: 0, lista: 0, aX: 0, aAte: 0, aDepois: 0, aMeio: 0, voa: 0, passa: 0, barra: 0, c: 0, x: 0, cai: 0, sobe: 0, mais: 0, lapis: 0, aRaiz: 0, raizes: 0, meio: 0, soma: 0, tres: 0, eixo: 0, vertice: 0 },
  momentos: [
    { fala: ['Troque o x por {zero}.', { com: 'barra', t: ' O y dá {y0}.' }], luz: { aX: 1, janela: 1, escrita: 1 }, move: { voa: { ate: 1, em: 1.13, reto: true }, passa: { ate: 1, em: PASSA, depois: 'voa', reto: true }, barra: { ate: 1, em: 0.5, depois: 'passa' }, c: { ate: 1, em: 0.25, apos: 0.25, depois: 'passa' } } },
    { fala: ['Agora {antes}:', { com: 'cai', t: ' o y cai.' }], luz: { janela: 1, escrita: 1, aAte: 1 }, move: { x: [{ ate: 2, em: VEZ[1] + VEZ[2], reto: true }, { ate: 3, em: VEZ[3], reto: true }], cai: { ate: 1, em: 0.4, depois: 'x', reto: true } } },
    { fala: ['Depois {depois}:', { com: 'sobe', t: ' ele sobe igual.' }], luz: { janela: 1, aDepois: 1, lista: 1 }, sai: ['cai'], move: { x: { ate: 6, em: 3 * GEMEA, reto: true }, sobe: { ate: 1, em: 0.4, depois: 'x', reto: true } } },
    // (a frase conclui com a luz dos x se apagando, quando o lápis chega ao fim)
    { fala: ['Mais pontos:', { com: 'aX', t: ' é a **parábola**.' }], luz: { aX: 1 }, sai: ['sobe'], move: { mais: { ate: 2, em: 0.84, reto: true }, lapis: { ate: 1, em: 2.16, apos: 0.54, reto: true }, aX: { ate: 0, em: 0.25, depois: 'lapis', apos: -0.2 } } },
    { fala: ['Onde y é {zero}:', { com: 'raizes', t: ' as [sen:raízes].' }], luz: { aRaiz: 1 }, move: { raizes: { ate: 1, em: 0.25 } } },
    { fala: ['No meio delas,', { com: 'vertice', t: ' o x do [cos:vértice].' }], luz: { aRaiz: 1, aMeio: 1 }, move: { meio: { ate: 1, em: 0.6 }, soma: { ate: 1, em: 0.3, depois: 'meio', apos: 0.05 }, tres: { ate: 1, em: 0.25, depois: 'soma', apos: 0.2 },
      aMeio: { ate: 0, em: 0.25, depois: 'tres', apos: 0.2 }, eixo: { ate: 1, em: 0.35, depois: 'tres', apos: 0.2 }, vertice: { ate: 1, em: 0.3, depois: 'eixo', apos: -0.05 } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), num = (v) => String(v).replace('-', '−'), mix = (a, b, p) => a + (b - a) * p;
/** fase: quanto de `q` já andou entre a e b. macio: ritmo quase constante, que arranca e chega sem tranco */
const fase = (q, a, b) => lim((q - a) / (b - a)), macio = (p, k = 0.2) => (p < k ? p * p / (2 * k) : p > 1 - k ? 1 - k - (1 - p) * (1 - p) / (2 * k) : p - k / 2) / (1 - k);
/** o palco: a mesma escala da figura de sempre. y0 = o eixo x, L1, L2 e L3 = as linhas da pauta em que a função, a conta e a passagem sentam */
export const medidas = (H) => { const y0 = 25 + 30 * Math.round(((H - 40) * 0.56 + 8 - 25) / 30), ey = Math.min((y0 - 10) / 6.1, (H - y0 - 40) / 4), cima = (y0 - 8) / ey, L1 = y0 > 160 ? 53 : 23; return { x0: 134, ex: 62, y0, ey, cima, l: Math.sqrt(4 + Math.min(cima, 6)), L1, L2: L1 + 30, L3: L1 + 60 }; };
/** o x da ponta do lápis quando a curva está em p: de uma ponta à outra, em ritmo constante */
export const lapisEm = (H, p) => { const { l } = medidas(H); return 3 - l + 2 * l * p; };

/* a conta à mão (Caveat 28): onde cada pedaço começa. Na passagem, o x² fica embaixo do x², o 6 · x embaixo do 6 · x (`prod` é o meio dele) e o + 5 embaixo do + 5. x1 e S = o meio do lugar de cada x e de cada número. A letra é inclinada: a tinta fica à direita desse meio (TX no x, TN nos números), e é nela que a janela azul se centra */
const T = { ini: 236, x1: [258.4, 303.2, 360.8], S: [262, 311, 391], fecha: 270.5, menos: 333.4, prod: 375, mais: 404.5, igual: 442, res: 460, sinal: 286.5 }, TX = 1.7, TN = 2.9;
const NY = 29, PO = 6.5, LAPIS = 4; // a base dos números do eixo, abaixo dele · o raio dos pontos e da ponta do lápis
const janela = (x, y, w = 19, h = 25) => ret(x - w / 2, y - 20, w, h, 'f-vez', 5);

export const desenho = (H, E = linha.fim) => {
  const { x0, y0, ex, ey, cima, l, L1, L2, L3 } = medidas(H), p = plano({ x0, y0, ex, ey, de: -0.9, ate: 7, baixo: -4.3, cima }), { X, Y } = p, N = numeros();
  let o = '', fundo = '', pts = '', nomes = '';
  const J = E.janela, k = Math.min(6, Math.ceil(E.x - 1e-9)), Q = k > 3 ? SEM : COM, q = k ? (E.x - (k - 1)) * tempo(k) : 9, fim = lapisEm(H, E.lapis), rabisca = E.lapis > 0 && E.lapis < 1;
  const passou = (x) => (E.lapis > 0 ? lim((fim - x) * ex / 9) : 0); // 1 depois que o lápis passou por x
  // a janela azul do x da vez: no eixo (vai de número em número) e nas letras x da função. O 1 e o 5 ficam 0,9 px para fora da curva
  const xis = (x) => (x ? X(x) + (N.raizes.indexOf(x) === 0 ? -0.9 : N.raizes.includes(x) ? 0.9 : 0) : X(0) - 14), jx = k ? mix(xis(k - 1), xis(k), macio(fase(q, ...Q.anda))) : xis(0);
  fundo += [[1, 3, E.aAte], [4, 6, E.aDepois], [mix(N.raizes[0], N.xv, E.meio), mix(N.raizes[1], N.xv, E.meio), E.aMeio]].map(([a, b, op]) => some(ret(X(a) - 12, y0 + NY - 18.5, X(b) - X(a) + 24, 24, 'f-tri', 5), op)).join('') + some(janela(jx, y0 + NY + 1.5, 21, 24), J) + some(janela(X(N.xv), y0 + NY + 1.5, 21, 24), E.aMeio * lim(E.meio * 5 - 4)) + some(T.x1.map((x) => janela(x + TX, L1 + 1, 13, 20)).join(''), E.aX);
  // os números do eixo; os das raízes ficam azuis no lugar em que já estavam
  const riscos = XS.slice(1).map((x) => seg(X(x), y0 - 5, X(x), y0 + 5, 'f-ax')).join('');
  nomes += XS.map((x) => { const r = N.raizes.includes(x) ? E.raizes : 0; return r > 0.01 && r < 0.999 ? `<text class="f-t t-semh" style="fill:color-mix(in srgb,var(--lv-p) ${Math.round(100 * r)}%,var(--tinta))" x="${xis(x)}" y="${y0 + NY}" text-anchor="middle">${x}</text>` : texto(xis(x), y0 + NY, num(x), { c: r ? 'semh p' : 'semh', solto: true }); }).join('');
  // a haste de um x: do eixo até a altura h. Para baixo, ela passa por trás do número (some do meio dele)
  const haste = (x, h, grossa, numero) => { const e = grossa ? 'f-r" style="stroke-width:5' : 'f-ax', a = numero && h < 0 ? y0 + 35 : y0, b = Y(h); return Math.abs(b - y0) < 1 ? '' : numero && h < 0 ? seg(X(x), y0, X(x), Math.min(b, y0 + 9), e) + (b > a ? seg(X(x), a, X(x), b, e) : '') : seg(X(x), y0, X(x), b, e); };
  // os x inteiros: altura, ponto e valor. A haste da vez é forte; do outro lado do 3 a gêmea acende junto
  XS.forEach((x) => {
    const S = x > 3 ? SEM : COM, w = x ? lim(E.x - (x - 1)) * tempo(x) : 0, al = x ? macio(fase(w, ...S.altura)) : macio(E.barra); if (x ? w <= S.altura[0] : !E.barra) return;
    const alvo = f(x), h = alvo * al, tem = x === 3 || x === 0 || N.raizes.includes(x), fica = 1 - passou(x);
    // a queda inteira acende do 0 ao 3; a subida, aos pares, do meio para fora
    const d = Math.abs(x - 3), juntas = Math.max(x <= 3 ? fase(E.cai, x * 0.2, x * 0.2 + 0.4) : 0, fase(E.sobe, d * 0.2, d * 0.2 + 0.4));
    const forte = (y) => (y === k ? (k ? 1 : lim(E.barra * 8)) : y === k - 1 ? 1 - fase(q, 0, 0.25) : 0), luz = Math.max(juntas, forte(x), x < 3 ? forte(6 - x) * (6 - x === k ? fase(q, Q.altura[0], Q.altura[1]) : 1) : 0);
    fundo += some(haste(x, h, false, x > 0), fica) + some(haste(x, h, true, x > 0), luz * J);
    const a0 = 38 / (Math.abs(alvo) * ey), nasce = alvo < 0 ? lim((al - a0) / (1 - a0) * 1.4) : lim(al * (alvo ? 5 : 2));
    pts += some(ponto(X(x), Y(h), 'f-A', mix(1.9, PO + 1.5 * luz * J, nasce)), lim(nasce * 1.7) * (tem ? 1 : fica)); // nasce da ponta da haste
    if (x) nomes += some(texto(X(x) + (x < 3 ? -1 : 1) * (alvo ? 15 : 13), alvo ? Y(alvo) + 7 : y0 - 15, num(alvo), { c: 'm', a: alvo ? (x < 3 ? 'end' : 'start') : 'middle', solto: true }), fase(w, ...S.valor) * J);
  });
  // os x do meio: primeiro de meio em meio, depois de um quarto em um quarto; o lápis passa e fica só a curva
  if (E.mais > 0 && E.lapis < 1) for (let i = 1; i < 24; i++) {
    const x = i / 4; if (Number.isInteger(x)) continue;
    const meia = i % 2 === 0, a = (meia ? 0 : 1) + (x / 6) * 0.4, al = macio(fase(E.mais, a, a + 0.6)), fica = 1 - passou(x); if (!al || !fica) continue;
    fundo += some(seg(X(x), y0, X(x), Y(f(x) * al), 'f-ax'), fica * lim(al * 4)); pts += some(ponto(X(x), Y(f(x) * al), 'f-A', meia ? 4 : 3), fica * lim(al * 4));
  }
  if (E.lapis > 0) o += p.curva(f, 3 - l, fim, 'f-arco');
  if (rabisca) pts += some(ponto(X(fim), Y(f(fim)), 'f-A', LAPIS), lim(E.lapis * 30) * lim((1 - E.lapis) * 30));
  // a função, à mão; logo abaixo dela, a conta do x da vez e a passagem
  nomes += mao(T.ini, L1, 'f(x) = x² − 6x + 5', { a: 'start', c: 'semh' });
  if (E.escrita > 0) nomes += some(conta(), E.escrita);
  if (E.lista > 0) nomes += some(lista(), E.lista);
  // as raízes: o y é 0
  if (E.aRaiz > 0) pts += N.raizes.map((x) => some(ponto(X(x), y0, 'f-P', mix(PO, 8, E.aRaiz)), E.aRaiz)).join('');
  nomes += some(texto(X(N.raizes[0]) + 14, y0 - 9, 'raiz', { c: 'p', a: 'start', solto: true }) + texto(X(N.raizes[1]) - 14, y0 - 9, 'raiz', { c: 'p', a: 'end', solto: true }), E.raizes);
  // o meio delas: os dois lados andam igual até se encontrar; dali sai o eixo de simetria, até o vértice
  if (E.meio > 0 && E.eixo < 1) o += some(seg(X(N.raizes[0]), y0, X(mix(N.raizes[0], N.xv, E.meio)), y0, 'f-sen') + seg(X(N.raizes[1]), y0, X(mix(N.raizes[1], N.xv, E.meio)), y0, 'f-sen'), 1 - E.eixo);
  if (E.eixo > 0) { const v = X(N.xv), topo = mix(y0, L1 + 11, E.eixo), pe = mix(y0, Y(N.yv), E.eixo); o += seg(v, topo, v, Math.min(pe, y0 + 12), 'f-pj') + (pe > y0 + 34 ? some(seg(v, y0 + 34, v, pe, 'f-pj'), lim((pe - y0 - 34) / 30)) : ''); }
  // a conta do meio, à mão, à esquerda do eixo de simetria: fração empilhada, com o = na pauta e na altura da barra
  { const b = H < 270 ? L3 - 14 : L3, fx = 239; nomes += some(mao(fx - 25.5, b - 17, num(N.raizes[0]), { a: 'start', c: 'sen semh' }) + mao(fx, b - 17, '+', { c: 'semh' }) + mao(fx + 25.5, b - 17, num(N.raizes[1]), { a: 'end', c: 'sen semh' }) + `<line class="f-r" style="stroke:var(--cad-tinta);stroke-width:1.9" x1="${fx - 28}" y1="${b - 7}" x2="${fx + 28}" y2="${b - 7}"/>` + mao(fx, b + 13, N.dois, { c: 'semh' }), E.soma) + some(mao(fx + 36, b, `= ${num(N.xv)}`, { a: 'start', c: 'cos semh' }), E.tres); }
  pts += some(ponto(X(N.xv), Y(N.yv), 'f-b2', mix(PO, 9, E.vertice)), E.vertice);
  // o y do ponto mais baixo fica à vista, embaixo dele, desde que o lápis passa até o eixo descer: é o −4 do vértice
  nomes += some(texto(X(N.xv), Y(N.yv) + 32, num(N.yv), { c: 'm', solto: true }), lim(fim - N.xv - 0.3) * lim((0.8 - E.eixo) / 0.7));
  nomes += some(texto(X(N.xv), Y(N.yv) + 32, `vértice (${num(N.xv)}, ${num(N.yv)})`, { c: 'm cos', solto: true }) + texto(X(N.xv) + 10, L2, 'eixo de simetria', { c: 'l', a: 'start', solto: true }), E.vertice);
  nomes += some(texto(X(0) - 14, Y(C) + 7, `c = ${C}`, { c: 'm', a: 'end', solto: true }), E.c);
  return p.eixos + riscos + fundo + o + pts + nomes;

  /** a segunda linha: o 0 sai do eixo, entra na conta e ela se escreve atrás dele; depois, em cada x, só trocam o x e a passagem */
  function conta() {
    const [s1, s2, s3] = T.S, esc = (x, s, op) => some(mao(x, L2, s, { a: 'start', c: 'semh' }), op), caixa = (s) => janela(s + TN, L2, 16), jan = (s, op) => some(caixa(s), op);
    let c = '';
    if (E.voa < 1) {
      const [x, y] = voo(E.voa, xis(0), y0 + NY, s1, L2, s3), d = Math.hypot(x - xis(0), y - y0 - NY), atras = (fimDele) => (y > L2 + 0.5 ? 0 : lim((x - fimDele - 7) / 30));
      c += jan(s1, lim((x - s1 + 60) / 40) * (y < L2 + 40)) + jan(s2, lim((x - s2 + 36) / 24)) + jan(s3, lim((x - s3 + 36) / 24)) + esc(T.ini, 'f(', atras(T.ini + 17));
      c += esc(s1 - 6.3, '0', atras(s1 + 7)) + esc(T.fecha, ') =', atras(s2 - 13)) + esc(s2 - 6.3, '0²', atras(s2 + 16)) + esc(T.menos, '− 6 ·', fase(E.voa, 0.92, 1)) + some(mao(x, y, '0', { c: 'semh' }), lim((d - 15) / 30)) + esc(T.mais, '+ 5', fase(E.voa, 0.86, 1));
      return c;
    }
    c += T.S.map(caixa).join('') + esc(T.ini, 'f(', 1) + esc(T.fecha, ') =', 1) + esc(T.menos, '− 6 ·', 1) + esc(T.mais, '+ 5', 1);
    // o número velho sobe e some; o novo vem de baixo
    const n = fase(q, ...Q.troca), rola = (x, s) => (n < 0.5 && k ? some(mao(x, L2 - 10 * n, s(k - 1), { a: 'start', c: 'semh' }), 1 - 2 * n) : '') + some(mao(x, L2 + 20 * (1 - n), s(k), { a: 'start', c: 'semh' }), 2 * n - 1);
    c += rola(s1 - 6.3, String) + rola(s2 - 6.3, (v) => v + '²') + rola(s3 - 6.3, String);
    // a passagem velha sai antes de o x trocar: nunca há um x com a conta de outro na tela
    const velha = k ? 1 - fase(q, ...COM.some) : 0;
    return c + (velha > 0 ? some(passagem(k - 1, 9), velha) : passagem(k, k ? q : COM.quadrado[0] + E.passa * PASSA));
  }
  /** de 4 a 6, a conta de cada x numa linha só, uma embaixo da outra (onde só cabem duas, a do 6 entra no lugar da do 4) */
  function lista() {
    const n = y0 - L1 > 100 ? 3 : 2, ini = n > 2 ? 210 : 208, quanto = (x) => lim(E.x - (x - 1)) * GEMEA;
    return XS.slice(4).map((x) => {
      const w = quanto(x), y = L2 + PA * ((x - 4) % n), fica = x + n <= 6 ? 1 - fase(quanto(x + n), 0, 0.08) : 1, m = (dx, s) => mao(ini + dx, y, s, { a: 'start', c: 'semh' });
      return some(some(janela(ini + 26 + TN, y, 16), x === k ? 1 : x === k - 1 ? 1 - fase(q, 0, 0.2) : 0) + m(0, 'f(') + m(19.7, x) + m(34.5, `) = ${N.quadrados[x]} − ${N.produtos[x]} + ${C}`), fase(w, ...SEM.linha) * fica) + some(m(191.8, `= ${num(f(x))}`), fase(w, ...SEM.conta) * fica);
    }).join('');
  }
  /** a terceira linha, aos s segundos do x: cada termo desce de onde saiu; o = só entra com a linha completa, e o resultado por último */
  function passagem(x, s) {
    const desce = (px, t, quando, a = 'start') => { const p = fase(s, ...quando); return some(mao(px, L3 - 10 * (1 - macio(p)), t, { a, c: 'semh' }), p); };
    return desce(T.S[1] - 6.3, num(N.quadrados[x]), COM.quadrado) + desce(T.menos, '−', COM.produto) + desce(T.prod, num(N.produtos[x]), COM.produto, 'middle') + desce(T.mais, '+ 5', COM.soma)
      + some(mao(T.sinal, L3, '=', { a: 'start', c: 'semh' }), fase(s, ...COM.soma)) + some(mao(T.igual, L3, '=', { a: 'start', c: 'semh' }) + mao(T.res, L3, num(f(x)), { a: 'start', c: 'semh' }), fase(s, ...COM.conta));
  }
};
/** o caminho do 0: sobe do eixo numa curva, entra na linha da conta e corre por ela até a última janela */
function voo(p, ax, ay, bx, by, cx) {
  const cur = []; for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; cur.push([u * u * ax + 2 * u * t * (ax + 12) + t * t * bx, u * u * ay + 2 * u * t * by + t * t * by]); } cur.push([cx, by]);
  const d = cur.map((v, i) => (i ? Math.hypot(v[0] - cur[i - 1][0], v[1] - cur[i - 1][1]) : 0)); let s = d.reduce((x, y) => x + y, 0) * macio(p, 0.12), i = 1;
  while (i < cur.length - 1 && s > d[i]) s -= d[i++];
  const t = lim(s / d[i]); return [mix(cur[i - 1][0], cur[i][0], t), mix(cur[i - 1][1], cur[i][1], t)];
}
