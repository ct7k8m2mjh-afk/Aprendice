/** A caixa que perde uma bola (G20, página 2): em todo quadro as contagens escritas batem com as bolas que estão na caixa. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { leQuadro, viagens, voa, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/G20-2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type Valores = Record<string, number>;
const C = cenaMjs as { alturas: number[]; linha: { M: { ini: number; fim: number }[]; dur: number }; desenho: (H: number, E?: Valores) => string };
const estado = (tempoMjs as { estado: (L: unknown, t: number) => { E: Valores } }).estado, L = C.linha, q = (H: number, t: number) => leQuadro(C.desenho(H, estado(L, t).E));
const bolas = (Q: Quadro) => Q.pontos.filter((p) => p.y < 172 && ['f-b1', 'f-b2'].includes(p.c) && p.r > 15);
const yChao = (B: { y: number }[]) => Math.max(...B.map((b) => b.y));
/** a contagem escrita embaixo de cada nome */
const escrita = (Q: Quadro, nome: string) => { const t = Q.nomes.find((n) => n.s === nome)!, k = Q.nomes.filter((n) => !voa(n) && n.op > 0.9 && /^\d+$/.test(n.s) && Math.abs(n.y - t.y - 30) < 2 && Math.abs((n.x0 + n.x1) / 2 - (t.x0 + t.x1) / 2) < 6); return k.length === 1 ? +k[0].s : null; };

describe.each(process.env.SABOTA ? [C.alturas[0]] : C.alturas)('altura %i', (H) => {
  it('sempre 5 bolas ao todo, 3 azuis e 2 laranja; e, com elas paradas, o que está escrito é o que está na caixa', () => {
    let vistas = new Set<string>();
    for (let t = 0; t <= L.dur; t += 0.1) {
      const Q = q(H, t), B = bolas(Q); expect([B.filter((b) => b.c === 'f-b1').length, B.filter((b) => b.c === 'f-b2').length], `${t.toFixed(1)} s`).toEqual([3, 2]);
      const c = ['azuis', 'laranja', 'total'].map((n) => escrita(Q, n)); if (c.some((v) => v === null) || B.some((b) => b.y < yChao(B) - 1 && ![304, 350].includes(Math.round(b.x)))) continue; // trocando, ou uma bola no ar
      const dentro = B.filter((b) => b.y > yChao(B) - 1), a = dentro.filter((b) => b.c === 'f-b1').length, l = dentro.length - a;
      if (JSON.stringify(c) !== JSON.stringify([a, l, a + l])) { const Q2 = q(H, t + 0.5), B2 = bolas(Q2), D2 = B2.filter((b) => b.y > yChao(B2) - 1).length; expect(D2, `${t.toFixed(1)} s: escrito ${c}, na caixa ${a}, ${l}`).not.toBe(dentro.length); continue; } // só na hora em que a bola se mexe
      vistas = vistas.add(c.join());
    }
    expect([...vistas]).toEqual(['3,2,5', '2,2,4', '1,2,3', '3,1,4', '3,0,3']);
  });
  it('os oito números das frações saem das contagens, na hora em que elas valem, e o 6, o 2 e o 20 vão para a soma', () => {
    const V = viagens((t: number) => q(H, t), L.dur), col = (x: number) => ['azuis', 'laranja', 'total'].reduce((a, b) => { const m = (s: string) => { const n = q(H, 0).nomes.find((k) => k.s === s)!; return Math.abs((n.x0 + n.x1) / 2 - x); }; return m(a) <= m(b) ? a : b; });
    expect(V.map((v) => v.s)).toEqual(['3', '5', '2', '4', '2', '5', '1', '4', '6', '2', '20']); expect(V.slice(0, 8).map((v) => col(v.de[0]))).toEqual(['azuis', 'total', 'azuis', 'total', 'laranja', 'total', 'laranja', 'total']);
    V.slice(0, 8).forEach((v) => expect(escrita(q(H, v.t0 - 0.05), col(v.de[0])), `${v.t0.toFixed(1)} s`).toBe(+v.s));
    for (let i = 0; i < 8; i += 2) { expect(Math.abs(V[i].ate[0] - V[i + 1].ate[0])).toBeLessThan(2); expect(V[i + 1].ate[1] - V[i].ate[1]).toBeCloseTo(34, 0); } // um embaixo do outro
  });
  it('a figura pronta: 3/5 · 2/4 = 6/20, 2/5 · 1/4 = 2/20, e 6 + 2 sobre 20 = 8/20', () => {
    const N = q(H, L.dur).nomes.filter((n) => n.c.includes('f-mao') && n.op > 0.9 && /^\d+$/.test(n.s)), pares: [number, number, number][] = [];
    const vale = new Map(N.map((n) => [n, +n.s])); for (const n of N) { const e = N.find((m) => Math.abs(m.y - n.y - 34) < 1 && Math.abs((m.x0 + m.x1) / 2 - (n.x0 + n.x1) / 2) < 6); if (e) pares.push([Math.round(n.y), vale.get(n)!, vale.get(e)!]); }
    expect(pares.map((p) => `${p[1]}/${p[2]}`).sort()).toEqual(['3/5', '2/4', '6/20', '2/5', '1/4', '2/20', '8/20'].sort());
    expect((3 / 5) * (2 / 4)).toBeCloseTo(6 / 20); expect((2 / 5) * (1 / 4)).toBeCloseTo(2 / 20); expect(6 / 20 + 2 / 20).toBeCloseTo(8 / 20);
  });
});
