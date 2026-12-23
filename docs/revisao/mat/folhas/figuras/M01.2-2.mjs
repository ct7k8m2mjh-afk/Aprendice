import { texto, seg, area, caminho, pauta } from './ferramentas.mjs';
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
export const desc = 'Um quadrado de área 9 tem lado 3, que é a raiz quadrada de 9. Um cubo de volume 8 tem aresta 2, que é a raiz cúbica de 8.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const b = pauta(H - 62), u = Math.min(66, (b - 40) / 3), x0 = 62, L = 3 * u, y = b + 28;
  let s = area([[x0, b], [x0 + L, b], [x0 + L, b - L], [x0, b - L]], 'f-tri');
  for (let i = 0; i <= 3; i++) s += seg(x0 + i * u, b, x0 + i * u, b - L) + seg(x0, b - i * u, x0 + L, b - i * u);
  s += texto(x0 + L / 2, b - L - 11, 'área 9', { c: 'm', solto: true }) + linha(x0 + L / 2, y, 'lado = √{9} = 3', { c: 'm p' });
  const x1 = 372, C = 2 * u, d = u * .42;
  s += area([[x1, b], [x1 + C, b], [x1 + C, b - C], [x1, b - C]], 'f-tc') + area([[x1, b - C], [x1 + C, b - C], [x1 + C + 2 * d, b - C - 2 * d], [x1 + 2 * d, b - C - 2 * d]], 'f-tc') + area([[x1 + C, b], [x1 + C, b - C], [x1 + C + 2 * d, b - C - 2 * d], [x1 + C + 2 * d, b - 2 * d]], 'f-tc');
  for (let i = 0; i <= 2; i++) {
    s += seg(x1 + i * u, b, x1 + i * u, b - C) + seg(x1, b - i * u, x1 + C, b - i * u);
    s += seg(x1 + i * u, b - C, x1 + i * u + 2 * d, b - C - 2 * d) + seg(x1 + C, b - i * u, x1 + C + 2 * d, b - i * u - 2 * d);
    if (i) s += seg(x1 + i * d, b - C - i * d, x1 + C + i * d, b - C - i * d) + seg(x1 + C + i * d, b - i * d, x1 + C + i * d, b - C - i * d);
  }
  return s + texto(x1 + C / 2 + d, b - C - 2 * d - 11, 'volume 8', { c: 'm', solto: true }) + linha(x1 + C / 2 + d / 2, y, 'aresta = √[3]{8} = 2', { c: 'm cos' });
};
