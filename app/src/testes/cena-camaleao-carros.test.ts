/**
 * O camaleão que explica de dentro do desenho (M04.5 p. 3): o que ele faz tem de bater com os carros, com a régua e com a conta.
 * Lido do desenho de cada quadro, em todas as alturas.
 */
import { describe, expect, it } from 'vitest';
import { batem, leQuadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M04.5-3.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type E = Record<string, number>;
interface Est { k: number; pedacos: { t: string; op: number }[]; E: E }
const C = cenaMjs as { alturas: number[]; linha: { dur: number; M: { ini: number; fim: number }[] }; km: (e: E) => number; pose: (H: number, e: E) => { x: number; k: number; c: number; passo: number; az: number; la: number }; X: (km: number) => number; desenho: (H: number, e?: E) => string; nota: (H: number, e: Est, t: { z: number }) => string };
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Est }).estado(C.linha, t), cada = (n: number) => Array.from({ length: Math.floor(C.linha.dur * n) + 1 }, (_, i) => i / n);
const H0 = C.alturas[0], carro = (Q: ReturnType<typeof leQuadro>, n: string) => Q.imagens.find((i) => i.src.includes(n))!.eixo[0];

describe('o camaleão explica de dentro do desenho', () => {
  it('na 1.ª hora ele anda embaixo do carro azul, e azul; na 2.ª, com o laranja, e verde, porque a hora é dos dois; no fim está no ponto do encontro', () => {
    let a = 0, b = 0;
    for (const t of cada(10)) { const e = est(t).E, Q = leQuadro(C.desenho(H0, e)), x = C.pose(H0, e).x;
      if (e.t1 > 0.05 && e.t1 < 1) { a++; expect(x, `${t} s`).toBeCloseTo(carro(Q, '/azul-2'), 0); expect(e.az, `${t} s`).toBeGreaterThan(0.95); }
      if (e.t2 > 0 && e.t2 < 1) { b++; expect(x, `${t} s`).toBeCloseTo(carro(Q, '/laranja'), 0); if (e.t2 > 0.1) expect(e.la + e.az, `${t} s`).toBeLessThan(0.05); } }
    expect(a).toBeGreaterThan(15); expect(b).toBeGreaterThan(15);
    const f = est(C.linha.dur).E; expect(C.pose(H0, f).x).toBeCloseTo(C.X(120), 3); expect([f.az, f.la]).toEqual([0, 0]);
  });
  it('nunca é azul e laranja ao mesmo tempo por inteiro, e olha para o lado em que anda', () => {
    let ant: { x: number } | null = null;
    for (const t of cada(20)) { const e = est(t).E, p = C.pose(H0, e); expect(p.az + p.la).toBeLessThanOrEqual(1.001); if (ant && Math.abs(p.x - ant.x) > 0.3) expect(Math.sign(p.x - ant.x), `${t} s`).toBe(Math.sign(p.k)); ant = p; }
  });
  it('anda sem escorregar: a distância andada é sempre o número de passos', () => {
    let ant: { x: number; c: number } | null = null;
    for (const t of cada(30)) { const p = C.pose(H0, est(t).E); if (ant) expect(Math.abs(p.x - ant.x)).toBeCloseTo((p.c - ant.c) * p.passo, 2); ant = p; }
  });
  it('nenhum número se mexe sozinho: todo número a caminho está na ponta da língua dele', () => {
    for (const t of cada(20)) { const e = est(t).E, svg = C.desenho(H0, e); if (/t-viaja/.test(svg)) expect(['v3', 'p1', 'p2', 'q2', 'v300', 'v150'].some((x) => e[x] > 0 && e[x] < 1) || (e.p2 >= 1 && e.q2 <= 0), `${t} s`).toBe(true); }
  });
  it.each(C.alturas)('altura %i: o número que ele leva não passa por cima de nome, número, conta nem da fala', (H) => {
    const ruins = new Set<string>();
    for (const t of cada(30)) { const e = est(t), N = leQuadro(C.desenho(H, e.E)).nomes, v = N.filter((n) => n.c.includes('t-viaja')), F = leQuadro(C.nota(H, e, { z: 0.888 })).nomes;
      for (const a of v) for (const b of [...N, ...F]) if (!b.c.includes('t-viaja') && b.op > 0.3 && a.s !== b.s && batem(a, b, 0)) ruins.add(`"${a.s}" em cima de "${b.s}", ${t.toFixed(1)} s`); }
    expect([...ruins]).toEqual([]);
  });
  it.each(C.alturas)('altura %i: a língua passa pelos vãos: não risca nome, número nem conta (só encosta no que ela pega)', (H) => {
    const ruins = new Set<string>();
    for (const t of cada(20)) { const svg = C.desenho(H, est(t).E), N = leQuadro(svg).nomes, d = /<path d="M([^"]+)" style="fill:none;stroke:#ee8f93;stroke-width:3\.2/.exec(svg)?.[1]; if (!d) continue;
      const P = d.split('L').map((p) => p.split(' ').map(Number)), [fx, fy] = P[P.length - 1];
      for (const n of N) { if (n.op < 0.3 || n.c.includes('t-viaja') || (fx > n.x0 - 8 && fx < n.x1 + 8 && fy > n.y0 - 8 && fy < n.y1 + 8)) continue; for (let i = 1; i < P.length; i++) for (let j = 0; j <= 8; j++) { const x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j / 8, y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j / 8; if (x > n.x0 && x < n.x1 && y > n.y0 + 2 && y < n.y1 - 1) ruins.add(`"${n.s}" aos ${t.toFixed(1)} s`); } } }
    expect([...ruins]).toEqual([]);
  });
  it.each(C.alturas)('altura %i: o balão não toca em nome, número nem conta, em sete tamanhos de tela', (H) => {
    const ruins = new Set<string>();
    for (const z of [1.1, 1.007, 0.95, 0.888, 0.84, 0.785, 0.72]) for (const t of cada(5)) { const e = est(t), F = leQuadro(C.nota(H, e, { z })).nomes, N = leQuadro(C.desenho(H, e.E)).nomes; for (const f of F) for (const n of N) if (f.op > 0.3 && n.op > 0.3 && batem(f, n, 1)) ruins.add(`${z} ${t} s: "${f.s}" e "${n.s}"`); }
    expect([...ruins]).toEqual([]);
  });
});
