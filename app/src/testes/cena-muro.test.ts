/** O muro ilustrado (M02.2 p. 1): a conta de cada quadro é contada no desenho, bloco por bloco. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { leQuadro, linhasDe, viagens, voa, type Quadro } from './quadro';
import { frase, ret, type CenaComFrase, type Estado } from './fraseCena';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M02.2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';
// @ts-expect-error a agenda da obra em .mjs
import * as obraMjs from '../ui/revisao-livro/folha/vivas/obra.mjs';

const C = cenaMjs as CenaComFrase, L = C.linha, H = 330;
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado(L, t), q = (t: number) => leQuadro(C.desenho(H, est(t).E));
const blocos = (Q: Quadro) => Q.imagens.filter((i) => /bloco\d/.test(i.src) && i.op > 0.95).map((i) => { const r = ret(i); return { x: Math.round((r.x0 + r.x1) * 5) / 10, y: Math.round((r.y0 + r.y1) * 5) / 10 }; });
const pronto = blocos(q(L.dur)), noLugar = (Q: Quadro) => blocos(Q).filter((b) => pronto.some((p) => Math.abs(p.x - b.x) < 0.3 && Math.abs(p.y - b.y) < 0.3)).length;
/** cada pedreiro à vista e onde ele está */
const gente = (Q: Quadro, op = 0.3) => Q.imagens.filter((i) => /tronco\d/.test(i.src) && i.op > op).map((i) => ({ n: +/tronco(\d)/.exec(i.src)![1], x: i.eixo[0] })), pessoas = (Q: Quadro) => gente(Q).length;
interface Agenda { n: number; quem: number[]; postos: [number, number][]; dias: number[]; fim: number; volta: number; vez: { i: number; v: number; de: number; ate: number }[] }
const { OBRA6, OBRA4 } = cenaMjs as { OBRA6: Agenda; OBRA4: Agenda }, O = obraMjs as { FIADA: number; TOTAL: number; naPilha: (A: Agenda, s: number) => number; poses: (A: Agenda, s: number) => { i: number; x: number; bloco?: object }[] };
/** o número escrito embaixo de "pedreiros" e de "blocos", e o da folhinha */
const escrito = (Q: Quadro, onde: 'pedreiros' | 'blocos' | 'dias') => { const n = Q.nomes.find((k) => k.s === onde)!, x = onde === 'dias' ? ret(Q.imagens.find((i) => /folhinha/.test(i.src))!) : n, m = (x.x0 + x.x1) / 2, k = Q.nomes.filter((v) => !voa(v) && v.op > 0.9 && /^\d+$/.test(v.s) && v.y > n.y - 3 && v.y < n.y + 32 && Math.abs((v.x0 + v.x1) / 2 - m) < 5); return k.length === 1 ? +k[0].s : null; };

describe('o muro ilustrado', () => {
  it('o muro tem 60 blocos, em 6 fiadas de 10 com as juntas desencontradas', () => {
    expect(pronto.length).toBe(60); const ys = [...new Set(pronto.map((b) => b.y))].sort((a, b) => b - a); expect(ys.length).toBe(6);
    const f = ys.map((y) => pronto.filter((b) => b.y === y).map((b) => b.x).sort((a, b) => a - b)); f.forEach((r) => expect(r.length).toBe(10)); for (let i = 1; i < 6; i++) expect(Math.abs(f[i][0] - f[i - 1][0])).toBeCloseTo(11.4, 0);
  });
  it('em todo quadro, o número de blocos escrito é o que está no muro, e é o número de pedreiros vezes o de dias', () => {
    const vistos = { 6: new Set<number>(), 4: new Set<number>() } as Record<number, Set<number>>;
    for (let t = 0; t <= L.dur; t += 1 / 30) {
      const Q = q(t), b = escrito(Q, 'blocos'), d = escrito(Q, 'dias'), p = escrito(Q, 'pedreiros'), n = noLugar(Q), E = est(t).E;
      if (b === null || (E.muda > 0 && E.muda < 1)) continue;
      expect(Math.abs(n - b), `${t.toFixed(2)} s: escrito ${b}, no muro ${n}`).toBeLessThanOrEqual(b === n ? 0 : 6); // no máximo o dia que está acabando
      if (p !== null && d !== null && b === n && b > 1 && b === p * d) vistos[p].add(d);
    }
    expect([...vistos[6]].sort((a, b) => a - b)).toEqual(Array.from({ length: 10 }, (_, i) => i + 1)); expect([...vistos[4]].sort((a, b) => a - b)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  });
  it('são 6 pessoas, depois 4, e o número embaixo delas diz isso (na primeira frase, só uma trabalha)', () => {
    { const Q = q(L.M[0].fim - 0.1), nitidas = gente(Q, 0.9).length; expect(nitidas).toBe(1); expect(escrito(Q, 'pedreiros')).toBe(1); expect(escrito(Q, 'blocos')).toBe(1); }
    for (const [t, n] of [[L.M[1].fim, 6], [L.M[3].fim, 4], [L.dur, 4]]) { const Q = q(t); expect(pessoas(Q)).toBe(n); expect(escrito(Q, 'pedreiros')).toBe(n); }
  });
  it('a fila anda: quem assentou o bloco volta para o fim dela, e a ordem não troca', () => {
    const naOrdem = (t: number) => gente(q(t)).sort((a, b) => b.x - a.x).map((p) => p.n);
    expect(naOrdem(0)).toEqual([1, 2, 3, 4, 5, 6]);
    const segunda = OBRA6.vez.filter((v) => v.v >= 6 && v.v < 12).sort((a, b) => a.v - b.v); expect(segunda.map((v) => v.i)).toEqual([0, 1, 2, 3, 4, 5]); // no dia 2, a mesma ordem
    for (const v of segunda) { const la = O.poses(OBRA6, v.de + 0.02), eu = la.find((p) => p.i === v.i)!, esperando = OBRA6.vez.filter((w) => w.v < v.v && w.v >= 0 && w.de <= v.de && w.ate > v.de).map((w) => la.find((p) => p.i === w.i)!.x); esperando.forEach((x) => expect(eu.x, `pedreiro ${v.i + 1} entra atrás`).toBeLessThan(x - 20)); }
  });
  it.each([['seis', 6], ['quatro', 4]])('com %s: cada um põe 1 bloco por dia, sempre apoiado nos de baixo, e nenhum bloco surge nem some', (_, n) => {
    const A = n === 6 ? OBRA6 : OBRA4, tem = new Set<number>(), F = O.FIADA; expect(A.postos.length).toBe(60); expect(A.dias.length).toBe(60 / n);
    A.postos.forEach(([, b]) => { const f = Math.floor(b / F), k = b % F; if (f) (f % 2 ? [k, k + 1] : [k - 1, k]).filter((v) => v >= 0 && v < F).forEach((v) => expect(tem.has((f - 1) * F + v), `bloco ${b}`).toBe(true)); tem.add(b); }); expect(tem.size).toBe(60);
    A.dias.forEach((t, d) => expect(A.postos.filter(([h]) => h <= t).length).toBe((d + 1) * n));
    for (let t = 0; t <= A.volta; t += 1 / 120) { const mao = O.poses(A, t).filter((p) => p.bloco).length, muro = A.postos.filter(([h]) => h <= t).length, soma = mao + muro + O.naPilha(A, t); expect(soma, `${t.toFixed(3)} s: ${muro} no muro, ${mao} na mão`).toBe(60); }
  });
  it.each([['seis', 6], ['quatro', 4]])('com %s: enquanto há fila, ninguém pula de um lugar para outro (quem sai dela parte de onde está)', (_, n) => {
    const A = n === 6 ? OBRA6 : OBRA4, ate = A.dias[n === 6 ? 1 : 0]; let antes = O.poses(A, 0);
    for (let t = 1 / 60; t <= ate; t += 1 / 60) { const agora = O.poses(A, t); agora.forEach((p, i) => expect(Math.abs(p.x - antes[i].x), `${t.toFixed(2)} s, pedreiro ${p.i + 1}`).toBeLessThan(10)); antes = agora; }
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
