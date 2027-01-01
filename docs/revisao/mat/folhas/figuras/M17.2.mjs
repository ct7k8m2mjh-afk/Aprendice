import { texto, seg, seta, ret, caminho, ponta } from './ferramentas.mjs';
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
export const desc = 'O 13 dividido por 2 seguidas vezes: 13, 6, 3, 1 e 0, com restos 1, 0, 1 e 1. Lidos de baixo para cima, os restos formam 1101 na base 2.';
export const alturas = [390, 360, 330, 300, 270, 240];
export const desenho = (H) => {
  const g = H >= 390 ? 72 : H >= 360 ? 63 : H >= 330 ? 54 : H >= 300 ? 46 : H >= 270 ? 40 : 34, t = 58, linhas = [[13, 6, 1], [6, 3, 0], [3, 1, 1], [1, 0, 1]], x = [140, 280, 412]; let s = '';
  s += texto(x[0], 24, 'divida por 2', { c: 'l', solto: true }) + texto(x[1], 24, 'dá', { c: 'l', solto: true }) + texto(x[2], 24, 'resto', { c: 'cos', solto: true });
  linhas.forEach(([n, q, r], i) => {
    const y = t + i * g;
    s += linha(x[0], y, `${n} ÷ 2`) + linha(x[1], y, String(q)) + ret(x[2] - 19, y - 23, 38, 31, 'f-tc', 6) + linha(x[2], y, String(r), { c: 'm cos' });
    if (i < 3) s += seta(x[1] - 14, y - 2, x[0] - (n > 9 ? 12 : 12), y + g - 21, 'f-ax');
  });
  const y1 = t + 3 * g - 6, X = x[2] + 50;
  s += seg(X, y1, X, t - 14, 'f-cos').replace('/>', ' style="stroke-width:3"/>') + ponta(X, t - 14, 90).replace('<polygon ', '<polygon style="fill:var(--lv-cos)" ');
  s += texto(X + 14, (t + y1) / 2 - 8, 'leia de baixo', { a: 'start', c: 'cos', solto: true }) + texto(X + 14, (t + y1) / 2 + 16, 'para cima', { a: 'start', c: 'cos', solto: true });
  const yf = 23 + 30 * Math.ceil((t + 3 * g + 34 - 23) / 30);
  return s + linha(300, yf, '13 = (1101)_{2}', { c: 'm' }).replace('1101', '<tspan style="fill:var(--lv-cos)">1101</tspan>');
};
