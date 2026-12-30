/** a troca de quadro que não refaz as imagens (ui/revisao-livro/folha/emenda.ts), com a cena do vaso inteira */
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { emenda } from '../ui/revisao-livro/folha/emenda';
// @ts-expect-error cena em .mjs
import * as vaso from '../ui/revisao-livro/folha/vivas/M05.3-2.mjs';
// @ts-expect-error motor em .mjs
import * as tempo from '../ui/revisao-livro/folha/vivas/tempo.mjs';

const novo = () => document.createElementNS('http://www.w3.org/2000/svg', 'g'), igual = (svg: string) => { const v = novo(); v.innerHTML = svg; return v.innerHTML; };
const quadro = (t: number) => { const e = tempo.estado(vaso.linha, t); return vaso.desenho(360, e.E) + vaso.nota(360, e, 'papel', { z: 1, extra: 0 }) as string; };

describe('emenda', () => {
  it('cada quadro fica igual ao desenho pedido, para a frente, para trás e aos saltos', () => {
    const g = novo(), D = vaso.linha.dur as number;
    for (const t of [...Array.from({ length: Math.ceil(D * 6) }, (_, i) => i / 6), D, 20, 4, 12.3, 0, 27, 2.9]) { emenda(g, quadro(t)); expect(g.innerHTML === igual(quadro(t)), `${t} s`).toBe(true); }
  });
  it('o vaso, a torneira e o papel são as mesmas imagens do começo ao fim', () => {
    const g = novo(), pega = (n: string) => g.querySelector(`image[href*="vaso/${n}.webp"]`); emenda(g, quadro(0));
    const antes = ['fundo', 'frente', 'torneira', 'cabo', 'papel'].map((n) => [n, pega(n)] as const);
    for (let t = 0; t <= vaso.linha.dur; t += 1 / 20) { emenda(g, quadro(t)); for (const [n, i] of antes) expect(pega(n) === i, `${n} refeita em ${t.toFixed(2)} s`).toBe(true); }
  });
  it('a água, enquanto há água, também', () => {
    const g = novo(); let i: Element | null = null, trocas = 0;
    for (let t = 3.6; t <= vaso.linha.dur; t += 1 / 20) { emenda(g, quadro(t)); const x = g.querySelector('image[href*="vaso/agua.webp"]'); if (i && x !== i) trocas++; i = x; }
    expect(trocas).toBe(0);
  });
});
