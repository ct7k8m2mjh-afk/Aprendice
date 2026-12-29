/**
 * SÓLIDO QUE SE MOVE, em SVG. Só contas (funções puras): roda no navegador e nos testes.
 * Projeção paralela qualquer: duas linhas u (direita da tela) e v (cima da tela). O olho está na direção d = u × v,
 * porque u·d = v·d = 0: andar em d não muda o lugar na tela. Serve para a câmera que gira e para a cavaleira do livro.
 */
import { area, seg, acende } from './ferramentas.mjs';
export const soma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const dif = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vez = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const mod = (a) => Math.hypot(...a);
export const uni = (a) => vez(a, 1 / mod(a));
export const rad = (g) => g * Math.PI / 180;
/** gira p de `ang` radianos em volta da reta que passa por o na direção unitária k (Rodrigues) */
export const gira = (p, o, k, ang) => {
  const r = dif(p, o), c = Math.cos(ang), s = Math.sin(ang);
  return soma(o, soma(soma(vez(r, c), vez(cruz(k, r), s)), vez(k, dot(k, r) * (1 - c))));
};
/** câmera por azimute (em volta do eixo z) e elevação, em graus; el = 90 olha de cima */
export const camera = (az, el) => { const a = rad(az), e = rad(el); return olho([Math.cos(a), Math.sin(a), 0], [-Math.sin(e) * Math.sin(a), Math.sin(e) * Math.cos(a), Math.cos(e)]); };
/** qualquer projeção paralela pelas linhas u e v */
export const olho = (u, v) => ({ u, v, d: cruz(u, v), tela: (p) => [dot(u, p), dot(v, p)] });

/* ---- polígonos na tela (convexos) */
const lado2 = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
export const area2 = (Q) => Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
const dentro = (Q, p, folga) => { const s = Math.sign(area2(Q)); return Q.every((a, i) => { const b = Q[(i + 1) % Q.length]; return s * lado2(a, b, p) > folga * Math.hypot(b[0] - a[0], b[1] - a[1]); }); };
/** pedaço comum de dois polígonos convexos (Sutherland-Hodgman) */
export const comum = (A, B) => {
  const s = Math.sign(area2(B)); let o = A;
  for (let i = 0; i < B.length && o.length; i++) {
    const a = B[i], b = B[(i + 1) % B.length], e = o; o = [];
    e.forEach((p, j) => { const q = e[(j + 1) % e.length], x = s * lado2(a, b, p), y = s * lado2(a, b, q); if (x >= 0) o.push(p); if (x * y < 0) { const t = x / (x - y); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } });
  }
  return o;
};
const normal = (F) => cruz(dif(F[1], F[0]), dif(F[2], F[0]));
/** quanto se anda de p em direção ao olho até o plano da face (negativo: a face está atrás de p) */
const ate = (F, n, d, p) => dot(n, dif(F[0], p)) / dot(n, d);

/**
 * LINHA ESCONDIDA EXATA. A aresta A→B é cortada em todo lugar onde a resposta pode mudar: onde ela cruza, na tela, a borda
 * de uma face, e onde fura o plano de uma face. Em cada pedaço basta olhar o ponto do meio: ele está escondido se, andando
 * em direção ao olho, bate numa face. Devolve [{a, b, ve}] com a e b em pontos 3D.
 */
export function trechos(A, B, faces, cam) {
  const c = [0, 1], a2 = cam.tela(A), b2 = cam.tela(B), D = dif(B, A), L = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]);
  if (L < 1e-9) return [];
  const F = faces.map((f) => ({ f, n: uni(normal(f)), q: f.map(cam.tela) })).filter((x) => Math.abs(dot(x.n, cam.d)) > 1e-5);
  for (const { f, n, q } of F) {
    q.forEach((p, i) => { const r = q[(i + 1) % q.length], x = lado2(p, r, a2), y = lado2(p, r, b2); if (Math.abs(x - y) > 1e-12) { const t = x / (x - y); if (t > 0 && t < 1) c.push(t); } });
    const k = dot(n, D); if (Math.abs(k) > 1e-9) { const t = dot(n, dif(f[0], A)) / k; if (t > 0 && t < 1) c.push(t); }
  }
  c.sort((x, y) => x - y);
  const o = [];
  for (let i = 1; i < c.length; i++) {
    if (c[i] - c[i - 1] < 1e-4) continue; // menos de 0,02 px: não se vê
    const m = soma(A, vez(D, (c[i] + c[i - 1]) / 2)), m2 = cam.tela(m);
    const ve = !F.some(({ f, n, q }) => ate(f, n, cam.d, m) > 1e-5 && dentro(q, m2, 1e-6));
    const u = o[o.length - 1];
    if (u && u.ve === ve) u.t1 = c[i]; else o.push({ t0: c[i - 1], t1: c[i], ve });
  }
  return o.map(({ t0, t1, ve }) => ({ a: soma(A, vez(D, t0)), b: soma(A, vez(D, t1)), ve }));
}
/** ordem de pintar as faces: de trás para a frente. Cada par que se cobre na tela é comparado num ponto comum aos dois. */
export function ordem(faces, cam) {
  const n = faces.length, Q = faces.map((f) => f.map(cam.tela)), N = faces.map(normal), antes = faces.map(() => new Set());
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (Math.abs(area2(Q[i])) < 1e-6 || Math.abs(area2(Q[j])) < 1e-6) continue;
    const c = comum(Q[i], Q[j]); if (c.length < 3 || Math.abs(area2(c)) < 1e-7) continue;
    const g = c.reduce((s, p) => [s[0] + p[0] / c.length, s[1] + p[1] / c.length], [0, 0]);
    // um ponto 3D qualquer que cai em g na tela: resolve a·u + b·v (u e v podem não ser perpendiculares)
    const uu = dot(cam.u, cam.u), vv = dot(cam.v, cam.v), uv = dot(cam.u, cam.v), k = uu * vv - uv * uv;
    const p = soma(vez(cam.u, (g[0] * vv - g[1] * uv) / k), vez(cam.v, (g[1] * uu - g[0] * uv) / k));
    const zi = ate(faces[i], N[i], cam.d, p), zj = ate(faces[j], N[j], cam.d, p);
    if (Math.abs(zi - zj) < 1e-7) continue;
    if (zi < zj) antes[j].add(i); else antes[i].add(j);
  }
  const o = [], pos = new Set();
  while (o.length < n) { const i = faces.findIndex((_, k) => !pos.has(k) && [...antes[k]].every((x) => pos.has(x))); if (i < 0) throw new Error('faces em círculo'); pos.add(i); o.push(i); }
  return o;
}
/** arestas das faces, cada uma uma vez só (a que duas faces dividem não se risca duas vezes) */
export function arestas(faces) {
  const M = new Map(), k = (p) => p.map((x) => Math.round(x * 1e5) / 1e5 + 0).join(',');
  faces.forEach((f, i) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], q = [k(a), k(b)].sort().join('|'); if (M.has(q)) M.get(q).de.push(i); else M.set(q, { a, b, de: [i] }); }));
  return [...M.values()];
}
/** normal da face olhando para o olho? (com os vértices na ordem anti-horária vista de fora) */
export const deFrente = (f, cam) => dot(normal(f), cam.d) > 0;
export const areaDaFace = (f) => { let s = [0, 0, 0]; for (let i = 1; i < f.length - 1; i++) s = soma(s, cruz(dif(f[i], f[0]), dif(f[i + 1], f[0]))); return mod(s) / 2; };
/**
 * O sólido inteiro em SVG, no estilo do livro: faces de trás para a frente (o lado de dentro sai mais claro), a peça da vez
 * mais forte, linha à vista cheia e linha de trás tracejada. `P` leva um ponto 3D ao palco; `luz[i]`, de 0 a 1, acende a face i.
 * Os vértices de cada face vão no sentido anti-horário para quem olha de fora.
 */
export function pinta(F, cam, P, { luz = [], fora = 'f-tri', dentro = 'f-dentro', vez = 'f-vez' } = {}) {
  let faces = '', tras = '', frente = '';
  for (const i of ordem(F, cam)) { const q = F[i].map(P); faces += area(q, deFrente(F[i], cam) ? fora : dentro) + acende(q, luz[i] || 0, vez); }
  for (const { a, b } of arestas(F)) for (const x of trechos(a, b, F, cam)) { const p = P(x.a), q = P(x.b); if (x.ve) frente += seg(p[0], p[1], q[0], q[1]); else tras += seg(p[0], p[1], q[0], q[1], 'f-pj'); }
  return faces + tras + frente;
}
/** o ponto do meio de uma face */
export const centro = (f) => vez(f.reduce(soma, [0, 0, 0]), 1 / f.length);
