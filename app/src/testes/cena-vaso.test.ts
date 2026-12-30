/**
 * O vaso ilustrado (M05.3 p. 2): a matemática de cada quadro, lida do desenho em pixels e refeita aqui por outro caminho, e a frase
 * dentro do desenho. O que vale para toda cena está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { batem, corta, CHEIOS, leQuadro, tapa, viagens, type Area, type Imagem, type Nome, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as vasoMjs from '../ui/revisao-livro/folha/vivas/M05.3-2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type Valores = Record<string, number>;
interface Estado { k: number; fala: string; pedacos: { t: string; op: number }[]; E: Valores }
interface Cena { alturas: number[]; linha: { M: { ini: number; fim: number; fala: string }[]; dur: number }; numeros: () => Record<string, number>; desenho: (H: number, E?: Valores, extra?: number) => string; nota: (H: number, e: Estado, tela: { z: number; extra: number }) => string }
const estado = (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado, C = vasoMjs as Cena;
const E = (t: number) => estado(C.linha, t).E, q = (H: number, t: number): Quadro => leQuadro(C.desenho(H, E(t))), cada = (n = 10) => Array.from({ length: Math.floor(C.linha.dur * n) + 1 }, (_, i) => i / n);
const xs = (a: Area | Imagem) => a.pts.map((p) => p[0]), ys = (a: Area | Imagem) => a.pts.map((p) => p[1]), peca = (Q: Quadro, n: string) => Q.imagens.filter((i) => i.src.includes(`vaso/${n}.webp`));

describe('o vaso ilustrado', () => {
  it('100 cm³ por minuto: 2 cm por min na base de 50, 4 na de 25', () => { const N = C.numeros(); expect([N.r1 * N.b1, N.r2 * N.b2]).toEqual([N.v, N.v]); expect(N.b1 * 8 + N.b2 * 8).toBe(100 * (8 - 2)); });
  it.each(C.alturas)('altura %i: em todo quadro, a água da frente chega à altura do ponto do gráfico, e o volume dela é o que entrou', (H) => {
    const F = q(H, C.linha.dur), y16 = F.nomes.find((n) => n.s === '16')!.y, y8 = F.nomes.find((n) => n.s === '8' && n.x < 400)!.y, cm = (y8 - y16) / 8, n4 = F.nomes.find((n) => n.s === '4' && n.y > y8)!.x, n6 = F.nomes.find((n) => n.s === '6')!.x, porMin = (n6 - n4) / 2;
    for (const t of cada(20)) {
      const Q = q(H, t), m = E(t).t, frente = Q.areas.filter((a) => a.c === 'f-ag1'), entrou = 100 * (Math.min(m, 4) + Math.max(0, m - 6)), p = Q.pontos.at(-1)!;
      expect(p.x).toBeCloseTo(n4 + (m - 4) * porMin, 0);
      if (!frente.length) { expect(entrou).toBeLessThan(6); continue; }
      // a borda da frente: 15 pontos em onda; o meio dela é o nível
      const borda = frente[0].pts.slice(0, 15).map((v) => v[1]), nivel = (Math.max(...borda) + Math.min(...borda)) / 2, h = (y8 - 7 + 8 * cm - nivel) / cm;
      expect(Math.abs(nivel - p.y), `${t} s: água em ${nivel}, ponto em ${p.y}`).toBeLessThan(2.2);
      expect(Math.max(...borda) - Math.min(...borda), `${t} s: onda alta demais`).toBeLessThan(5);
      const tem = 50 * Math.min(h, 8) + 25 * Math.max(0, h - 8); expect(Math.abs(tem - entrou), `${t} s: ${tem} e entraram ${entrou}`).toBeLessThan(13);
      // a imagem da água começa logo abaixo da borda e vai até o fundo: nunca há água pintada acima do nível
      for (const i of peca(Q, 'agua')) { expect(Math.min(...ys(i))).toBeGreaterThan(nivel); expect(Math.min(...ys(i)) - nivel).toBeLessThan(4); }
    }
  });
  it('a parte larga tem o dobro da largura da estreita, e as duas têm 8 cm', () => {
    const larga = q(360, C.linha.M[2].ini).areas.find((a) => a.c === 'f-ag1')!, estreita = q(360, C.linha.dur).areas.find((a) => a.c === 'f-ag1')!, w = (a: Area) => Math.max(...xs(a)) - Math.min(...xs(a));
    expect(w(larga) / w(estreita)).toBeCloseTo(2, 1);
  });
  it('a história para nos minutos 4, 6 e 8, e a água só corre com a torneira aberta', () => {
    expect(C.linha.M.map((m) => E(m.fim - 0.01).t)).toEqual([0, 4, 4, 6, 8, 8]);
    for (const t of cada(30)) { const { t: m, j } = E(t), Q = q(360, t), corre = Q.areas.some((a) => a.c === 'f-agj'); if ((m > 0.05 && m < 3.95) || (m > 6.05 && m < 7.95)) expect(corre, `minuto ${m}`).toBe(true); if (m > 4 && m <= 6 && j <= 2) expect(corre, `minuto ${m}`).toBe(false); if (corre) expect(j % 2).toBeGreaterThan(0); }
  });
  it('o jato sai da boca da torneira e bate na água; o respingo fica onde ele bate', () => {
    for (const t of cada(20)) { const m = E(t).t; if (!((m > 0.3 && m < 3.7) || (m > 6.3 && m < 7.7))) continue; const Q = q(360, t), j = Q.areas.find((a) => a.c === 'f-agj')!, r = Q.imagens.find((i) => /respingo/.test(i.src))!, p = Q.pontos.at(-1)!; expect(Math.abs(Math.max(...ys(j)) - p.y)).toBeLessThan(8); expect(Math.abs((Math.max(...xs(r)) + Math.min(...xs(r))) / 2 - (Math.max(...xs(j)) + Math.min(...xs(j))) / 2)).toBeLessThan(4); expect(Math.abs(Math.max(...ys(r)) - p.y)).toBeLessThan(8); }
  });
  it('quando a torneira fecha, a água se acalma e fica reta', () => { const b = q(360, C.linha.M[2].ini + 0.1).areas.find((a) => a.c === 'f-ag1')!.pts.slice(0, 15).map((v) => v[1]); expect(Math.max(...b) - Math.min(...b)).toBeLessThan(0.2); });
  it('os números saem do desenho nesta ordem', () => { expect(viagens((t) => q(C.alturas[0], t), C.linha.dur).map((v) => v.s)).toEqual(['100', '50', '100', '25']); });
});

/** as folhas de verdade: [altura, escala na tela, largura a mais], medidas em 1440x900, 1280x800, 1440x789, 1366x768, 1280x720, 1366x657 e 1920x945 */
const TELAS = [[360, 1.007, 0], [360, 0.888, 0], [360, 0.874, 101], [360, 0.847, 82], [360, 0.785, 87], [270, 0.776, 151], [330, 1.101, 151]];
describe('a frase dentro do desenho', () => {
  it('as duas linhas são um bloco só: em toda folha, 26 px na tela em cima, 1,15 vez isso embaixo, e entrelinha de 0,82 (a prancha de espaços)', () => {
    for (const [H, z, extra] of TELAS) for (const m of C.linha.M) {
      const T = [...C.nota(H, estado(C.linha, m.fim - 0.01), { z, extra }).matchAll(/<text[^>]*font-size:([\d.]+)px" x="[^"]+" y="([\d.]+)"/g)].map((x) => [+x[1], +x[2]]); expect(T).toHaveLength(2);
      expect(T[0][0] * z, `${H} ${z}`).toBeCloseTo(26.2, 0); expect(T[1][0] / T[0][0]).toBeCloseTo(1.15, 2); expect((T[1][1] - T[0][1]) / T[1][0]).toBeCloseTo(0.82, 1); expect(T[1][1] - T[0][1]).toBeLessThan(T[1][0] * 0.84);
    }
  });
  it('até 6 palavras, e 26 px ou mais na tela, em toda folha', () => {
    for (const m of C.linha.M) expect(m.fala.split(/\s+/).length, m.fala).toBeLessThanOrEqual(6);
    for (const [H, z, extra] of TELAS) for (const m of C.linha.M) for (const x of C.nota(H, estado(C.linha, m.fim - 0.01), { z, extra }).matchAll(/<text[^>]*font-size:([\d.]+)px/g)) expect(+x[1] * z, `${H} ${z}`).toBeGreaterThanOrEqual(26);
  });
  it.each(TELAS)('altura %i, escala %f, mais %i px: a frase não encosta em nome, linha, ponto, número que passa nem peça', (H, z, extra) => {
    const ruim = new Set<string>(), e0 = 40 - extra / 2, e1 = 636 + extra / 2;
    for (const t of cada(12)) {
      const Q = leQuadro(C.desenho(H, E(t), extra)), F = leQuadro(C.nota(H, estado(C.linha, t), { z, extra })), fr: Nome[] = F.nomes.filter((n) => n.op > 0.3); if (!fr.length) continue;
      for (const n of fr) {
        if (n.x0 < e0 || n.x1 > e1 || n.y0 < 0 || n.y1 > H) ruim.add(`"${n.s}" sai da figura (${n.x0.toFixed(0)} a ${n.x1.toFixed(0)}, ${n.y0.toFixed(0)} a ${n.y1.toFixed(0)})`);
        for (const o of Q.nomes) if (o.op > 0.3 && batem(n, o, 1)) ruim.add(`"${n.s}" bate em "${o.s}"${o.c.includes('t-viaja') ? ' (que passa)' : ''}`);
        for (const s of Q.tracos) if (s.op > 0.3 && (CHEIOS.has(s.c) || s.c === 'f-ax') && corta(n, s)) ruim.add(`"${n.s}" cortado por ${s.c}`);
        for (const p of Q.pontos) if (p.op > 0.3 && tapa(n, p)) ruim.add(`"${n.s}" tapado pelo ponto`);
        // o vaso e a torneira: a parte de cima do vaso é mais estreita que a caixa da imagem
        const v = peca(Q, 'frente')[0], w = Math.max(...xs(v)) - Math.min(...xs(v)), alto = n.y1 < Math.min(...ys(v)) + 0.49 * (Math.max(...ys(v)) - Math.min(...ys(v)));
        if (n.y1 > Math.min(...ys(v)) && n.x0 < Math.max(...xs(v)) - (alto ? 0.2 : 0.02) * w) ruim.add(`"${n.s}" em cima do vaso`);
        for (const i of [...peca(Q, 'torneira'), ...peca(Q, 'cabo')]) if (n.x0 < Math.max(...xs(i)) - 2 && n.y0 < Math.max(...ys(i)) && n.y1 < Math.min(...ys(v))) ruim.add(`"${n.s}" em cima da torneira`);
      }
    }
    expect([...ruim]).toEqual([]);
  }, 30000);
});
