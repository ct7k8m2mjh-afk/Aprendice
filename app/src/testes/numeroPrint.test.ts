import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ImgPrint } from '../ui/QuestaoCartao';

/* Número da questão no print só no simulado da prova inteira (dono, 07/12/2026): fora dele o cabeçalho é cortado
   ou o número é coberto; sem `np`, a imagem aparece inteira. */
describe('ImgPrint: número da questão escondido fora do simulado', () => {
  it('sem np: a imagem inteira, sem corte nem tampa', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q' }));
    expect(h).toBe('<img src="a.webp" alt="q"/>');
  });
  it('cabeçalho: corta o topo pela largura (margem negativa)', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { cw: 0.05, ch: 0.1 } }));
    expect(h).toContain('np-corte');
    expect(h).toContain('margin-top:-5%');
  });
  it('na lupa, o corte do cabeçalho é um recorte pela altura', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { cw: 0.05, ch: 0.1 }, lupa: true }));
    expect(h).toContain('clip-path:inset(10% 0 0 0)');
  });
  it('número no texto: tampa na caixa, na cor do fundo quando há', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { m: [0, 0, 0.1, 0.05], f: '#DDDDDD' } }));
    expect(h).toContain('np-tampa');
    expect(h).toContain('width:10%');
    expect(h).toContain('background:#DDDDDD');
  });
});
