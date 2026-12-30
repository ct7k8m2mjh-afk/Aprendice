/** O papel vegetal (M05.3 p. 3): em todo quadro a curva é a mesma x², só que em outro lugar (ou virada), e o papel anda junto. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { leQuadro, viagens, type Quadro } from './quadro';
import { frase, ret, type CenaComFrase, type Estado } from './fraseCena';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M05.3-3.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

const C = cenaMjs as CenaComFrase & { alturas: number[]; medidas: (H: number) => { ex: number; ey: number; y0: number; c: (i: number) => number } }, L = C.linha;
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado(L, t), svg = (H: number, t: number) => C.desenho(H, est(t).E), q = (H: number, t: number) => leQuadro(svg(H, t));
/** as curvas azuis do quadro, em unidades do gráfico da coluna delas */
const curvas = (H: number, t: number) => { const M = C.medidas(H); return [...svg(H, t).matchAll(/<path class="f-arco" d="([^"]+)" style="fill:none;stroke-width:3.6"/g)].map((m) => { const P = [...m[1].matchAll(/([\d.-]+) ([\d.-]+)/g)].map((v) => [+v[1], +v[2]]), mx = P[20][0], i = [0, 1, 2, 3].reduce((a, b) => (Math.abs(M.c(a) - mx) <= Math.abs(M.c(b) - mx) ? a : b)); return { i, P: P.map(([x, y]) => [(x - M.c(i)) / M.ex, (M.y0 - y) / M.ey]) }; }); };
const papel = (H: number, Q: Quadro, i: number) => { const M = C.medidas(H); return Q.imagens.filter((k) => /papel/.test(k.src)).map(ret).find((r) => Math.abs((r.x0 + r.x1) / 2 - M.c(i)) < 45); };

describe.each(C.alturas)('o papel vegetal, altura %i', (H) => {
  it('a curva nunca muda de forma: é x² mudada de lugar, ou x² vezes a altura que sobra durante a virada; e o papel vai junto', () => {
    for (let t = L.M[1].ini; t <= L.dur; t += 0.05) {
      const Q = q(H, t), M = C.medidas(H);
      for (const { i, P } of curvas(H, t)) {
        const [vx, vy] = P[20], a = (P[40][1] - vy) / 4; if (i < 3) expect(a, `${t.toFixed(2)} s, gráfico ${i + 1}`).toBeCloseTo(1, 1);
        for (const [x, y] of P) expect(Math.abs(y - (a * (x - vx) ** 2 + vy))).toBeLessThan(0.03);
        const r = papel(H, Q, i)!; expect(Math.abs((r.x0 + r.x1) / 2 - (M.c(i) + vx * M.ex))).toBeLessThan(0.5);
        if (i < 3) expect(Math.abs((r.y0 + r.y1) / 2 - (M.y0 - (vy + 2.175) * M.ey))).toBeLessThan(1.7);
        for (const [x, y] of P) { const X = M.c(i) + x * M.ex, Y = M.y0 - y * M.ey; expect(X > r.x0 && X < r.x1 && Y > r.y0 - 0.5 && Y < r.y1 + 0.5, `${t.toFixed(2)} s: a curva sai do papel`).toBe(true); }
      }
    }
  });
  it('a borda de baixo do papel não risca número nenhum do eixo', () => {
    for (let t = 0; t <= L.dur; t += 0.1) { const Q = q(H, t); for (const i of Q.imagens.filter((k) => /papel/.test(k.src) && k.op > 0.5)) { const r = ret(i); for (const n of Q.nomes) if (n.op > 0.3 && n.x1 > r.x0 && n.x0 < r.x1) for (const y of [r.y0 + 1.5, r.y1 - 1.5]) expect(y > n.y0 + 1 && y < n.y1 - 1, `${t.toFixed(1)} s: borda em cima de "${n.s}"`).toBe(false); } }
  });
  it('no fim: sobe 2, vai 2 para a direita, 2 para a esquerda, e vira', () => {
    const f = Object.fromEntries(curvas(H, L.dur).map(({ i, P }) => [i, [P[20][0], P[20][1], (P[40][1] - P[20][1]) / 4].map((v) => Math.round(v * 10) / 10 + 0)])); expect(f).toEqual({ 0: [0, 2, 1], 1: [2, 0, 1], 2: [-2, 0, 1], 3: [0, 0, -1] });
  });
  it('o 2 só sai do gráfico depois que o vértice parou em cima dele, e chega à fórmula', () => {
    const V = viagens((t: number) => q(H, t), L.dur), M = C.medidas(H); expect(V.map((v) => v.s)).toEqual(['2', '2', '2']);
    V.forEach((v, i) => { const c = curvas(H, v.t0).find((k) => k.i === i)!.P[20]; expect(c.map((x) => Math.round(x * 10) / 10 + 0)).toEqual([[0, 2], [2, 0], [-2, 0]][i]); if (i) expect(Math.abs(v.de[0] - (M.c(i) + c[0] * M.ex))).toBeLessThan(8); else expect(Math.abs(v.de[1] - 7 - (M.y0 - 2 * M.ey))).toBeLessThan(8); });
  });
});
describe('a frase', () => {
  it.each([[300, 1.007, 0], [300, 0.888, 0], [300, 0.874, 101], [300, 0.847, 82], [300, 0.785, 87], [270, 0.776, 151], [300, 1.101, 151]])('altura %i, escala %f, mais %i px: a frase é grande e não encosta em nada', (...tela) => {
    expect(frase(C, est, tela, (Q) => Q.imagens.filter((i) => i.op > 0.1).map((i) => ({ nome: i.src.split('/').at(-1)!, ...ret(i) })))).toEqual([]);
  }, 30000);
});
