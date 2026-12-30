/** O camaleão explica (G20 p. 2; dono, 30/12/2026: "Eu quero que o camaleao explique"): a boca só mexe enquanto ele fala (ou enquanto a língua trabalha), a palavra só entra quando ele a diz, a cor diz de que caso ele fala, e é a língua dele que leva cada número para a conta. */
import { describe, expect, it } from 'vitest';
import { batem, leQuadro, viagens } from './quadro';
import type { CenaComFrase, Estado } from './fraseCena';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/G20-2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';
// @ts-expect-error peça em .mjs
import * as falaMjs from '../ui/revisao-livro/folha/vivas/fala.mjs';

type Trilha = { nome: string; a: number; b: number };
const C = cenaMjs as CenaComFrase, L = C.linha as unknown as { dur: number; M: { ini: number; fim: number; dur: number; trilhas: Trilha[]; partes: { t: string; a: number }[] }[] }, H = 330;
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado(L, t), falando = (falaMjs as { falando: (E: Record<string, number>) => number }).falando;
const palavras = (t: number) => [...C.nota(H, est(t), { z: 1, extra: 0 }).matchAll(/<text[^>]*>([^<]+)</g)].map((m) => m[1]);
const pose = (cenaMjs as { pose: (H: number, E: Record<string, number>) => { x: number; c: number; passo: number } }).pose, TELAS = [[1.007, 0], [0.888, 0], [0.874, 101], [0.847, 82], [0.785, 87], [0.776, 151], [1.101, 151]], D = C.desenho as (H: number, E?: Estado['E'], extra?: number, z?: number) => string;
/** a língua que leva número: os pontos dela, da boca à ponta */
const lingua = (svg: string) => /<path d="M([^"]+)" style="fill:none;stroke:#ee8f93;stroke-width:3\.2/.exec(svg)?.[1].split('L').map((p) => p.split(' ').map(Number));

describe('o camaleão explica', () => {
  it('a boca mexe só enquanto uma parte da fala é dita, e todo mundo o vê falar em cada momento', () => {
    for (const m of L.M) {
      const falas = m.trilhas.filter((x) => /^v\d$/.test(x.nome)); expect(falas.length).toBe(m.partes.length); let abriu = 0;
      for (let s = 0; s < m.dur; s += 1 / 60) { const a = falando(est(m.ini + s).E); abriu = Math.max(abriu, a); if (!falas.some((f) => s > f.a && s < f.b)) expect(a, `${(m.ini + s).toFixed(2)} s`).toBeLessThan(0.01); }
      expect(abriu).toBeGreaterThan(0.4);
    }
    expect(falando(est(L.dur).E)).toBeLessThan(0.01);
  });
  it('as palavras entram na ordem, nunca somem no meio da fala e estão todas lá antes de o momento acabar', () => {
    for (const m of L.M) { let n = 0; for (let s = 0; s < m.dur; s += 0.05) { const k = palavras(m.ini + s).length; expect(k).toBeGreaterThanOrEqual(n); n = k; } expect(palavras(m.fim - 0.01).join(' ').replace(/[.]/g, '')).toBe(m.partes.map((p) => p.t.trim().replace(/[.]$/, '')).join(' ')); }
  });
  it('uma parte da fala de cada vez', () => { for (const m of L.M) { const f = m.trilhas.filter((x) => /^v\d$/.test(x.nome)); f.slice(1).forEach((x, i) => expect(x.a).toBeGreaterThanOrEqual(f[i].b - 1e-6)); } });
  it('a cor diz de que caso ele fala: azul nas azuis, laranja nas laranja, verde na pergunta e na soma', () => {
    const quer = [[0, 0], [1, 0], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1], [0, 0]];
    L.M.forEach((m, k) => { for (const s of [1.1, m.dur / 2, m.dur - 0.05]) { const { az, la } = est(m.ini + s).E; expect([az, la], `momento ${k + 1}, ${s.toFixed(1)} s`).toEqual(quer[k]); } });
  });
  it('anda no galho com os pés presos: vai à ponta antes de cada bola, e a distância é sempre o número de passos', () => {
    let a = pose(H, est(0).E); const ponta = Math.max(...Array.from({ length: Math.floor(L.dur * 10) }, (_, i) => pose(H, est(i / 10).E).x));
    for (let t = 1 / 30; t <= L.dur; t += 1 / 30) { const E = est(t).E, b = pose(H, E); expect(b.x - a.x).toBeCloseTo((b.c - a.c) * b.passo, 3); a = b; if (['sai', 'saiB', 'sai2', 'sai3', 'volta', 'volta2'].some((k) => E[k] > 0 && E[k] < 1)) expect(b.x, `${t.toFixed(2)} s`).toBeCloseTo(ponta, 3); }
  });
  it('nenhum número se mexe sozinho: todo número a caminho está na ponta da língua', () => {
    let n = 0; for (let t = 0; t <= L.dur; t += 0.05) { const svg = C.desenho(H, est(t).E); if (!/t-viaja/.test(svg)) continue; n++; const P = lingua(svg)!, v = leQuadro(svg).nomes.find((k) => k.c.includes('t-viaja'))!, [x, y] = P[P.length - 1]; expect(Math.max(v.x0 - x, x - v.x1, v.y0 - y, y - v.y1), `${t.toFixed(2)} s`).toBeLessThan(12); }
    expect(n).toBeGreaterThan(100); expect(viagens((t: number) => leQuadro(C.desenho(H, est(t).E)), L.dur).length).toBe(8);
  });
  it.each(TELAS)('escala %f, mais %i px: a língua passa pelos vãos, e nem ela nem o número tocam na fala', (z, extra) => {
    const ruins = new Set<string>();
    for (let t = 0; t <= L.dur; t += 0.05) {
      const e = est(t), svg = D(H, e.E, extra, z), P = lingua(svg); if (!P) continue; const N = leQuadro(svg).nomes, fala = leQuadro(C.nota(H, e, { z, extra })).nomes, [fx, fy] = P[P.length - 1];
      for (const v of N.filter((k) => k.c.includes('t-viaja'))) for (const f of fala) if (batem(v, f, 2)) ruins.add(`${v.s} em "${f.s}" aos ${t.toFixed(1)} s`);
      for (const n of [...N, ...fala]) { if (n.op < 0.3 || n.c.includes('t-viaja') || (fx > n.x0 - 8 && fx < n.x1 + 8 && fy > n.y0 - 8 && fy < n.y1 + 8)) continue; for (let i = 1; i < P.length; i++) for (let j = 0; j <= 8; j++) { const x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j / 8, y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j / 8; if (x > n.x0 - 1 && x < n.x1 + 1 && y > n.y0 + 1 && y < n.y1) ruins.add(`língua em "${n.s}" aos ${t.toFixed(1)} s`); } }
    }
    expect([...ruins]).toEqual([]);
  }, 30000);
});
