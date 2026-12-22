import { texto, ret, caminho } from './ferramentas.mjs';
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
export const desc = 'Retângulo dos reais dividido em duas partes: racionais e irracionais. Dentro dos racionais estão os inteiros, e dentro dos inteiros, os naturais.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const b = H - 20, t = 10, nome = (x, y, s, c) => texto(x, y, s, { c: 'm semh ' + c, a: 'start', solto: true }), num = (x, y, s, c = '') => linha(x, y, s, { c: c + ' t', a: 'middle' });
  const k = (b - t) / 300, Y = (v) => t + v * k;
  let s = ret(44, t, 552, b - t, 'f-b0', 14) + ret(56, Y(38), 356, Y(290) - Y(38), 'f-tri', 14) + ret(424, Y(38), 160, Y(290) - Y(38), 'f-tc', 14);
  s += ret(68, Y(80), 236, Y(278) - Y(80), 'f-b0', 14) + ret(80, Y(122), 118, Y(266) - Y(122), 'f-b1', 14);
  s += nome(62, Y(27), 'Reais', '') + nome(74, Y(68), 'Racionais', 'p') + nome(438, Y(68), 'Irracionais', 'cos') + nome(84, Y(110), 'Inteiros', 'p');
  s += texto(139, Y(150), 'Naturais', { c: 'm semh', solto: true }).replace('<text ', '<text style="fill:var(--lv-p-ink)" ');
  for (const [x, y, v] of [[112, 188, '0'], [164, 188, '1'], [112, 236, '2'], [164, 236, '3']]) s += texto(x, Y(y), v, { c: 'm semh', solto: true }).replace('<text ', '<text style="fill:var(--lv-p-ink)" ');
  s += linha(250, Y(166), '−1') + linha(250, Y(212), '−2') + linha(250, Y(256), '−3');
  s += linha(358, Y(130), '0,75') + linha(358, Y(186), '0,333…') + linha(358, Y(242), '−2,5');
  return s + linha(504, Y(130), '√{2}', { c: 'm cos' }) + linha(504, Y(186), '√{5}', { c: 'm cos' }) + linha(504, Y(242), 'π', { c: 'm cos' });
};
