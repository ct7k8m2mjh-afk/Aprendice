import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/*
 * Decisão d07 (dono, 02/12/2026), figura α/β-glicose da teoria de Biologia (B02): "OH, H estão muito próximos".
 * A figura refeita (scripts/figura_glicose.py → conteudo-fonte/figuras-redesenhadas/bio/B02.json) abre espaço entre os
 * grupos; o converte.py a usa no lugar da original. Na original, o H de baixo do C5 ficava a 29 px do OH de cima do C3.
 */

const TITULO = 'α-glicose e β-glicose (projeção de Haworth)';
const FONTE = resolve(__dirname, '../../conteudo-fonte/figuras-redesenhadas/bio/B02.json');
const PUBLICO = resolve(__dirname, '../../public/conteudo/bio/figuras.json');

type Txt = { x: number; y: number; s: string };
const svgDe = (u: string) => Buffer.from(u.split('base64,')[1], 'base64').toString('utf8');
const textos = (svg: string): Txt[] =>
  [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].map((m) => ({ x: +m[1], y: +m[2], s: m[3] }));
const dist = (a: Txt, b: Txt) => Math.hypot(a.x - b.x, a.y - b.y);

function menorDistancia(ts: Txt[]): number {
  let min = Infinity;
  for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) min = Math.min(min, dist(ts[i], ts[j]));
  return min;
}

describe('figura α/β-glicose com espaço entre OH e H (decisão d07, 02/12/2026)', () => {
  const fig = (JSON.parse(readFileSync(FONTE, 'utf8')) as { t: string; u: string }[]).find((f) => f.t === TITULO)!;
  const svg = svgDe(fig.u);
  const ts = textos(svg);

  it('grupos (OH, H, CH₂OH, O) a pelo menos 55 px um do outro', () => {
    const grupos = ts.filter((t) => /^(OH|H|O|CH₂OH)$/.test(t.s));
    expect(grupos.length).toBe(2 * 11);
    expect(menorDistancia(grupos)).toBeGreaterThanOrEqual(55);
  });

  it('números dos carbonos a pelo menos 35 px de qualquer grupo e fora dos traços do anel', () => {
    const nums = ts.filter((t) => /^[1-5]$/.test(t.s));
    const grupos = ts.filter((t) => /^(OH|H|O|CH₂OH)$/.test(t.s));
    expect(nums.length).toBe(10);
    for (const n of nums) for (const g of grupos) expect(dist(n, g)).toBeGreaterThanOrEqual(35);
  });

  it('a química não muda: α com OH do C1 embaixo, β com OH do C1 em cima', () => {
    const vermelhos = (dx: number) =>
      [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*fill="#F0566E"[^>]*>OH<\/text>/g)]
        .map((m) => ({ x: +m[1] - dx, y: +m[2] }))
        .filter((p) => p.x >= 0 && p.x < 350);
    const c1 = 316;
    const alfa = vermelhos(0).find((p) => p.x === c1)!;
    const beta = vermelhos(350).find((p) => p.x === c1)!;
    expect(alfa.y).toBeGreaterThan(196);
    expect(beta.y).toBeLessThan(196);
    // 4 OH por molécula (C1, C2, C3, C4) + CH₂OH
    expect(vermelhos(0).length).toBe(4);
    expect(vermelhos(350).length).toBe(4);
  });

  it.skipIf(!existsSync(PUBLICO))('o conteúdo do site usa a figura refeita', () => {
    const pub = JSON.parse(readFileSync(PUBLICO, 'utf8')) as Record<string, { t: string; u: string }[]>;
    const noSite = pub.B02.find((f) => f.t === TITULO)!;
    expect(noSite.u).toBe(fig.u);
  });
});
