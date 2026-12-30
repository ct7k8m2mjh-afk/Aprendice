import { texto, ret, seg, caminho } from './ferramentas.mjs';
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
export const desc = 'Quadro dos divisores de 72, que é 2 ao cubo vezes 3 ao quadrado. As 4 colunas são as potências de 2, as 3 linhas são as potências de 3, e as 12 casas são os 12 divisores.';
export const alturas = [390, 360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const h = H >= 390 ? 84 : H >= 360 ? 74 : H >= 330 ? 64 : H >= 300 ? 54 : H >= 270 ? 45 : 36, w = 104, x0 = 150, t = 70;
  const cor = (t, c) => `<tspan style="fill:var(--lv-${c})">${t}</tspan>`;
  // o 2³ na cor das colunas e o 3² na cor das linhas
  let s = linha(320, 23, '72 = 2^{3} · 3^{2}').replace('>72 = 2<', `>72 = ${cor('2', 'sen')}<`).replace('>3<', `>${cor('3', 'sen')}<`).replace('>· 3<', `>· ${cor('3', 'cos')}<`).replace('>2</text>', `>${cor('2', 'cos')}</text>`);
  const cx = (i) => x0 + w * i + w / 2, cy = (j) => t + h * j + h / 2 + 7;
  for (let i = 0; i < 4; i++) s += linha(cx(i), 60, `2^{${i}}`, { c: 'm p' });
  for (let j = 0; j < 3; j++) {
    s += linha(x0 - 36, cy(j), `3^{${j}}`, { c: 'm cos' });
    for (let i = 0; i < 4; i++) s += ret(x0 + w * i + 3, t + h * j + 3, w - 6, h - 6, 'f-tri', 6) + texto(cx(i), cy(j), String(2 ** i * 3 ** j), { c: 'm semh', solto: true });
  }
  return s + texto(x0 + 2 * w, 23 + 30 * Math.ceil((t + 3 * h + 2) / 30), '4 colunas · 3 linhas = 12 divisores', { c: 'm' }).replace('4 colunas', cor('4 colunas', 'sen')).replace('3 linhas', cor('3 linhas', 'cos'));
};
