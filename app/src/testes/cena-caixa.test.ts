/** A caixa e o camaleão (G20 p. 2): em todo quadro as contagens escritas batem com as bolas que estão na caixa, e bola nenhuma anda sozinha. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { batem, leQuadro, viagens, voa, type Quadro } from './quadro';
import { frase, ret, type CenaComFrase, type Estado } from './fraseCena';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/G20-2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

const C = cenaMjs as CenaComFrase & { medidas: (H: number) => { bolaY: number; bx: number; by: number; R: number; u: number; band: { x: number; bola: number } } }, L = C.linha, H = 330;
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado(L, t), q = (t: number) => leQuadro(C.desenho(H, est(t).E)), M = C.medidas(H);
const bolas = (Q: Quadro) => Q.imagens.filter((i) => /caixa\/(azul|laranja)\.webp/.test(i.src)).map((i) => { const r = ret(i); return { cor: /azul/.test(i.src) ? 'a' : 'l', x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2, w: r.x1 - r.x0, z: i.z }; }).filter((b) => b.w > 20);
const naCaixa = (Q: Quadro) => bolas(Q).filter((b) => Math.abs(b.y - M.bolaY) < 0.6), naBandeja = (Q: Quadro) => bolas(Q).filter((b) => Math.abs(b.y - M.band.bola) < 0.6 && Math.abs(b.x - M.band.x) < 14);
const escrita = (Q: Quadro, nome: string) => { const t = Q.nomes.find((n) => n.s === nome)!, k = Q.nomes.filter((n) => !voa(n) && n.op > 0.9 && /^\d+$/.test(n.s) && n.y > t.y + 15 && n.y < t.y + 30 && Math.abs((n.x0 + n.x1) / 2 - (t.x0 + t.x1) / 2) < 6); return k.length === 1 ? +k[0].s : null; };

describe('a caixa ilustrada', () => {
  it('sempre 5 bolas, 3 azuis e 2 laranja; e, com elas paradas, o que está escrito é o que está na caixa', () => {
    const vistas = new Set<string>();
    for (let t = 0; t <= L.dur; t += 0.05) {
      const Q = q(t), B = bolas(Q), d = naCaixa(Q), f = naBandeja(Q); expect([B.filter((b) => b.cor === 'a').length, B.filter((b) => b.cor === 'l').length], `${t.toFixed(1)} s`).toEqual([3, 2]);
      if (d.length + f.length < 5) continue; // uma bola no ar
      const c = ['azuis', 'laranja', 'total'].map((n) => escrita(Q, n)); if (c.some((v) => v === null)) continue; // o número está viajando
      const a = d.filter((b) => b.cor === 'a').length; expect(c, `${t.toFixed(2)} s`).toEqual([a, d.length - a, d.length]); vistas.add(c.join());
    }
    expect([...vistas]).toEqual(['3,2,5', '2,2,4', '1,2,3', '3,1,4', '3,0,3']);
  });
  it('nada anda sozinho: bola no ar está grudada na ponta da língua ou caindo, anda até 12 px por quadro, e os pés não saem do galho', () => {
    let grudadas = 0, caindo = 0, ant: ReturnType<typeof bolas> = [], pes = '';
    for (let t = 0; t <= L.dur; t += 1 / 60) {
      const Q = q(t), B = bolas(Q), s = `${t.toFixed(2)} s`, frente = Q.imagens.find((i) => /frente-lisa/.test(i.src))!, borda = Q.imagens.find((i) => /bandeja-frente/.test(i.src))!, pe = JSON.stringify(Q.imagens.find((i) => /pes/.test(i.src))!.pts);
      if (pes) expect(pe, `${s}: o pé andou`).toBe(pes); pes = pe;
      for (const b of B) {
        if (b.x > M.bx - 71 && b.y + M.R > M.by + 1) expect(b.z, `${s}: bola na frente da parede`).toBeLessThan(frente.z);
        if (naBandeja({ ...Q }).some((c) => c.x === b.x)) expect(b.z, `${s}: bola na frente da borda da bandeja`).toBeLessThan(borda.z);
      }
      // cada bola do quadro de antes tem par neste: a mais perto da mesma cor
      const usada = new Set<number>(); let noAr = 0;
      for (const a of ant) {
        let j = -1, d = Infinity; B.forEach((b, i) => { const e = Math.hypot(a.x - b.x, a.y - b.y); if (!usada.has(i) && b.cor === a.cor && e < d) { d = e; j = i; } }); usada.add(j); const b = B[j];
        expect(d, `${s}: a bola pula`).toBeLessThanOrEqual(12); if (d < 0.05) continue; noAr++;
        if (Q.pontos.some((p) => p.r > 2.4 && p.r < 5.1 && Math.abs(Math.hypot(p.x - b.x, p.y - b.y) - M.R * 0.86) < 0.4)) grudadas++;
        else { caindo++; expect(b.y > a.y - 0.01 || Math.abs(b.y - M.band.bola) < 6, `${s}: bola sobe sem a língua`).toBe(true); }
      }
      expect(noAr, `${s}: duas bolas andando`).toBeLessThanOrEqual(1); ant = B;
    }
    expect(grudadas).toBeGreaterThan(200); expect(caindo).toBeGreaterThan(80); expect(caindo).toBeLessThan(grudadas);
  });
  it('os oito números das frações saem das contagens, na hora em que elas valem, e o 6, o 2 e o 20 vão para a soma', () => {
    const N0 = q(0).nomes, V = viagens(q, L.dur), meio = (s: string) => { const n = N0.find((k) => k.s === s)!; return (n.x0 + n.x1) / 2; }, col = (x: number) => ['azuis', 'laranja', 'total'].reduce((a, b) => (Math.abs(meio(a) - x) <= Math.abs(meio(b) - x) ? a : b));
    expect(V.map((v) => v.s)).toEqual(['3', '5', '2', '4', '2', '5', '1', '4', '6', '2', '20']); expect(V.slice(0, 8).map((v) => col(v.de[0]))).toEqual(['azuis', 'total', 'azuis', 'total', 'laranja', 'total', 'laranja', 'total']);
    V.slice(0, 8).forEach((v) => expect(escrita(q(v.t0 - 0.05), col(v.de[0])), `${v.t0.toFixed(1)} s`).toBe(+v.s));
    for (let i = 0; i < 8; i += 2) { expect(Math.abs(V[i].ate[0] - V[i + 1].ate[0])).toBeLessThan(2); expect(V[i + 1].ate[1] - V[i].ate[1]).toBeCloseTo(34 * M.u, 0); }
  });
  it('a figura pronta: 3/5 · 2/4 = 6/20, 2/5 · 1/4 = 2/20, e 6 + 2 sobre 20 = 8/20 = 2/5', () => {
    const N = q(L.dur).nomes.filter((n) => n.c.includes('f-mao') && n.op > 0.9 && /^\d+$/.test(n.s)), pares: string[] = [];
    for (const n of N) { const e = N.find((m) => Math.abs(m.y - n.y - 34 * M.u) < 1 && Math.abs((m.x0 + m.x1) / 2 - (n.x0 + n.x1) / 2) < 6); if (e) pares.push(`${n.s}/${e.s}`); }
    expect(pares.sort()).toEqual(['3/5', '2/4', '6/20', '2/5', '1/4', '2/20', '8/20', '2/5'].sort());
    expect((3 / 5) * (2 / 4)).toBeCloseTo(6 / 20); expect((2 / 5) * (1 / 4)).toBeCloseTo(2 / 20); expect(6 / 20 + 2 / 20).toBeCloseTo(8 / 20); expect(8 / 20).toBeCloseTo(2 / 5);
  });
  it.each([[1.007, 0], [0.888, 0], [0.874, 101], [0.847, 82], [0.785, 87], [0.776, 151], [1.101, 151]])('escala %f, mais %i px: o número que viaja não passa por cima de outro número nem entra atrás da argola', (z, extra) => {
    const D = C.desenho as (H: number, E?: Estado['E'], extra?: number, z?: number) => string, sobre = new Set<string>();
    for (let t = 0; t <= L.dur; t += 1 / 30) {
      const N = leQuadro(D(H, est(t).E, extra, z)).nomes, v = N.find(voa); if (!v) continue;
      expect(v.x1 + 5, `${t.toFixed(2)} s: na argola`).toBeLessThan(635 + extra / 2);
      for (const n of N) if (!voa(n) && n.op > 0.5 && n.s !== v.s && /^[\d]+$/.test(n.s) && batem(v, n, 1)) sobre.add(`${v.s} sobre ${n.s} em ${t.toFixed(1)} s`);
    }
    expect([...sobre]).toEqual([]);
  }, 30000);
  it('a seta do total só entra quando o total já vale o que a frase diz e o número de cima já passou', () => {
    const N = (cenaMjs as { nota: (H: number, e: Estado, tela: object) => string }).nota;
    for (const [k, vez] of [[1, 'a1'], [2, 'a3'], [4, 'l1'], [5, 'l3']] as [number, string][]) {
      let viu = false; for (let t = L.M[k].ini + 0.02; t < L.M[k].fim; t += 0.05) { const e = est(t), tem = N(H, e, {}).includes('f-traco'); if (e.E[vez] < 0.8) expect(tem, `${t.toFixed(2)} s`).toBe(false); viu ||= tem; }
      expect(viu, `momento ${k}`).toBe(true);
    }
  });
  it.each([[330, 1.007, 0], [330, 0.888, 0], [330, 0.874, 101], [330, 0.847, 82], [330, 0.785, 87], [330, 0.776, 151], [330, 1.101, 151]])('altura %i, escala %f, mais %i px: a frase é grande e não encosta em nada', (...tela) => {
    expect(frase(C, est, tela, (Q) => Q.imagens.filter((i) => i.op > 0.1).map((i) => ({ nome: i.src.split('/').at(-1)!, ...ret(i) })))).toEqual([]);
  }, 30000);
});
