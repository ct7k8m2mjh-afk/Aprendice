import { texto, seg, ret, seta, pauta, fracao, caminho } from './ferramentas.mjs';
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
export const desc = 'Colunas com os valores de 2 elevado a 3, 2, 1, 0 e menos 1: 8, 4, 2, 1 e um meio. A cada passo o expoente desce 1 e o valor é dividido por 2.';
export const alturas = [330, 300, 270, 240, 210, 180];
export const desenho = (H) => {
  const chao = pauta(H - 62), u = (chao - 34) / 8, xs = [92, 205, 318, 431, 544], v = [8, 4, 2, 1, .5], e = ['3', '2', '1', '0', '−1'];
  let s = seg(44, chao, 596, chao, 'f-ax');
  xs.forEach((x, i) => {
    const y = chao - v[i] * u, c = i < 3 ? 'm p' : 'm cos';
    s += ret(x - 34, y, 68, v[i] * u, i < 3 ? 'f-b1' : 'f-b2', 3);
    s += i < 4 ? texto(x, y - 9, String(v[i]), { c: 'm', solto: true }) : fracao(x, y - 31, '1', '2', { c: 'm' });
    s += linha(x, chao + 28, '2^{' + e[i] + '}', { c });
    if (i < 4) s += seta(x + 26, chao + 22, xs[i + 1] - 24, chao + 22, 'f-ax') + texto((x + xs[i + 1]) / 2, chao + 58, '÷ 2', { c: 'l' });
  });
  return s;
};
