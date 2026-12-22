import { texto, ret, circulo, areaLivre, areaLivre as al, caminho } from './ferramentas.mjs';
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
export const desc = 'Quatro diagramas de dois círculos com a parte pintada: na união, os dois círculos; na interseção, o meio; na diferença A menos B, só a parte de A fora de B; no complementar de A, tudo fora de A.';
export const alturas = [360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const n = (x) => x.toFixed(1), w = 262, gx = 28, h = (H - 4 - 70) / 2; let s = '';
  ['A ∪ B', 'A ∩ B', 'A − B', 'A^{c}'].forEach((t, i) => {
    const x = 44 + (i % 2) * (w + gx), y = 4 + Math.floor(i / 2) * (h + 35), cy = y + h / 2, r = h / 2 - 9, d = r * .58, cx = x + w / 2, a = cx - d, b = cx + d, m = Math.sqrt(r * r - d * d), R = `${n(r)} ${n(r)}`;
    const cir = (c) => `M${n(c - r)} ${n(cy)}A${R} 0 1 0 ${n(c + r)} ${n(cy)}A${R} 0 1 0 ${n(c - r)} ${n(cy)}Z`, lente = `M${n(cx)} ${n(cy - m)}A${R} 0 0 1 ${n(cx)} ${n(cy + m)}A${R} 0 0 1 ${n(cx)} ${n(cy - m)}Z`;
    s += ret(x, y, w, h, i === 3 ? 'f-b2' : 'f-b0', 8);
    if (i === 3) s = s.replace(/<rect class="f-b2"([^>]*)\/>$/, '<rect class="f-tc" style="stroke:var(--lv-caixa)"$1/>') + al(cir(a), 'f-b0').replace('<path ', '<path style="stroke:none" ');
    if (i === 0) s += al(cir(a), 'f-tc') + al(cir(b), 'f-tc');
    if (i === 1) s += al(lente, 'f-tc');
    if (i === 2) s += al(cir(a), 'f-tc') + al(lente, 'f-b0').replace('<path ', '<path style="stroke:none" ');
    s += circulo(a, cy, r) + circulo(b, cy, r) + texto(a - r * .55, cy + 6, 'A', { c: 'semh', solto: true }) + texto(b + r * .55, cy + 6, 'B', { c: 'semh', solto: true });
    s += linha(cx, y + h + 25, t, { c: 'm cos' });
  });
  return s;
};
