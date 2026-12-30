/**
 * Mover e virar: a curva x² copiada em papel vegetal. Quem anda é o papel, e a curva vai junto sem mudar de forma: sobe 2, vai 2 para a
 * direita, 2 para a esquerda, e no fim o papel vira pelo eixo x. A tracejada, embaixo, é x² no lugar de sempre. Só depois de o vértice
 * parar em cima do número é que o número sai do gráfico e entra na fórmula (dono, 30/12/2026).
 * O DESENHO: papel vegetal e lápis em 2D (peças em ilustracoes/cenas/mover/); a curva é riscada em cima do papel, na escala do gráfico.
 */
import { texto, mao, some, seg, seta, ponto, viaja, caixinha, deixa, caminho, ret } from './ferramentas.mjs';
import { ilustra } from './ilustra.mjs';
import { aoLado, fimDe } from './nota.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M05.3-3';
export const desc = 'Quatro gráficos pequenos. O tracejado é x², e a mesma curva está copiada num papel vegetal. Em f(x) + 2, o papel sobe 2. Em f(x − 2), vai 2 para a direita, até o x em que o parêntese dá 0. Em f(x + 2), vai 2 para a esquerda. Em −f(x), o papel vira pelo eixo x, e a curva fica de cabeça para baixo.';
export const alturas = [300, 270];
export const pecas = ['mover/papel', 'mover/lapis'];
const K = 2, R = 2; // R: até onde a curva foi copiada, para os dois lados
export const numeros = () => ({ k: K, menos: -K, zero: 0, um: 1, menosUm: -1 });
export const dados = ['k', 'zero']; // o que a frase dá de saída
const G = (i) => ({ ['g' + i]: { ate: 1, em: 1.3, reto: true }, ['v' + i]: { ate: 1, em: 1.1, reto: true, conta: 0.6, depois: 'g' + i } });
export const roteiro = {
  comeco: { chega: 0, copia: 0, a1: 0, a2: 0, a3: 0, a4: 0, g1: 0, g2: 0, g3: 0, g4: 0, v1: 0, v2: 0, v3: 0, z2: 0, z3: 0, f4: 0 },
  momentos: [
    { fala: ['Copie x²', { com: 'copia', t: ' num papel vegetal.' }], luz: { chega: 1 }, move: { copia: { ate: 1, em: 1.8, reto: true } } },
    { fala: ['Mais {k} fora:', { com: 'g1', t: ' sobe {k}.' }], luz: { a1: 1 }, move: G(1) },
    { fala: ['Menos {k} dentro:', { com: 'g2', t: ' {k} à direita.' }], luz: { a2: 1 }, move: { ...G(2), z2: { ate: 1, em: 0.5, reto: true, conta: true, depois: 'v2' } } },
    { fala: ['Mais {k} dentro:', { com: 'g3', t: ' {k} à esquerda.' }], luz: { a3: 1 }, move: { ...G(3), z3: { ate: 1, em: 0.5, reto: true, conta: true, depois: 'v3' } } },
    { fala: ['Menos na frente:', { com: 'g4', t: ' vira para baixo.' }], luz: { a4: 1 }, move: { g4: { ate: 1, em: 2, reto: true }, f4: { ate: 1, em: 0.5, reto: true, conta: 0.6, depois: 'g4' } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), suave = (p) => p * p * (3 - 2 * p);
/** o palco: quatro colunas; ex, ey = px por unidade; y0 = o eixo x; f = a linha das fórmulas; t = a base da frase */
export const medidas = (H, extra = 0) => { const L = 138 + extra / 4, f = H - 77, ey = (f - 28) / 11.4, y0 = 6 + 6.6 * ey; return { ex: 14, ey, y0, L, f, t: H - 44, c: (i) => 44 - extra / 2 + L * (i + 0.5) }; };

export const desenho = (H, E = linha.fim, extra = 0) => {
  const M = medidas(H, extra), { ex, ey, y0, c, f } = M, N = numeros();
  let o = '', papeis = '', letras = '', voo = '', pts = '';
  for (let i = 0; i < 4; i++) {
    const cx = c(i), X = (x) => cx + x * ex, Y = (y) => y0 - y * ey, n = i + 1, g = E['g' + n], v = i < 3 ? E['v' + n] : E.f4, luz = E['a' + n], q = suave(g);
    const risca = (fn, a, b, cls) => caminho(Array.from({ length: 41 }, (_, j) => { const x = a + (b - a) * j / 40; return (j ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(fn(x)).toFixed(1); }).join(''), cls);
    o += seg(X(-4.2), y0, X(4.2), y0, 'f-ax') + seg(cx, Y(i === 3 ? -4.4 : -0.9), cx, Y(6.3), 'f-ax') + risca((x) => x * x, -R, R, 'f-pj').replace('fill:none', 'fill:none;stroke-width:2');
    // o papel com a curva: anda inteiro, ou vira pelo eixo x (a = a altura que sobra dele durante a virada)
    const dx = i === 1 ? K * q : i === 2 ? -K * q : 0, dy = i === 0 ? K * q : 0, a = i === 3 ? 1 - 2 * q : 1, tem = i === 0 ? Math.max(E.chega, E.copia > 0 ? 1 : 0) : Math.max(luz, g > 0 ? 1 : 0), riscado = i === 0 ? E.copia : 1;
    const alto = 5.05 * ey; // o papel vai de −0,35 a 4,7: a borda de baixo não risca os números do eixo
    papeis += ilustra('mover/papel', { x: X(dx), y: Y(dy), w: 5.4 * ex + 3, h: alto + 3, px: 0.5, py: 4.7 / 5.05, sy: Math.abs(a) < 0.02 ? 0.02 : a, op: tem });
    // na virada a imagem achata e as bordas de cima e de baixo sumiriam: elas são riscadas aqui, sempre da mesma grossura
    if (i === 3 && g > 0 && g < 1) for (const y of [4.7, -0.35]) papeis += some([['rgba(252,250,245,.6)', 3.2], ['#301c16', 1.4]].map(([cor, w]) => seg(cx - 2.7 * ex, Y(a * y), cx + 2.7 * ex, Y(a * y), 'f-ax').replace('<line ', `<line style="stroke:${cor};stroke-width:${w}" `)).join(''), 1 - fase(Math.abs(a), 0.85, 1));
    const ate = -R + 2 * R * riscado; if (riscado > 0) papeis += some(risca((x) => a * (x - dx) ** 2 + dy, dx - R, dx + ate, 'f-arco').replace('fill:none', 'fill:none;stroke-width:3.6'), tem);
    if (i === 0 && E.copia > 0 && E.copia < 1) papeis += ilustra('mover/lapis', { x: X(ate), y: Y(ate * ate), w: 49, h: 48.5, px: 0.06, py: 0.94, op: Math.min(1, E.copia * 10, (1 - E.copia) * 10) });
    // a seta mostra quanto o vértice andou
    if (i === 0) pts += some(seta(cx, y0, cx, Y(Math.max(dy, 0.9)) + 5, 'f-arco'), fase(g, 0.4, 0.7)); if (i === 1 || i === 2) pts += some(seta(cx, y0, X(i === 1 ? Math.max(dx, 1) : Math.min(dx, -1)) + (i === 1 ? -5 : 5), y0, 'f-arco'), fase(g, 0.4, 0.7));
    pts += some(ponto(X(dx), Y(dy), 'f-A', 4.5), i === 0 ? fase(E.copia, 0.45, 0.6) : tem);
    const y21 = y0 + 23, cor = luz > 0 ? 'm semh' : 'm p semh', visto = Math.max(luz, g > 0 ? 1 : 0);
    letras += some(texto(i === 1 ? cx - 11 : cx + 11, y21, N.zero, { c: 'semh', solto: true }), i === 3 ? 1 - fase(g, 0.02, 0.15) : 1);
    if (i === 3) { // os dois pontos da altura 1 descem para a altura −1, e só então o − entra na fórmula
      pts += [-1, 1].map((x) => some(ponto(X(x), Y(a), 'f-A', 4), visto)).join(''); letras += some(texto(cx + 52, Y(1) + 6, N.um, { c: 'semh', solto: true }), visto * (1 - fase(g, 0, 0.2))) + some(texto(cx + 54, Y(-1) + 7, '−1', { c: 'semh', solto: true }), fase(g, 0.75, 0.95)); o += some(seg(X(1), Y(1), cx + 44, Y(1), 'f-pj'), visto * (1 - fase(g, 0, 0.2))) + some(seg(X(1), Y(-1), cx + 42, Y(-1), 'f-pj'), fase(g, 0.75, 0.95));
      o += some(ret(cx - 28, f - 20, 15, 25, 'f-vez', 5), luz); letras += some(texto(cx - 11.5, f, 'f(x)', { c: cor, a: 'start', solto: true }), visto) + some(texto(cx - 20.4, f, '−', { c: cor, solto: true }), v); continue;
    }
    // no gráfico, o número do eixo em que o vértice vai parar; na fórmula, o lugar dele vazio, até ele chegar
    const alvo = i === 0 ? { x: cx - 50, y: Y(K) + 7, l: 'n' } : { x: i === 1 ? X(K) : X(-K) + 5, y: y21, l: 'n' }, largo = i === 2 ? 10 : 0;
    if (i === 0) o += some(seg(cx - 38, Y(K), cx, Y(K), 'f-pj'), visto);
    o += some(ret(alvo.x - 9.5 - largo, alvo.y - 20, 19 + largo, 25, 'f-vez', 5), luz); letras += some(i === 2 ? texto(alvo.x + 5.1, alvo.y, `−${N.k}`, { c: 'semh', a: 'end', solto: true }) : texto(alvo.x, alvo.y, N.k, { c: 'semh', solto: true }), visto * (i === 2 ? 1 : deixa(v)));
    const [pre, xk, pos] = [['f(x) +', cx + 33, ''], ['f(x −', cx + 24, ')'], ['f(x +', cx + 24, ')']][i];
    letras += some(texto(xk - 11, f, pre, { c: cor, a: 'end', solto: true }) + (pos ? texto(xk + 10, f, pos, { c: cor, a: 'start', solto: true }) : ''), i === 0 ? fase(visto, 0.5, 1) : visto) + (v >= 1 ? texto(xk, f, N.k, { c: cor, solto: true }) : '');
    o += some(caixinha(xk, f), luz);
    if (i === 0) letras += some(texto(cx, f, 'f(x) = x²', { c: 'm semh', solto: true }), Math.max(E.chega, E.copia > 0 ? 1 : 0) * (1 - fase(Math.max(luz, g > 0 ? 1 : 0), 0, 0.5)));
    // por que ele para ali: com o número do vértice no lugar do x, o parêntese dá 0
    if (i > 0) letras += some(mao(cx, y0 + 52, i === 1 ? `${N.k} − ${N.k} = ${N.zero}` : `−${N.k} + ${N.k} = ${N.zero}`, { c: 'semh' }), E['z' + n]);
    voo += viaja(v, alvo, { x: xk, y: f, l: 'm' }, N.k, i === 0 ? { sai: [0, 80], chega: [0, -48] } : { sai: [0, 26], chega: [0, -26] });
  }
  return o + papeis + letras + voo + pts;
};

/** a frase, embaixo do gráfico da vez, com a seta até o papel */
export const nota = (H, { k: m, pedacos, E }, { z = 1, extra = 0 } = {}) => {
  const { ex, ey, y0, c, t } = medidas(H, extra), min = Math.min(34, 26.2 / z), t1 = Math.max(28, min), t2 = Math.max(33, min), i = Math.max(0, m - 1), cx = c(i), larga = Math.max(fimDe(0, pedacos[0].t, t1), fimDe(0, pedacos[1].t, t2)), x = Math.min(cx - 64, 622 + extra / 2 - Math.max(larga, fimDe(0, pedacos[0].t, t1) + 24));
  const e = fimDe(x, pedacos[0].t, t1) + 8, q = suave(m ? E['g' + m] : 0), /* a ponta da seta vai junto com o papel */ px = cx + (i === 1 ? 2 * q : i === 2 ? -2 * q : 0) * ex + 2.7 * ex + 5, py = y0 - (i === 0 && m ? 2 * q : 0) * ey - (i === 3 ? 2.6 * (1 - 2 * q) : 0.9) * ey;
  return aoLado(pedacos, { x, y: t, cor: m ? 'sen' : '', seta: [[e, t - 8], i === 1 || i === 2 ? [e + 16, py + 14] : [Math.max(e, px) + 16, t - 14], [px, py]], t1, t2, salta: 34 });
};
