/** A peça ilustrada (figuras/ilustra.mjs): posição, giro, virada, recorte, entrada e troca de pose, lidos do SVG em pixels; e a conferência que toda cena com imagem passa. */
import { describe, expect, it } from 'vitest';
import { leQuadro, queixasDeImagem, type Quadro } from './quadro';
// @ts-expect-error peças em .mjs
import * as M from '../../../docs/revisao/mat/folhas/figuras/ilustra.mjs';

type O = Record<string, unknown>;
const { ilustra, entra, anda, enche, pose, imagensDe, arquivo } = M as { ilustra: (n: string, o: O) => string; entra: (n: string, o: O, p: number, d?: O) => string; anda: (a: number[], b: number[], p: number, alto?: number) => { x: number; y: number }; enche: (n: string, o: O, p: number, lado?: string) => string; pose: (n: string[], p: number, v?: number) => string; imagensDe: (s: string) => string[]; arquivo: (n: string) => string };
const uma = (svg: string) => { const I = leQuadro(svg).imagens; expect(I.length).toBe(1); return I[0]; }, perto = (a: number[][], b: number[][]) => a.forEach((p, i) => p.forEach((v, j) => expect(v, `canto ${i + 1}`).toBeCloseTo(b[i][j], 1)));
const T = { x: 200, y: 100, w: 60, h: 30 }, nome = (s: string, x: number, y: number) => `<text class="f-t t-semh" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;

describe('a peça no lugar', () => {
  it('o apoio cai em (x, y): no meio, ou nos pés', () => {
    perto(uma(ilustra('muro/tijolo', T)).pts, [[170, 85], [230, 85], [230, 115], [170, 115]]);
    perto(uma(ilustra('muro/pedreiro', { ...T, py: 1 })).pts, [[170, 70], [230, 70], [230, 100], [170, 100]]);
    expect(uma(ilustra('muro/tijolo', T)).src).toBe('ilustracoes/cenas/muro/tijolo.webp');
  });
  it('gira em volta do apoio, no sentido do relógio, e vira de cabeça para baixo sem sair do lugar', () => {
    perto(uma(ilustra('a', { ...T, gira: 90 })).pts, [[215, 70], [215, 130], [185, 130], [185, 70]]);
    perto(uma(ilustra('a', { ...T, py: 1, sy: -1 })).pts, [[170, 130], [230, 130], [230, 100], [170, 100]]);
    expect(ilustra('a', { ...T, sy: 0 })).toBe('');
  });
  it('o recorte mostra só a parte pedida, no lugar certo, também com a peça girada', () => {
    perto(uma(ilustra('a', { ...T, corte: { x0: 0.5, y1: 0.5 } })).pts, [[200, 85], [230, 85], [230, 100], [200, 100]]);
    perto(uma(ilustra('a', { ...T, gira: 180, corte: { x1: 0.5 } })).pts, [[230, 115], [200, 115], [200, 85], [230, 85]]);
  });
});
describe('entrar, andar, encher e trocar de pose', () => {
  it('entrar: invisível no começo, inteira e no lugar no fim, sempre para a frente', () => {
    expect(entra('a', T, 0)).toBe(''); expect(entra('a', T, 1)).toBe(ilustra('a', T)); let y = -1; for (let p = 0.05; p <= 1; p += 0.05) { const i = uma(entra('a', T, p)); expect(i.eixo[1]).toBeGreaterThanOrEqual(y); y = i.eixo[1]; }
  });
  it('andar: sai de um lugar e chega no outro; com `alto`, passa por cima no meio', () => { expect(anda([10, 50], [110, 20], 0)).toEqual({ x: 10, y: 50 }); expect(anda([10, 50], [110, 20], 1, 30)).toEqual({ x: 110, y: 20 }); expect(anda([0, 50], [100, 50], 0.5, 30)).toEqual({ x: 50, y: 20 }); });
  it('encher: a parte cheia cresce do lado certo, na proporção exata', () => {
    for (const p of [0.25, 0.6, 1]) { const Y = uma(enche('a', T, p)).pts.map((q) => q[1]); expect(Math.max(...Y)).toBeCloseTo(115, 1); expect(Math.max(...Y) - Math.min(...Y)).toBeCloseTo(30 * p, 1); const X = uma(enche('a', T, p, 'esq')).pts.map((q) => q[0]); expect(Math.min(...X)).toBeCloseTo(170, 1); expect(Math.max(...X)).toBeCloseTo(170 + 60 * p, 1); }
    expect(enche('a', T, 0)).toBe('');
  });
  it('pose: percorre a lista na ordem, repete e termina na última', () => { const N = ['p1', 'p2']; expect([0, 0.49, 0.5, 1].map((p) => pose(N, p))).toEqual(['p1', 'p1', 'p2', 'p2']); expect([0, 0.3, 0.6, 0.9].map((p) => pose(N, p, 2))).toEqual(['p1', 'p2', 'p1', 'p2']); });
  it('a lista de imagens de um desenho, sem repetir', () => expect(imagensDe(ilustra('a', T) + ilustra('b', T) + ilustra('a', T))).toEqual([arquivo('a'), arquivo('b')]));
});
describe('o que toda cena com imagem cumpre', () => {
  const H = 300, conta = (f: (k: number) => string, n = 20) => queixasDeImagem(Array.from({ length: n }, (_, k): { t: number; Q: Quadro } => ({ t: k / 60, Q: leQuadro(f(k)) })), H);
  it('peça que anda devagar, embaixo do número, passa', () => expect(conta((k) => ilustra('a', { ...T, x: 200 + 5 * k }) + nome('6', 240, 105))).toEqual([]));
  it('acusa a que cobre o número, também girada', () => { expect(conta(() => nome('6', 200, 105) + ilustra('a', T))).toEqual(['0.00 s: a cobre "6"']); expect(conta(() => nome('6', 200, 132) + ilustra('a', T))).toEqual([]); expect(conta(() => nome('6', 200, 132) + ilustra('a', { ...T, gira: 90 }))[0]).toMatch(/cobre "6"/); });
  it('acusa a que sai do palco, a que pula e a que aparece ou some de uma vez', () => {
    expect(conta(() => ilustra('a', { ...T, x: 630 }))[0]).toMatch(/sai do palco/); expect(conta((k) => ilustra('a', { ...T, x: k < 10 ? 200 : 230 }))[0]).toMatch(/pula/);
    expect(conta((k) => (k < 10 ? '' : ilustra('a', T)))[0]).toMatch(/aparece de uma vez/); expect(conta((k) => (k < 10 ? ilustra('a', T) : ''))[0]).toMatch(/some de uma vez/);
  });
  it('trocar de pose no mesmo lugar, entrar aos poucos e encher por recorte passam', () => { expect(conta((k) => ilustra(pose(['a', 'b'], k / 19, 3), T))).toEqual([]); expect(conta((k) => entra('a', T, k / 19))).toEqual([]); expect(conta((k) => ilustra('vazio', T) + enche('cheio', T, k / 19))).toEqual([]); });
  it('dentro de um grupo girado só entra imagem', () => expect(() => leQuadro('<g transform="translate(1 2) rotate(5)"><line x1="0" y1="0" x2="1" y2="1"/></g>')).toThrow(/só imagem gira/));
});
