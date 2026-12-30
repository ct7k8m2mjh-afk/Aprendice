/** O muro dos pedreiros (M02.2, página 1): a conta de cada quadro é contada no desenho, quadradinho por quadradinho. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { leQuadro, linhasDe, viagens, voa, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M02.2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type Valores = Record<string, number>;
const C = cenaMjs as { alturas: number[]; linha: { M: { ini: number; fim: number; trilhas: { nome: string; a: number; b: number; luz?: boolean }[] }[]; dur: number }; desenho: (H: number, E?: Valores) => string };
const estado = (tempoMjs as { estado: (L: unknown, t: number) => { E: Valores } }).estado, L = C.linha;
const q = (H: number, t: number) => leQuadro(C.desenho(H, estado(L, t).E));
const fimDe = (nome: string) => { for (const m of L.M) for (const x of m.trilhas) if (x.nome === nome && !x.luz) return m.ini + x.b; throw new Error(nome); };
const LADO = 25, meioX = (p: number[][]) => (Math.min(...p.map((v) => v[0])) + Math.max(...p.map((v) => v[0]))) / 2, meioY = (p: number[][]) => (Math.min(...p.map((v) => v[1])) + Math.max(...p.map((v) => v[1]))) / 2;
/** os quadradinhos do muro: largura 26, claros ou da cor de quem saiu */
const muro = (Q: Quadro) => Q.areas.filter((a) => ['f-vez', 'f-vez-c'].includes(a.c) && a.op > 0.5 && Math.abs(Math.max(...a.pts.map((p) => p[0])) - Math.min(...a.pts.map((p) => p[0])) - LADO) < 0.5).map((a) => ({ x: Math.round(meioX(a.pts)), y: Math.round(meioY(a.pts)), c: a.c }));
const conta = (T: { x: number; y: number }[], por: 'x' | 'y') => { const m = new Map<number, number>(); T.forEach((t) => m.set(t[por], (m.get(t[por]) || 0) + 1)); return [...m.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]); };
const contas = (Q: Quadro) => linhasDe(Q.nomes.filter((n) => n.op > 0.9 && n.c.includes('f-mao') && !voa(n)));

describe.each(process.env.SABOTA ? [C.alturas[0]] : C.alturas)('altura %i', (H) => {
  it('6 pedreiros por 10 dias: 60 quadradinhos, 6 linhas de 10; e o muro cresce um dia por vez', () => {
    const T = muro(q(H, fimDe('dias'))); expect(T.length).toBe(60); expect(conta(T, 'y')).toEqual(Array(6).fill(10)); expect(conta(T, 'x')).toEqual(Array(10).fill(6));
    for (let k = 0, antes = 0; k <= 20; k++) { const Q = q(H, L.M[0].ini + 0.6 + (k / 20) * 2.2), n = muro(Q).length; expect(n % 6, 'cada dia entra inteiro').toBe(0); expect(n).toBeGreaterThanOrEqual(antes); antes = n; }
  });
  it('com 4 pedreiros: os 20 quadradinhos dos outros 2 não somem nem se multiplicam, e completam 15 dias para os 4', () => {
    for (let t = L.M[4].ini + 0.3; t <= L.dur; t += 0.1) { const T = muro(q(H, t)); expect(T.length, `${t.toFixed(1)} s`).toBe(60); expect(T.filter((x) => x.c === 'f-vez-c').length).toBe(20); }
    const Q = q(H, L.dur), T = muro(Q); expect(conta(T, 'y')).toEqual(Array(4).fill(15)); expect(conta(T, 'x')).toEqual(Array(15).fill(4));
    const dias = Q.nomes.filter((n) => n.y < 24 && /^\d+$/.test(n.s)).sort((a, b) => a.x - b.x); expect(dias.map((n) => +n.s)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    const X = [...new Set(T.map((x) => x.x))].sort((a, b) => a - b); dias.forEach((n, i) => expect(Math.abs((n.x0 + n.x1) / 2 - X[i])).toBeLessThan(1.5)); // cada dia em cima da coluna dele
    const u = Q.nomes.find((n) => n.s === 'dias')!; expect(u.x0 - dias.at(-1)!.x1).toBeLessThan(26); expect(u.x0).toBeGreaterThan(dias.at(-1)!.x1);
  });
  it('as contas: 6 · 10 = 60 e 60 sobre 4 = 15, e cada número sai do lugar dele no muro', () => {
    const V = viagens((t: number) => q(H, t), L.dur); expect(V.map((v) => v.s)).toEqual(['6', '10', '60', '60', '4', '15']);
    const antes = q(H, L.M[1].ini + 0.5), n = (s: string, onde: (y: number, x: number) => boolean) => antes.nomes.find((k) => k.s === s && onde(k.y, k.x))!, perto = (p: [number, number], k: { x: number; y: number }) => expect(Math.hypot(p[0] - k.x, p[1] - k.y)).toBeLessThan(9);
    perto(V[0].de, n('6', (y) => y > 24)); perto(V[1].de, n('10', (y) => y < 24)); perto(V[4].de, n('4', (y) => y > 24)); perto(V[5].de, q(H, L.dur).nomes.find((k) => k.s === '15' && k.y < 24)!);
    // o 60 é contado no muro, de 10 em 10, uma linha por vez, e só então vai para a conta
    const c = L.M[2].trilhas.find((x) => x.nome === 'conta')!; for (let l = 0; l < 6; l++) { const Q = q(H, L.M[2].ini + c.a + ((l + 0.6) / 6) * (c.b - c.a)); expect(Q.nomes.filter((k) => k.x > 430 && k.op > 0.3 && /^\d0$/.test(k.s)).map((k) => +k.s)).toEqual(Array.from({ length: l + 1 }, (_, i) => 10 * (i + 1))); expect(contas(Q).join(' ')).not.toMatch(/60/); } perto(V[2].de, q(H, L.M[2].ini + c.b).nomes.find((k) => k.s === '60')!);
    const Q = q(H, L.dur); expect(contas(Q)).toEqual(expect.arrayContaining(['60', '4'])); expect(contas(Q).join(' ')).toMatch(/6 · 10 = 60/); expect(contas(Q).join(' ')).toMatch(/= 15/); expect((6 * 10) / 4).toBe(15);
    const [quatro, dias] = [V[4], V[5]]; expect(quatro.t1).toBeLessThan(dias.t0); expect(q(H, quatro.t1 - 0.1).nomes.some((k) => k.s === '15' && k.c.includes('f-mao') && k.op > 0.02), 'o 15 da conta só entra depois do 4').toBe(false);
  });
});
