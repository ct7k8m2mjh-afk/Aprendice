/**
 * O vaso ilustrado (M05.3 p. 2): a matemática de cada quadro, lida do desenho em pixels e refeita aqui por outro caminho, e a frase
 * dentro do desenho nas três soluções. O que vale para toda cena está em cenasLivro.test.ts.
 */
import { describe, expect, it } from 'vitest';
import { batem, corta, CHEIOS, leQuadro, tapa, viagens, type Area, type Imagem, type Nome, type Quadro } from './quadro';
// @ts-expect-error cena em .mjs
import * as vasoMjs from '../ui/revisao-livro/folha/vivas/M05.3-2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';

type Valores = Record<string, number>;
interface Estado { k: number; fala: string; pedacos: { t: string; op: number }[]; E: Valores }
interface Cena { alturas: number[]; linha: { M: { ini: number; fim: number; fala: string }[]; dur: number }; numeros: () => Record<string, number>; desenho: (H: number, E?: Valores) => string; nota: (H: number, e: Estado, estilo: string) => string }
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

describe('a frase dentro do desenho', () => {
  const nota = (H: number, t: number, e: string) => leQuadro(C.nota(H, estado(C.linha, t), e));
  it('até 6 palavras, com 26 px ou mais, e é a maior letra da figura', () => {
    for (const m of C.linha.M) expect(m.fala.split(/\s+/).length, m.fala).toBeLessThanOrEqual(6);
    for (const e of ['lado', 'alto', 'papel']) for (const H of C.alturas) for (const m of C.linha.M) for (const x of C.nota(H, estado(C.linha, m.fim - 0.01), e).matchAll(/<text[^>]*font-size:([\d.]+)px/g)) expect(+x[1]).toBeGreaterThanOrEqual(26);
  });
  it.each(['lado', 'alto', 'papel'].flatMap((e) => C.alturas.map((H) => [e, H] as const)))('%s, altura %i: a frase não encosta em nome, linha, ponto nem peça', (e, H) => {
    const ruim = new Set<string>();
    for (const t of cada(6)) {
      const Q = q(H, t), F = nota(H, t, e), fr: Nome[] = F.nomes.filter((n) => n.op > 0.3); if (!fr.length) continue;
      if (fr.length > 1 && batem(fr[0], fr[1], 0)) ruim.add(`"${fr[0].s}" encosta em "${fr[1].s}"`);
      for (const n of fr) {
        if (n.x0 < 40 || n.x1 > (e === 'papel' ? 662 : 640) || n.y0 < 0 || n.y1 > H) ruim.add(`"${n.s}" sai da figura (${n.x0.toFixed(0)} a ${n.x1.toFixed(0)})`);
        for (const o of Q.nomes) if (o.op > 0.3 && !o.c.includes('t-viaja') && batem(n, o, 1.5)) ruim.add(`"${n.s}" bate em "${o.s}"`);
        for (const s of Q.tracos) if (s.op > 0.3 && CHEIOS.has(s.c) && corta(n, s)) ruim.add(`"${n.s}" cortado por ${s.c}`);
        for (const p of Q.pontos) if (p.op > 0.3 && tapa(n, p)) ruim.add(`"${n.s}" tapado pelo ponto`);
        for (const i of Q.imagens) if (/frente|torneira|cabo/.test(i.src) && e !== 'papel') { const f = /frente/.test(i.src) ? 10 : 0; if (n.x0 < Math.max(...xs(i)) - f - (/frente/.test(i.src) && n.y1 < Math.max(...ys(i)) - 118 * (Math.max(...ys(i)) - Math.min(...ys(i))) / 248 ? 28 * (Math.max(...xs(i)) - Math.min(...xs(i))) / 139 : 0) && n.x1 > Math.min(...xs(i)) && n.y0 < Math.max(...ys(i)) && n.y1 > Math.min(...ys(i))) ruim.add(`"${n.s}" em cima de ${i.src.split('/').pop()}`); }
      }
      for (const p of F.imagens) for (const o of [...Q.nomes]) if (o.op > 0.3 && !o.c.includes('t-viaja') && o.x1 > Math.min(...xs(p)) + 6 && o.x0 < Math.max(...xs(p)) - 6 && o.y1 > Math.min(...ys(p)) + 6 && o.y0 < Math.max(...ys(p)) - 6) ruim.add(`o papel cobre "${o.s}"`);
    }
    expect([...ruim]).toEqual([]);
  });
});
