/** O camaleão explica (G20 p. 2; dono, 30/12/2026: "Eu quero que o camaleao explique"): a boca só mexe enquanto ele fala, a palavra só entra quando ele a diz, e a mão aponta o número que está mudando. */
import { describe, expect, it } from 'vitest';
import { leQuadro, viagens } from './quadro';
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
const giro = (t: number) => +/translate\([^)]*\)rotate\((-?[\d.]+)\)/.exec(C.desenho(H, est(t).E))![1];

describe('o camaleão explica', () => {
  it('a boca mexe só enquanto uma parte da fala é dita, e todo mundo o vê falar em cada momento', () => {
    for (const m of L.M) {
      const falas = m.trilhas.filter((x) => /^v\d$/.test(x.nome)); expect(falas.length).toBe(m.partes.length); let abriu = 0;
      for (let s = 0; s < m.dur; s += 1 / 60) { const a = falando(est(m.ini + s).E); abriu = Math.max(abriu, a); if (!falas.some((f) => s > f.a && s < f.b)) expect(a, `${(m.ini + s).toFixed(2)} s`).toBeLessThan(0.01); }
      expect(abriu).toBeGreaterThan(0.4);
      expect(est(m.fim - 0.02).E.mao > 0.99, 'a mão espera o aluno ler').toBe(m !== L.M[0]);
    }
    expect(falando(est(L.dur).E)).toBeLessThan(0.01);
  });
  it('as palavras entram na ordem, nunca somem no meio da fala e estão todas lá antes de o momento acabar', () => {
    for (const m of L.M) { let n = 0; for (let s = 0; s < m.dur; s += 0.05) { const k = palavras(m.ini + s).length; expect(k).toBeGreaterThanOrEqual(n); n = k; } expect(palavras(m.fim - 0.01).join(' ').replace(/[.]/g, '')).toBe(m.partes.map((p) => p.t.trim().replace(/[.]$/, '')).join(' ')); }
  });
  it('a mão está levantada em toda viagem de número, e nunca enquanto a língua trabalha (só no fim, com a bola já parada, ela começa a subir)', () => {
    const q = (t: number) => leQuadro(C.desenho(H, est(t).E));
    for (const v of viagens(q, L.dur)) expect(est(v.t0 + 0.4).E.mao, `${v.s} em ${v.t0.toFixed(1)} s`).toBeGreaterThan(0.9);
    for (let t = 0; t < L.dur; t += 0.05) { const E = est(t).E; if (['sai', 'saiB', 'sai2', 'sai3', 'volta', 'volta2'].some((k) => E[k] > 0 && E[k] < 0.85)) expect(E.mao || 0, `${t.toFixed(2)} s`).toBeLessThan(0.01); }
  });
  it('uma parte da fala de cada vez, e a mão já está no alto quando o primeiro número sai', () => {
    for (const m of L.M) { const f = m.trilhas.filter((x) => /^v\d$/.test(x.nome)); f.slice(1).forEach((x, i) => expect(x.a).toBeGreaterThanOrEqual(f[i].b - 1e-6)); }
    for (const v of viagens((t: number) => leQuadro(C.desenho(H, est(t).E)), L.dur)) expect(est(v.t0 + 0.05).E.mao, `${v.s} em ${v.t0.toFixed(1)} s`).toBeGreaterThan(0.9);
  });
  it('a mão gira sem salto', () => { let a = giro(0); for (let t = 1 / 60; t <= L.dur; t += 1 / 60) { const b = giro(t); expect(Math.abs(b - a), `${t.toFixed(2)} s`).toBeLessThan(9); a = b; } });
});
