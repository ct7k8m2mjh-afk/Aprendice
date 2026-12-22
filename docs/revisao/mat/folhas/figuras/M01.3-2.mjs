import { texto, seg, seta, ponto, caminho, ponta, pauta } from './ferramentas.mjs';
/** conta numa linha só: ^{expoente}, _{índice}, √{raiz} e √[3]{raiz}. A largura de cada letra é a da fonte do site. */
const LM = { 0: 13.8, 1: 8.4, 2: 12.5, 3: 13.2, 4: 13.5, 5: 12.9, 6: 13.2, 7: 11.6, 8: 13.3, 9: 13.2, ' ': 4.2, '=': 13.6, '−': 13.6, '+': 13.6, '·': 6.4, ',': 6.7, '.': 6.4, '(': 7.2, ')': 7.2, i: 5, j: 5, l: 5, r: 7.9, t: 7.5, f: 7.5, m: 18.5, w: 17.2, I: 5.2, M: 18.5, '≈': 13.6, '→': 20, '÷': 13.6, ':': 6.4 };
const larg = (s, c) => [...s].reduce((a, x) => a + (LM[x] || (/[A-Z]/.test(x) ? 14 : 12)), 0) * (/\bm\b/.test(c) ? 1 : .82);
const linha = (x, y, s, { c = 'm', a = 'middle' } = {}) => {
  const k = /\bm\b/.test(c) ? 1 : .86, cor = /\bcos\b/.test(c) ? 'var(--lv-cos)' : /\bsen\b/.test(c) ? 'var(--lv-sen)' : /\bp\b/.test(c) ? 'var(--lv-p)' : 'var(--tinta)', P = [];
  let w = 0;
  const poe = (t, dy = 0, z = 1) => { while (t[0] === ' ') { w += larg(' ', c) * z; t = t.slice(1); } if (!t) return; P.push([w, dy, t, z]); w += larg(t, c) * z; };
  for (const m of s.matchAll(/\^\{([^}]*)\}|_\{([^}]*)\}|√(?:\[(\d)\])?\{([^}]*)\}|[^\^_√]+/g)) {
    if (m[1] !== undefined) { w += 1; poe(m[1], -8 * k, .7); w += 1; }
    else if (m[2] !== undefined) { w += 1; poe(m[2], 5, .7); w += 1; }
    else if (m[4] !== undefined) { if (m[3]) { poe(m[3], -9 * k, .62); w -= 3 * k; } const i = w; w += 14 * k; poe(m[4]); w += 3; P.push([i, 0, null, w - i]); }
    else poe(m[0]);
  }
  const x0 = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x;
  return P.map(([dx, dy, t, z]) => t === null
    ? caminho(`M${(x0 + dx).toFixed(1)} ${(y - 7 * k).toFixed(1)}l${3 * k} ${-2 * k} ${4.5 * k} ${9 * k} ${5.5 * k} ${-20 * k}H${(x0 + dx + z).toFixed(1)}`).replace('fill:none', `fill:none;stroke-width:2;stroke:${cor}`)
    : texto(x0 + dx, y + dy, t, { c: c + ' semh', a: 'start', solto: true }).replace('<text ', z === 1 ? '<text ' : `<text style="font-size:${((/\bm\b/.test(c) ? 21 : 18) * z).toFixed(1)}px" `)).join('');
};
export const desc = 'Escala de 10 ao cubo a 10 à quarta. O meio, em vezes, é 3,16 vezes 10 ao cubo: de cada lado dele se multiplica por 3,16. O número 2 vezes 10 ao cubo fica antes do meio e vai para 10 ao cubo; 4 vezes 10 ao cubo passa do meio e vai para 10 à quarta.';
export const alturas = [360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const y = pauta(H - 98), a = 92, L = 456, X = (v) => a + L * Math.log10(v), m = X(Math.sqrt(10));
  const trecho = (p, q, cor) => seta(p, y + 67, q, y + 67, 'f-ax').replace('class="f-ax"', `class="f-ax" style="stroke:var(--lv-${cor})"`).replace('<polygon ', `<polygon style="fill:var(--lv-${cor})" `);
  let s = seg(a, y, m, y, 'f-sen') + seg(m, y, a + L, y, 'f-cos') + seg(m, y - 30, m, y + 38);
  s += seg(a, y - 12, a, y + 4) + seg(a + L, y - 12, a + L, y + 4);
  s += linha(a, y + 28, '10^{3}', { c: 'm sen' }) + linha(a + L, y + 28, '10^{4}', { c: 'm cos' }) + linha(m, y + 58, '3,16 · 10^{3}') + texto(m, y + 88, 'meio, em vezes', { c: 'l' }) + texto((a + m) / 2 - 14, y + 58, 'vezes 3,16', { c: 'sen' }) + texto((m + a + L) / 2 + 14, y + 58, 'vezes 3,16', { c: 'cos' }) + trecho(a + 6, m - 66, 'sen') + trecho(m + 66, a + L - 6, 'cos');
  const alto = Math.min(170, (y - 50) / .75);
  const vai = (x1, x2, cor, t) => caminho(`M${x1.toFixed(1)} ${y - 14}C${(x1 + (x2 - x1) * .12).toFixed(1)} ${(y - 14 - alto).toFixed(1)} ${(x2 - (x2 - x1) * .12).toFixed(1)} ${(y - 14 - alto).toFixed(1)} ${x2.toFixed(1)} ${y - 24}`).replace('fill:none', `fill:none;stroke:var(--lv-${cor})`) + ponta(x2, y - 20, 270).replace('<polygon ', `<polygon style="fill:var(--lv-${cor})" `) + linha((x1 + x2) / 2, y - 24 - alto * .75, t, { c: cor });
  s += vai(X(2), a, 'sen', 'fica 10^{3}') + vai(X(4), a + L, 'cos', 'sobe para 10^{4}');
  s += ponto(X(2), y) + ponto(X(4), y).replace('<circle ', '<circle style="fill:var(--lv-cos)" ');
  return s + linha(X(2), y + 28, '2 · 10^{3}', { c: 'm sen' }) + linha(X(4) + 14, y + 28, '4 · 10^{3}', { c: 'm cos' });
};
