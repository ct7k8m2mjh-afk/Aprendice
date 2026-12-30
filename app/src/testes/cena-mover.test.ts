/** Mover e virar x² (M05.3 p. 3): a curva de cada quadro é a da conta escrita ao lado. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { leQuadro, linhasDe, viagens, voa } from './quadro';
import { frase, type CenaComFrase, type Estado } from './fraseCena';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M05.3-3.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

const C = cenaMjs as CenaComFrase & { alturas: number[]; medidas: (H: number) => { ex: number; ey: number; cx: number; y0: number } }, L = C.linha;
const est = (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado(L, t), svg = (H: number, t: number) => C.desenho(H, est(t).E), q = (H: number, t: number) => leQuadro(svg(H, t));
/** as curvas azuis do quadro, em unidades do gráfico */
const curvas = (H: number, t: number) => { const M = C.medidas(H); return [...svg(H, t).matchAll(/(?:<g style="opacity:([\d.]+)">)?<path class="f-arco" d="([^"]+)" style="fill:none;stroke-width:3.2"/g)].map((m) => ({ op: m[1] ? +m[1] : 1, P: [...m[2].matchAll(/([\d.-]+) ([\d.-]+)/g)].map((v) => [(+v[1] - M.cx) / M.ex, (M.y0 - +v[2]) / M.ey]) })); };
const pontos = (H: number, t: number) => { const M = C.medidas(H); return q(H, t).pontos.filter((p) => p.op > 0.9).map((p) => [(p.x - M.cx) / M.ex, (M.y0 - p.y) / M.ey].map((v) => Math.round(v * 10) / 10 + 0)); };

describe.each(C.alturas)('mover x², altura %i', (H) => {
  it('no fim de cada momento, a curva nítida é a da equação, ponto por ponto, e o ponto da conta está nela', () => {
    const f: ((x: number) => number)[] = [(x) => x * x, (x) => x * x + 2, (x) => (x - 2) ** 2, (x) => (x + 2) ** 2, (x) => -x * x], marca = [[1, 1], [1, 3], [2, 0], [-2, 0], [1, -1]];
    f.forEach((fn, i) => { const t = L.M[i].fim - 0.02, V = curvas(H, t).filter((c) => c.op > 0.9); expect(V.length, `momento ${i + 1}`).toBe(1); expect(V[0].P.length).toBeGreaterThan(40); for (const [x, y] of V[0].P) expect(Math.abs(y - fn(x)), `momento ${i + 1}, x = ${x}`).toBeLessThan(0.03); expect(pontos(H, t)).toContainEqual(marca[i]); });
  });
  it('a curva nunca muda de forma: só anda (ou vira, no −x²)', () => {
    for (let t = 0; t <= L.M[4].ini; t += 0.1) for (const { P } of curvas(H, t)) { if (P.length < 30 || P[P.length - 1][0] - P[0][0] < 2.5) continue; const n = P.length, [a, b, c] = [P[0], P[n >> 1], P[n - 1]], k = ((c[1] - b[1]) / (c[0] - b[0]) - (b[1] - a[1]) / (b[0] - a[0])) / (c[0] - a[0]); expect(k, `${t.toFixed(1)} s`).toBeCloseTo(1, 1); }
  });
  it('a resolução fica inteira na tela no fim, linha por linha', () => {
    const l = linhasDe(q(H, L.dur).nomes.filter((n) => n.op > 0.9 && n.c.includes('f-mao') && !voa(n))).map((s) => s.replace(/\s+/g, ' ').replace(/ ²/g, '²'));
    expect(l.join(' | ')).toMatch(/1² = 1.*1² \+ 2 = 3.*x − 2 = 0.*x = 2.*x \+ 2 = 0.*x = − ?2.*−\( 1² \) = −1/);
  });
  it('o número sai do eixo para a conta, e o resultado volta para o eixo antes de a curva andar', () => {
    const V = viagens((t: number) => q(H, t), L.dur); expect(V.map((v) => v.s)).toEqual(['1', '1', '1', '2', '3', '2', '2', '2', '−2', '1', '−1']);
    const M = C.medidas(H), perto = (p: [number, number], x: number, y: number) => Math.abs(p[0] - (M.cx + x * M.ex)) < 26 && Math.abs(p[1] - (M.y0 - y * M.ey)) < 26;
    [[0, 1, 0], [2, 1, 0], [9, 1, 0]].forEach(([i, x, y]) => expect(perto(V[i].de, x, y), `saída ${i}`).toBe(true)); [[1, 0, 1], [4, 0, 3], [6, 2, 0], [8, -2, 0], [10, 0, -1]].forEach(([i, x, y]) => expect(perto(V[i].ate, x, y), `chegada ${i}`).toBe(true));
    [[4, 's2'], [6, 's3'], [8, 's4'], [10, 's5']].forEach(([i, s]) => expect(est(V[i as number].t1).E[s as string]).toBeLessThan(0.05));
  });
  it('o termo que atravessa o igual troca de sinal', () => {
    for (const [n, de, para] of [[3, '−', '+'], [4, '+', '−']] as [number, string, string][]) { const s = (p: number) => { let t = 0; while (est(t).E['t' + n] < p) t += 0.02; return q(H, t).nomes.filter((k) => k.c.includes('t-t') && k.op > 0.5).map((k) => k.s); }; expect(s(0.3)).toEqual([de]); expect(s(0.75)).toEqual([para]); }
  });
});
describe('a frase', () => {
  it('"x = 2" e a seta só entram quando a conta chegou ao 2, e a seta aponta para ele no eixo (antes ela apontava para o 0)', () => {
    const N = (cenaMjs as { nota: (H: number, e: { k: number; pedacos: { t: string; op: number }[]; E: Record<string, number> }) => string }).nota, M = C.medidas(300);
    for (const [k, n, v] of [[2, 'n3', 2], [3, 'n4', -2]]) {
      const cheia = (E: Record<string, number>) => N(300, { k: k as number, pedacos: [{ t: 'O parêntese dá 0 em', op: 1 }, { t: ` x = ${v}`, op: 0 }], E });
      const { ini, fim } = L.M[k as number]; let pousou = false;
      for (let t = ini + 0.02; t < fim; t += 0.05) {
        const { E, pedacos } = est(t); if (E[n] <= 0) expect(pedacos[1].op, `${t.toFixed(2)} s`).toBe(0);
        const seta = /class="f-traco"[^>]* d="([^"]+)"/.exec(cheia(E)); if (E[n] < 0.8) { expect(seta, `${t.toFixed(2)} s`).toBeNull(); continue; }
        if (E[n] < 1) continue; pousou = true; const p = [...seta![1].matchAll(/([\d.-]+) ([\d.-]+)/g)].at(-1)!; expect(Math.abs(+p[1] - (M.cx + (v as number) * M.ex)), `${t.toFixed(2)} s`).toBeLessThan(16);
      }
      expect(pousou).toBe(true);
    }
  });
  it.each([[300, 1.007, 0], [300, 0.888, 0], [270, 0.776, 151], [300, 0.785, 87], [300, 1.101, 151]])('altura %i, escala %f, mais %i px: no fim, o nome de cada curva fica abaixo do número do eixo', (H, z, extra) => {
    const nomes = leQuadro((C.desenho as (H: number, E?: Record<string, number>, extra?: number, z?: number) => string)(H, undefined, extra, z)).nomes, de = (s: string) => nomes.find((n) => n.s === s && n.op > 0.9)!;
    for (const [nome, num] of [['(x − 2)²', '2'], ['(x + 2)²', '−2']]) expect(de(nome).y - de(num).y, nome).toBeGreaterThan(14 / z * 1.4);
  });
  it.each([[300, 1.007, 0], [300, 0.888, 0], [300, 0.874, 101], [300, 0.847, 82], [300, 0.785, 87], [270, 0.776, 151], [300, 1.101, 151]])('altura %i, escala %f, mais %i px: não encosta em nada', (...tela) => {
    expect(frase(C, est, tela, () => [])).toEqual([]);
  }, 30000);
});
