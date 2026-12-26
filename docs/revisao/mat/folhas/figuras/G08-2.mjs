import { texto, seg, ponto, caminho } from './ferramentas.mjs';
export const desc = 'Quatro parábolas, cada uma com o foco F e a diretriz d: a que abre para cima, a que abre para baixo, a que abre para a direita e a que abre para a esquerda. O foco fica sempre dentro da abertura, e a diretriz, do outro lado do vértice.';
export const alturas = [420, 390, 360, 330, 300, 270, 240];
const n = (x) => Math.round(x * 10) / 10;
export const desenho = (H) => {
  // cada quadro: o vértice no meio, foco a k px dele e a diretriz a k px do outro lado
  const alt = (H - 20) / 2, xs = [182, 458], kv = Math.min(20, alt / 8), nomes = ['para cima', 'para baixo', 'para a direita', 'para a esquerda'];
  let o = '';
  [90, -90, 0, 180].forEach((g, i) => {
    const k = g % 180 ? kv : Math.min(15, kv), cx = xs[i % 2], y0 = 8 + (alt + 6) * Math.floor(i / 2), cy = y0 + 32 + (alt - 38) / 2, a = g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    // eixo t ao longo da abertura, u de lado; t = u²/(4k)
    const meia = (alt - 46) / 2, tm = g % 180 ? 2 * meia - k : Math.min(118, meia * meia / (4 * k)), um = g % 180 ? Math.sqrt(4 * k * tm) : meia, des = (tm - k) / 2, L = g % 180 ? 118 : meia + 2;
    const pt = (t, u) => [cx + (t - des) * c - u * s, cy - (t - des) * s - u * c];
    const tmax = um * um / (4 * k); let d = '';
    for (let j = 0; j <= 60; j++) { const u = -um + 2 * um * j / 60, q = pt(u * u / (4 * k), u); d += (j ? 'L' : 'M') + n(q[0]) + ' ' + n(q[1]); }
    o += seg(...pt(-k, -L), ...pt(-k, L), 'f-r') + seg(...pt(-k, 0), ...pt(Math.max(tmax, 3 * k), 0), 'f-pj') + caminho(d, 'f-arco') + ponto(...pt(k, 0), 'f-b2', 6) + ponto(...pt(0, 0), 'f-A', 5);
    o += texto(cx, y0 + 18, nomes[i], { c: 'm', solto: true });
    const f = pt(k, 0), v = g % 180 ? [f[0] + 13, f[1] + 7, 'start'] : [f[0] + 9 * c, f[1] - 8, c > 0 ? 'start' : 'end'], w = g % 180 ? [cx + L + 8, pt(-k, 0)[1] + 6, 'start'] : [pt(-k, 0)[0] - 10 * c, cy + meia + 2, c > 0 ? 'end' : 'start'];
    o += texto(v[0], v[1], 'F', { c: 'cos', a: v[2], solto: true }) + texto(w[0], w[1], 'd', { c: 'l', a: w[2], solto: true });
  });
  return o;
};
