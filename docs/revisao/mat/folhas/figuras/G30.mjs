import { texto, seg, area, ret, caminho, pauta } from './ferramentas.mjs';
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
export const desc = 'Um quadrado de área 50 dividido em 25 quadradinhos de área 2: o lado, raiz de 50, tem 5 lados de raiz de 2. Um quadrado de área 8 dividido em 4 quadradinhos de área 2: o lado, raiz de 8, tem 2 lados de raiz de 2.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const b = pauta(H - 62), u = Math.min(46, (b - 38) / 5);
  let s = '';
  for (const [x, n, alto, baixo] of [[104, 5, '25 quadradinhos de área 2', '√{50} = 5√{2}'], [430, 2, '4 quadradinhos de área 2', '√{8} = 2√{2}']]) {
    const L = n * u;
    s += area([[x, b], [x + L, b], [x + L, b - L], [x, b - L]], 'f-tri') + area([[x, b], [x + u, b], [x + u, b - u], [x, b - u]], 'f-tc');
    for (let i = 0; i <= n; i++) s += seg(x + i * u, b, x + i * u, b - L).replace('/>', ' style="stroke-width:1.6"/>') + seg(x, b - i * u, x + L, b - i * u).replace('/>', ' style="stroke-width:1.6"/>');
    s += seg(x, b, x + L, b, 'f-sen') + seg(x, b, x, b - u, 'f-cos');
    s += texto(x + u / 2, b - u / 2 + 7, '2', { c: 'm semh', solto: true }) + linha(x - 12, b - u / 2 + 7, '√{2}', { c: 'm cos', a: 'end' });
    s += texto(x + L / 2, b - L - 12, alto, { solto: true }) + linha(x + L / 2, b + 28, baixo, { c: 'm sen' });
  }
  return s;
};
