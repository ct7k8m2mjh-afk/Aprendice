import { texto, seg, ret, caminho, pauta } from './ferramentas.mjs';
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
export const desc = 'Tabela da multiplicação de raiz de 3 mais raiz de 2 por raiz de 3 menos raiz de 2: 3, menos raiz de 6, mais raiz de 6 e menos 2. Os dois do meio se cancelam e sobra 3 menos 2, que é 1.';
export const alturas = [270, 240, 210];
export const desenho = (H) => {
  const h = H >= 270 ? 60 : H >= 240 ? 60 : 45, t = 55, x0 = 150, w = 190;
  let s = '';
  const cx = (i) => x0 + w * i + w / 2, cy = (j) => t + h * j + h / 2 + 7;
  s += linha(cx(0), t - 14, '√{3}') + linha(cx(1), t - 14, '−√{2}') + linha(x0 - 40, cy(0), '√{3}') + linha(x0 - 40, cy(1), '+√{2}');
  [[0, 0, '3', 1], [1, 0, '−√{6}', 0], [0, 1, '+√{6}', 0], [1, 1, '−2', 1]].forEach(([i, j, v, fica]) => {
    s += ret(x0 + w * i + 3, t + h * j + 3, w - 6, h - 6, fica ? 'f-tri' : 'f-tc') + linha(cx(i), cy(j), v, { c: fica ? 'm p' : 'm cos' });
    if (!fica) s += seg(cx(i) - 36, cy(j) + 6, cx(i) + 36, cy(j) - 20, 'f-r').replace('/>', ' style="stroke:var(--lv-cos)"/>');
  });
  const y = t + 2 * h;
  s += texto(x0 + w, y + 28, 'os do meio se cancelam', { c: 'cos' }) + linha(x0 + w, y + 58, '(√{3} + √{2}) · (√{3} − √{2}) = 3 − 2 = 1').replace('3 − 2', '<tspan style="fill:var(--lv-sen)">3 − 2</tspan>');
  return s;
};
