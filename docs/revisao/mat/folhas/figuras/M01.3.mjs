import { texto, ret, caminho, ponta, pauta } from './ferramentas.mjs';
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
export const desc = 'Em 450 000, a vírgula anda 5 casas para a esquerda: 4,5 vezes 10 elevado a 5. Em 0,00032, a vírgula anda 4 casas para a direita: 3,2 vezes 10 elevado a menos 4.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const g = 44, x0 = 50, h = 54, bloco = H >= 300 ? 150 : 120;
  const grande = (x, y, t, z, cor) => texto(x, y, t, { c: 'm semh', solto: true }).replace('<text ', `<text style="font-size:${z}px;fill:var(--${cor})" `);
  const lin = (topo, ds, de, ate, cor, t1, t2) => {
    const passo = ate > de ? 1 : -1, X = (k) => x0 + k * g, y = topo - 4;
    let s = ds.map((d, i) => ret(X(i) + 2, topo, g - 4, h, 'f-b0', 6) + grande(X(i) + g / 2, topo + 38, d, 31, 'tinta')).join('');
    for (let k = de; k !== ate; k += passo) s += caminho(`M${X(k)} ${y}Q${X(k + passo / 2)} ${y - 36} ${X(k + passo)} ${y - (k + passo === ate ? 5 : 0)}`).replace('fill:none', `fill:none;stroke:var(--lv-${cor})`);
    s += ponta(X(ate), y + 4, 270).replace('<polygon ', `<polygon style="fill:var(--lv-${cor})" `);
    s += grande(X(de), topo + 44, ',', 40, 'lapis') + grande(X(ate), topo + 44, ',', 48, 'lv-' + cor);
    return s + texto(352, topo + 16, t1, { a: 'start', c: cor }) + linha(352, topo + 48, t2, { a: 'start', c: 'm ' + cor });
  };
  const a = 37;
  return lin(a, ['4', '5', '0', '0', '0', '0'], 6, 1, 'p', '5 casas para a esquerda', '450 000 = 4,5 · 10^{5}') + lin(a + bloco, ['0', '0', '0', '0', '3', '2'], 1, 5, 'cos', '4 casas para a direita', '0,00032 = 3,2 · 10^{−4}');
};
