/** A peça comum do número que viaja (docs/revisao/mat/folhas/figuras/ferramentas.mjs, `viaja`): ela sai e chega no lugar exato, sem pular. */
import { describe, expect, it } from 'vitest';
import { leQuadro } from './quadro';
// @ts-expect-error peças em .mjs
import { viaja as viajaMjs, caixinha as caixinhaMjs } from '../ui/revisao-livro/folha/vivas/ferramentas.mjs';

interface Fim { x: number; y: number; l: 'n' | 'm' | 'mao'; dx?: number }
const viaja = viajaMjs as (p: number, de: Fim, ate: Fim, s: string | number, op?: { sai?: [number, number]; chega?: [number, number] }) => string, caixinha = caixinhaMjs as (x: number, y: number, s?: string) => string;
const CASOS: [string, Fim, Fim, string, { sai?: [number, number]; chega?: [number, number] }?][] = [
  ['do eixo até a conta', { x: 120, y: 204, l: 'n' }, { x: 391, y: 83, l: 'mao', dx: 3 }, '0', { sai: [0, -60], chega: [0, 78] }],
  ['da conta até o gráfico', { x: 479, y: 113, l: 'mao', dx: 3 }, { x: 320, y: 315, l: 'm' }, '−4', { sai: [4, 200], chega: [130, 0] }],
  ['caminho comum, sem desvio', { x: 100, y: 200, l: 'n' }, { x: 300, y: 80, l: 'n' }, '12'],
];
describe.each(CASOS)('%s', (_, de, ate, s, op) => {
  const em = (p: number) => leQuadro(viaja(p, de, ate, s, op)), lugar = (p: number) => { const n = em(p).nomes[0]; return [n.x, n.y]; }; /** o meio do quadradinho: não muda com a troca de letra */ const meio = (p: number) => { const [u, , v] = em(p).areas[0].pts; return [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]; };
  it('no começo e no fim não desenha nada: ali o número é da cena', () => { for (const p of [-1, 0, 1, 2]) expect(viaja(p, de, ate, s, op)).toBe(''); });
  it('sai de cima do número de origem e chega em cima do lugar', () => {
    const [x0, y0] = lugar(0.001), [x1, y1] = lugar(0.999); expect(Math.hypot(x0 - de.x, y0 - de.y)).toBeLessThan(0.5); expect(Math.hypot(x1 - ate.x, y1 - ate.y)).toBeLessThan(0.5);
  });
  it('a 1 s para cada 280 px, anda até 12 px por quadro (30 por segundo), sempre para a frente e em passo igual no meio', () => {
    let len = 0; for (let i = 2; i < 500; i++) { const a = meio((i - 1) / 500), b = meio(i / 500); len += Math.hypot(b[0] - a[0], b[1] - a[1]); }
    const Q = Math.ceil(30 * len / 280), passos = Array.from({ length: Q - 2 }, (_, i) => { const a = meio((i + 1) / Q), b = meio((i + 2) / Q); return Math.hypot(b[0] - a[0], b[1] - a[1]); });
    expect(Math.max(...passos)).toBeLessThanOrEqual(12); const miolo = passos.slice(Math.ceil(Q * 0.25), Math.floor(Q * 0.75) - 1); expect(Math.max(...miolo) / Math.min(...miolo)).toBeLessThan(1.12);
  });
  it('o número vai sempre legível, centrado no quadradinho azul, e só ele: um texto, ou os dois da troca de letra no mesmo lugar', () => {
    for (let p = 0.02; p < 1; p += 0.02) {
      const Q = em(p); expect(Q.areas.length).toBe(1); expect(Q.areas[0].c).toBe('f-vez'); expect(Q.nomes.every((n) => n.s === s && n.c.includes('t-viaja'))).toBe(true);
      expect(Q.nomes.reduce((a, n) => a + n.op, 0), 'nunca some no meio do caminho').toBeGreaterThan(0.98); const [a, b] = [Q.areas[0].pts[0][0], Q.areas[0].pts[1][0]], n = Q.nomes[0]; expect(n.x - a).toBeGreaterThan(5); expect(b - n.x).toBeGreaterThan(5); expect(Math.abs(n.x - Q.nomes.at(-1)!.x), 'na troca de letra a tinta fica no mesmo lugar').toBeCloseTo(Q.nomes.length > 1 ? Math.abs((de.dx || 0) - (ate.dx || 0)) : 0, 0);
    }
  });
});
it('o quadradinho cresce com o número e abraça a altura dele', () => { const w = (s: string) => { const [a, b] = leQuadro(caixinha(100, 50, s)).areas[0].pts; return b[0] - a[0]; }; expect(w('5')).toBe(19); expect(w('−4')).toBe(30.5); expect(w('12')).toBeGreaterThan(w('1')); });
