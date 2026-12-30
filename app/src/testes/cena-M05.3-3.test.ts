/** Mover e virar o gráfico (M05.3, página 3): em todo quadro cada curva é uma parábola inteira, e no fim cada uma é a da fórmula escrita embaixo. O que vale para toda cena está em cenasLivro.test.ts. */
import { describe, expect, it } from 'vitest';
import { leQuadro, viagens, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as cenaMjs from '../ui/revisao-livro/folha/vivas/M05.3-3.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type Valores = Record<string, number>;
const C = cenaMjs as { alturas: number[]; linha: { M: { ini: number; fim: number; trilhas: { nome: string; a: number; b: number; luz?: boolean }[] }[]; dur: number }; desenho: (H: number, E?: Valores) => string };
const estado = (tempoMjs as { estado: (L: unknown, t: number) => { E: Valores } }).estado, L = C.linha, q = (H: number, t: number) => leQuadro(C.desenho(H, estado(L, t).E));
const hora = (nome: string) => { for (const m of L.M) for (const x of m.trilhas) if (x.nome === nome && !x.luz) return [m.ini + x.a, m.ini + x.b]; throw new Error(nome); };
/** a origem de cada gráfico é onde os eixos se cruzam; a escala sai da tracejada, que é x² de −2,3 a 2,3 */
const palco = (H: number) => {
  const Q = q(H, 0), E = Q.tracos.filter((x) => x.c === 'f-ax'), y0 = E.find((x) => x.y1 === x.y2)!.y1, cx = E.filter((x) => x.x1 === x.x2).map((x) => x.x1).sort((a, b) => a - b), P = Q.tracos.filter((x) => x.c === 'f-pj' && Math.abs(x.x1 - cx[0]) < 60);
  const ex = (Math.max(...P.map((x) => x.x2)) - cx[0]) / 2.3, ey = (y0 - Math.min(...P.map((x) => x.y1))) / 2.3 ** 2; return { y0, cx, ex, ey };
};
type P = [number, number];
const F: [string, (x: number) => number, P][] = [['f(x) + 2', (x) => x * x + 2, [0, 2]], ['f(x − 2)', (x) => (x - 2) ** 2, [2, 0]], ['f(x + 2)', (x) => (x + 2) ** 2, [-2, 0]], ['−f(x)', (x) => -x * x, [0, 0]]];
/** os pontos da curva azul de um gráfico (curtos: os riscos da seta ficam de fora), já nos números dele */
const curva = (Q: Quadro, S: ReturnType<typeof palco>, i: number): P[] => Q.tracos.filter((t) => t.c === 'f-arco' && t.op > 0.5 && Math.abs(t.x2 - t.x1) < 0.2 * S.ex && t.x1 !== t.x2 && t.y1 !== S.y0 - 0.001).map((t): P => [(t.x1 - S.cx[i]) / S.ex, (S.y0 - t.y1) / S.ey]).filter(([x]) => Math.abs(x) < 4.15);

describe.each(process.env.SABOTA ? [C.alturas[0]] : C.alturas)('altura %i', (H) => {
  const S = palco(H);
  it('no fim, cada curva é a função escrita embaixo dela, com o vértice no lugar', () => {
    const E = estado(L, L.dur).E;
    F.forEach(([nome, f, [vx, vy]], i) => {
      const so = Object.fromEntries(Object.entries(E).map(([k, v]) => [k, /^[agv]\d$/.test(k) && !k.endsWith(String(i + 1)) ? 0 : v])), pts = curva(leQuadro(C.desenho(H, so)), S, i).filter(([x, y]) => Math.abs(y - f(x)) < 0.6 || Math.abs(y) > 0.35);
      expect(pts.length, nome).toBeGreaterThan(40); for (const [x, y] of pts) expect(Math.abs(y - f(x)), `${nome} em x = ${x.toFixed(2)}: ${y.toFixed(2)}`).toBeLessThan(0.09); expect(f(vx) + 0).toBe(vy);
      const v = pts.reduce((a, b) => (Math.abs(b[1] - vy) < Math.abs(a[1] - vy) ? b : a)); expect(Math.abs(v[0] - vx)).toBeLessThan(0.1);
      const n = q(H, L.dur).nomes.filter((k) => k.c.includes('t-m') && Math.abs((k.x0 + k.x1) / 2 - S.cx[i]) < 50).sort((a, b) => a.x0 - b.x0).map((k) => k.s).join(' ').replace(/ \)/, ')').replace('− f', '−f'); expect(n).toBe(nome);
    });
  });
  it('a curva anda primeiro; só depois o 2 sai do gráfico (altura 2, x = 2 e x = −2) e entra na fórmula, que não existia antes', () => {
    const V = viagens((t: number) => q(H, t), L.dur); expect(V.map((v) => v.s)).toEqual(['2', '2', '2']);
    V.forEach((v, i) => { expect(v.t0, `gráfico ${i + 1}`).toBeGreaterThanOrEqual(hora('g' + (i + 1))[1]); const nome = (t: number) => q(H, t).nomes.some((k) => k.op > 0.02 && k.c.includes('t-m') && !k.c.includes('t-viaja') && Math.abs((k.x0 + k.x1) / 2 - S.cx[i]) < 50); expect(nome(v.t0 - 0.05), `gráfico ${i + 1}: a fórmula antes do gráfico`).toBe(false); expect(nome(v.t1)).toBe(true); });
    expect(Math.abs(V[0].de[1] - 7 - (S.y0 - 2 * S.ey))).toBeLessThan(1); expect(Math.abs(V[1].de[0] - (S.cx[1] + 2 * S.ex))).toBeLessThan(1); expect(Math.abs(V[2].de[0] - (S.cx[2] - 2 * S.ex))).toBeLessThan(7);
    const m = q(H, L.dur).nomes.find((k) => k.s === '−2')!; expect(Math.abs((m.x0 + m.x1) / 2 - (S.cx[2] - 2 * S.ex))).toBeLessThan(2.5);
  });
  it('na virada, cada ponto troca de lado do eixo: a abertura passa de 1 para −1 sem sair do vértice', () => {
    const [a, b] = hora('g4'), ab: number[] = [];
    for (let k = 0; k <= 16; k++) { const E = { ...estado(L, a + ((b - a) * k) / 16).E, g1: 0, g2: 0, g3: 0, a1: 0, a2: 0, a3: 0, a4: 1 }, p = curva(leQuadro(C.desenho(H, E)), S, 3).filter(([x]) => Math.abs(x) > 0.8), r = p.map(([x, y]) => y / x ** 2), m = r.reduce((s, v) => s + v, 0) / r.length; expect(Math.max(...r) - Math.min(...r)).toBeLessThan(0.15); ab.push(m); }
    expect(ab[0]).toBeCloseTo(1, 1); expect(ab.at(-1)).toBeCloseTo(-1, 1); ab.slice(1).forEach((v, i) => expect(v).toBeLessThanOrEqual(ab[i] + 0.01));
  });
});
