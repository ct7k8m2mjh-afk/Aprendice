/** O muro ilustrado (M02.2 p. 1): a conta de cada quadro é contada no desenho, bloco por bloco. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { leQuadro, linhasDe, viagens, voa, type Quadro } from './quadro';
import { frase, ret, type CenaComFrase, type Estado } from './fraseCena';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M02.2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

const C = cenaMjs as CenaComFrase, L = C.linha, H = 330;
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado(L, t), q = (t: number) => leQuadro(C.desenho(H, est(t).E));
const blocos = (Q: Quadro) => Q.imagens.filter((i) => /bloco\d/.test(i.src) && i.op > 0.95).map((i) => { const r = ret(i); return { x: Math.round((r.x0 + r.x1) * 5) / 10, y: Math.round((r.y0 + r.y1) * 5) / 10 }; });
const pronto = blocos(q(L.dur)), noLugar = (Q: Quadro) => blocos(Q).filter((b) => pronto.some((p) => Math.abs(p.x - b.x) < 0.3 && Math.abs(p.y - b.y) < 0.3)).length;
const pessoas = (Q: Quadro) => new Set(Q.imagens.filter((i) => /(tem|poe|anda)\d/.test(i.src) && i.op > 0.3).map((i) => /(?:tem|poe|anda)(\d)/.exec(i.src)![1])).size;
/** o número escrito embaixo de "pedreiros" e de "blocos", e o da folhinha */
const escrito = (Q: Quadro, onde: 'pedreiros' | 'blocos' | 'dias') => { const n = Q.nomes.find((k) => k.s === onde)!, x = onde === 'dias' ? ret(Q.imagens.find((i) => /folhinha/.test(i.src))!) : n, m = (x.x0 + x.x1) / 2, k = Q.nomes.filter((v) => !voa(v) && v.op > 0.9 && /^\d+$/.test(v.s) && v.y > n.y - 3 && v.y < n.y + 32 && Math.abs((v.x0 + v.x1) / 2 - m) < 5); return k.length === 1 ? +k[0].s : null; };

describe('o muro ilustrado', () => {
  it('o muro tem 60 blocos, em 5 fiadas de 12 com as juntas desencontradas', () => {
    expect(pronto.length).toBe(60); const ys = [...new Set(pronto.map((b) => b.y))].sort((a, b) => b - a); expect(ys.length).toBe(5);
    const f = ys.map((y) => pronto.filter((b) => b.y === y).map((b) => b.x).sort((a, b) => a - b)); f.forEach((r) => expect(r.length).toBe(12)); for (let i = 1; i < 5; i++) expect(Math.abs(f[i][0] - f[i - 1][0])).toBeCloseTo(12.5, 0);
  });
  it('em todo quadro, o número de blocos escrito é o que está no muro, e é o número de pedreiros vezes o de dias', () => {
    const vistos = { 6: new Set<number>(), 4: new Set<number>() } as Record<number, Set<number>>;
    for (let t = 0; t <= L.dur; t += 1 / 30) {
      const Q = q(t), b = escrito(Q, 'blocos'), d = escrito(Q, 'dias'), p = escrito(Q, 'pedreiros'), n = noLugar(Q), E = est(t).E;
      if (b === null || (E.limpa > 0 && E.limpa < 1)) continue; if (blocos(Q).length !== n) continue; // um bloco no ar
      expect(Math.abs(n - b), `${t.toFixed(2)} s: escrito ${b}, no muro ${n}`).toBeLessThanOrEqual(b === n ? 0 : 6); // no máximo o dia que está acabando
      if (p !== null && d !== null && b === n && b > 1 && b === p * d) vistos[p].add(d);
    }
    expect([...vistos[6]].sort((a, b) => a - b)).toEqual(Array.from({ length: 10 }, (_, i) => i + 1)); expect([...vistos[4]].sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });
  it('são 6 pessoas, depois 4, e o número embaixo delas diz isso (na primeira frase, só uma trabalha)', () => {
    { const Q = q(L.M[0].fim - 0.1), nitidas = Q.imagens.filter((i) => /(tem|poe)\d/.test(i.src) && i.op > 0.9).length; expect(nitidas).toBe(1); expect(escrito(Q, 'pedreiros')).toBe(1); expect(escrito(Q, 'blocos')).toBe(1); }
    for (const [t, n] of [[L.M[1].fim, 6], [L.M[3].fim, 4], [L.dur, 4]]) { const Q = q(t); expect(pessoas(Q)).toBe(n); expect(escrito(Q, 'pedreiros')).toBe(n); }
  });
  it('as contas: 6 · 10 = 60 e 60 sobre 4 = 15, e cada número sai do lugar dele no desenho', () => {
    const V = viagens(q, L.dur); expect(V.map((v) => v.s)).toEqual(['6', '10', '60', '60', '4', '15', '4', '15']);
    const Q = q(0), px = (s: string) => { const n = Q.nomes.find((k) => k.s === s)!; return (n.x0 + n.x1) / 2; }, fo = ret(Q.imagens.find((i) => /folhinha/.test(i.src))!), dia = (fo.x0 + fo.x1) / 2;
    [[0, px('pedreiros')], [1, dia], [2, px('blocos')], [4, px('pedreiros')], [5, dia]].forEach(([i, x]) => expect(Math.abs(V[i].de[0] - x), V[i].s).toBeLessThan(9));
    const contas = linhasDe(q(L.dur).nomes.filter((n) => n.op > 0.9 && n.c.includes('f-mao') && !voa(n))); expect(contas.join(' ')).toMatch(/6 · 10 = 60 = 4 · 15/); expect(contas.join(' ')).toMatch(/= 15/); expect(contas).toEqual(expect.arrayContaining(['60', '4'])); expect((6 * 10) / 4).toBe(15); expect(6 * 10).toBe(4 * 15);
  });
  it.each([[330, 1.007, 0], [330, 0.888, 0], [330, 0.874, 101], [330, 0.847, 82], [330, 0.785, 87], [330, 0.776, 151], [330, 1.101, 151]])('altura %i, escala %f, mais %i px: a frase é grande e não encosta em nada', (...tela) => {
    expect(frase(C, est, tela, (Q) => Q.imagens.filter((i) => i.op > 0.1 && !/bloco/.test(i.src)).map((i) => ({ nome: i.src.split('/').at(-1)!, ...ret(i) })))).toEqual([]);
  }, 30000);
});
