import { texto, seg, area, ponto, circulo, reto } from './ferramentas.mjs';
export const desc = 'Quatro triângulos iguais. No do baricentro aparecem as medianas; no do incentro, as bissetrizes e a circunferência de dentro; no do circuncentro, as mediatrizes e a circunferência de fora; no do ortocentro, as alturas.';
export const alturas = [360, 330, 300];
const g = (a, b) => Math.atan2(a[1] - b[1], b[0] - a[0]) * 180 / Math.PI, meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cruza = (p, q, r, s) => { const d = (p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0]), a = p[0] * q[1] - p[1] * q[0], b = r[0] * s[1] - r[1] * s[0]; return [(a * (r[0] - s[0]) - (p[0] - q[0]) * b) / d, (a * (r[1] - s[1]) - (p[1] - q[1]) * b) / d]; };
const pe = (p, a, b) => { const t = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2; return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; };
export const desenho = (H) => {
  const alto = H / 2, R = Math.min(alto / 2 - 8, 78), rad = (x) => x * Math.PI / 180, vaz = (x) => x.replace('class="f-pj"', 'class="f-pj" style="fill:none"');
  const um = (cx, cy, nome, linhas, tipo) => {
    const [A, B, C] = [210, 330, 112].map((x) => [cx + R * Math.cos(rad(x)), cy - R * Math.sin(rad(x))]), T = [A, B, C], op = (i) => [T[(i + 1) % 3], T[(i + 2) % 3]];
    const lados = T.map((p, i) => seg(...p, ...T[(i + 1) % 3])).join('');
    let o = area(T, 'f-tri'), P;
    if (tipo === 'med') { P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]; o += lados + T.map((p, i) => { const m = meio(...op(i)); return seg(...p, ...m, 'f-arco') + ponto(...m, 'f-esp', 5); }).join(''); }
    if (tipo === 'bis') {
      const a = dist(B, C), b = dist(A, C), c = dist(A, B), p = a + b + c; P = [(a * A[0] + b * B[0] + c * C[0]) / p, (a * A[1] + b * B[1] + c * C[1]) / p];
      o += vaz(circulo(...P, A[1] - P[1], 'f-pj')) + lados + T.map((q, i) => { const [r, s] = op(i), t = dist(q, r) / (dist(q, r) + dist(q, s)); return seg(...q, r[0] + t * (s[0] - r[0]), r[1] + t * (s[1] - r[1]), 'f-arco'); }).join('');
    }
    if (tipo === 'mdt') { P = [cx, cy]; o += vaz(circulo(cx, cy, R, 'f-pj')) + lados + T.map((q, i) => { const [r, s] = op(i), m = meio(r, s), L = dist(P, m), v = [(P[0] - m[0]) / L, (P[1] - m[1]) / L]; return seg(m[0] - v[0] * 12, m[1] - v[1] * 12, P[0], P[1], 'f-arco') + reto(...m, g(m, P), g(m, s), 10) + ponto(...m, 'f-esp', 5); }).join(''); }
    if (tipo === 'alt') { P = cruza(A, pe(A, B, C), C, pe(C, A, B)); o += lados + T.map((q, i) => { const [r, s] = op(i), e = pe(q, r, s); return seg(...q, ...e, 'f-arco') + reto(...e, g(e, q), g(e, s), 10); }).join(''); }
    const yt = cy - 2, xt = cx + (cx < 320 ? R + 6 : R * 0.87 + 14);
    return o + ponto(...P, 'f-b2', 8) + texto(xt, yt, nome, { c: 'm', a: 'start' }) + texto(xt, yt + 30, linhas, { c: 'l', a: 'start' });
  };
  const x1 = 44 + R, x2 = 412, y1 = R + 6, y2 = y1 + alto;
  return um(x1, y1, 'Baricentro', 'medianas', 'med') + um(x2, y1, 'Incentro', 'bissetrizes', 'bis') + um(x1, y2, 'Circuncentro', 'mediatrizes', 'mdt') + um(x2, y2, 'Ortocentro', 'alturas', 'alt');
};
