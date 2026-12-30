/**
 * Mover e virar: os quatro gráficos pequenos da página, um por vez. Em cada um a curva azul sai de cima da tracejada, que é x². O 2 sai
 * da fórmula e vai para o gráfico (dono, 30/12/2026): fora do parêntese ele é altura, e a curva sobe 2; dentro, ele é o x que faz o
 * parêntese dar 0, e é ali que o vértice vai parar. No último, cada ponto troca de lado do eixo.
 */
import { texto, some, seg, seta, ponto, ret, plano, viaja, caixinha, deixa, caminho } from './ferramentas.mjs';
import { monta } from './tempo.mjs';
export const cena = 'M05.3-3';
export const desc = 'Quatro gráficos pequenos; o tracejado é x². Em f(x) + 2, a curva sobe 2. Em f(x − 2), o parêntese dá 0 no x = 2, e a curva vai para a direita. Em f(x + 2), dá 0 no x = −2, e ela vai para a esquerda. Em −f(x), ela vira para baixo.';
export const alturas = [330, 300, 270, 240, 210];
const K = 2, R = 2.3, /* até onde vai cada curva, para os dois lados */ MEIO = 5.1; // MEIO: metade da largura do 2, para o − encostar sem o 2 sair do lugar
export const numeros = () => ({ k: K, menos: -K, zero: 0 });
export const dados = ['k', 'zero']; // o que a frase dá de saída
const G = (i, com) => ({ ['v' + i]: { ate: 1, em: 1, reto: true, conta: 0.15 }, ['g' + i]: { ate: 1, em: 1.4, reto: true, depois: 'v' + i } });
export const roteiro = {
  comeco: { base: 1, tudo: 0, a1: 0, a2: 0, a3: 0, a4: 0, v1: 0, v2: 0, v3: 0, g1: 0, g2: 0, g3: 0, g4: 0 },
  momentos: [
    { fala: 'Tracejado: f(x) = x², vértice no {zero}.', luz: { tudo: 1 } },
    { fala: ['Com + {k} fora do f(x):', { com: 'g1', t: ' sobe {k}.' }], luz: { a1: 1 }, move: G(1) },
    { fala: ['x − {k} dá {zero}', { com: 'g2', t: ' se x = {k}: vai à direita.' }], luz: { a2: 1 }, move: G(2) },
    { fala: ['x + {k} dá {zero}', { com: 'g3', t: ' se x = {menos}: vai à esquerda.' }], luz: { a3: 1 }, move: G(3) },
    { fala: ['O − troca o sinal da altura:', { com: 'g4', t: ' vira.' }], luz: { a4: 1 }, move: { g4: { ate: 1, em: 1.6, reto: true }, a4: { ate: 0, em: 0.25, depois: 'g4', apos: 0.6 } } },
  ],
};
export const linha = monta(roteiro, numeros);

const lim = (x) => Math.max(0, Math.min(1, x)), fase = (q, a, b) => lim((q - a) / (b - a)), suave = (p) => p * p * (3 - 2 * p);
/** o palco: a mesma escala da figura de sempre */
export const medidas = (H) => { const y0 = 25 + 30 * Math.round(((H - 72) * 0.64 - 19) / 30); return { ex: 14, y0, ey: Math.min((y0 - 8) / 6, (H - y0 - 70) / 3), L: 138, c: (i) => 44 + 138 * i + 69 }; };

export const desenho = (H, E = linha.fim) => {
  const { ex, y0, ey, c } = medidas(H), N = numeros(), diz = ['sobe', 'direita', 'esquerda', 'vira'];
  let o = '', letras = '', voo = '', pts = '';
  const risca = (p, f, a, b, cls) => caminho(Array.from({ length: 61 }, (_, i) => { const x = a + (b - a) * i / 60; return (i ? 'L' : 'M') + p.X(x).toFixed(1) + ' ' + p.Y(f(x)).toFixed(1); }).join(''), cls);
  for (let i = 0; i < 4; i++) {
    const cx = c(i), p = plano({ x0: cx, y0, ex, ey, de: -4, ate: 4, baixo: -3, cima: i % 3 ? 4.2 : 6 }), { X, Y } = p, g = E['g' + (i + 1)], v = i < 3 ? E['v' + (i + 1)] : 0, q = suave(g), luz = E['a' + (i + 1)];
    o += seg(X(-4.2), y0, X(4.2), y0, 'f-ax') + seg(cx, Y(-3), cx, Y(6), 'f-ax') + risca(p, (x) => x * x, -R, R, 'f-pj').replace('fill:none', 'fill:none;stroke-width:2');
    // a curva azul: começa em cima da tracejada e anda até o lugar dela
    const dx = i === 1 ? K * q : i === 2 ? -K * q : 0, dy = i === 0 ? K * q : 0, a = i === 3 ? 1 - 2 * q : 1, r1 = i === 0 ? Math.sqrt(R * R - K) : i === 3 ? Math.sqrt(3) : R, r = R + (r1 - R) * q, vez = Math.max(luz, g > 0 ? 1 : 0);
    o += some(risca(p, (x) => a * (x - dx) ** 2 + dy, dx - r, dx + r, 'f-arco'), vez);
    // a seta mostra quanto o vértice andou
    if (g > 0.12 && i === 0) o += seta(cx, y0, cx, Y(dy), 'f-arco'); if (g > 0.12 && (i === 1 || i === 2)) o += seta(cx, y0, X(dx), y0, 'f-arco');
    pts += some(ponto(X(dx), Y(dy), 'f-A', 5), Math.max(vez * (g < 1 ? 1 : luz), E.tudo));
    if (i === 3) pts += [-1.5, 1.5].map((x) => some(ponto(X(x), Y(a * x * x), 'f-A', 4), luz)).join(''); // dois pontos mostram a altura trocando de sinal
    // no 2 e no −2, o parêntese dá 0: a conta fica escrita embaixo
    if (i === 1 || i === 2) letras += some(texto(cx + 7, y0 + 46, i === 1 ? `${N.k} − ${N.k} = ${N.zero}` : `−${N.k} + ${N.k} = ${N.zero}`, { c: 'l semh', a: 'start', solto: true }), fase(g, 0.4, 0.8));
    // o nome, com o 2 numa peça à parte: é ele que sai da fórmula e vai para o gráfico
    const y = H - 40, ox = i === 2 ? cx + 13 : cx - (i === 3 && g > 0.5 ? 28 : 13); letras += some(texto(cx, H - 10, diz[i]), fase(g, 0.3, 0.6)) + some(texto(ox, y0 + 21, N.zero, { c: 'semh', solto: true }), i === 3 ? Math.max(1 - fase(g, 0, 0.2), fase(g, 0.85, 1)) : 1); // na última, a curva passa por cima do 0: ele sai e volta ao lado dela
    if (i === 3) { const cor = luz > 0 ? 'm semh' : 'm p semh'; letras += texto(cx - 20.4, y, '−', { c: cor, solto: true }) + texto(cx - 11.5, y, 'f(x)', { c: cor, a: 'start', solto: true }); o += some(ret(cx - 28, y - 20, 15, 25, 'f-vez', 5), luz); continue; }
    const cor = luz > 0 ? 'm semh' : 'm p semh', [pre, xk, pos] = [['f(x) +', cx + 33, ''], ['f(x −', cx + 24, ')'], ['f(x +', cx + 24, ')']][i], alvo = i === 0 ? { x: cx + 35, y: Y(K) + 7, l: 'n' } : { x: i === 1 ? X(K) : X(-K) + 5, y: y0 + 21, l: 'n' };
    letras += texto(xk - 11, y, pre, { c: cor, a: 'end', solto: true }) + (pos ? texto(xk + 8.5, y, pos, { c: cor, a: 'start', solto: true }) : '') + some(texto(xk, y, N.k, { c: cor, solto: true }), deixa(v));
    const neg = i === 2 ? fase(v, 0.5, 0.8) : 0; // o − do −2 já espera o 2, para ele nunca pousar sozinho à esquerda do 0
    o += some(ret(xk - 7.5, y - 20, 15, 25, 'f-vez', 5), luz) + (v >= 1 || neg ? some(ret(alvo.x - 9.5 - (i === 2 ? 10 : 0), alvo.y - 20, 19 + (i === 2 ? 10 : 0), 25, 'f-vez', 5), luz * (v >= 1 ? 1 : neg)) : '');
    voo += viaja(v, { x: xk, y, l: 'm' }, alvo, N.k, { sai: [0, -30], chega: [0, i === 0 ? 40 : 26] });
    if (i === 0) o += some(seg(cx, Y(K), cx + 25, Y(K), 'f-pj'), fase(v, 0.6, 0.95)); // a altura 2, onde o vértice vai parar
    letras += (neg > 0 ? some(texto(alvo.x - MEIO, alvo.y, '−', { c: 'semh', a: 'end', solto: true }), neg) : '') + (v >= 1 ? texto(alvo.x, alvo.y, N.k, { c: 'semh', solto: true }) : '');
  }
  return o + pts + letras + voo;
};
