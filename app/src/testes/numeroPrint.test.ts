import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ImgPrint } from '../ui/QuestaoCartao';
import { textoDoPrint, textoIncompleto } from '../logica/textoDoPrint';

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
  // varredura de 22/12/2026: traços da página da prova na beira do print (bordas.py)
  it('traço do pé e traços dos lados: corta embaixo e cobre os lados, junto com a tampa do número', () => {
    const h = renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { m: [0, 0, 0.1, 0.05], pw: 0.02, ph: 0.04, e: 0.01, d: 0.02 } }));
    expect(h).toContain('np-corte'); expect(h).toContain('margin-bottom:-2%');
    expect(h.match(/np-tampa/g)).toHaveLength(3); expect(h).toContain('right:0'); expect(h).toContain('data-fora="0.02"');
    // print de duas partes: cobre só a altura do traço, para não esconder a letra da alternativa mais embaixo
    expect(renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { e: [0.02, 0, 0.5] } }))).toContain('left:0;top:0;width:2%;height:50%');
    expect(renderToStaticMarkup(createElement(ImgPrint, { src: 'a.webp', alt: 'q', np: { pw: 0.02, ph: 0.04 }, lupa: true }))).toContain('clip-path:inset(0 0 4% 0)');
  });
});

describe('"Ver em texto" embaixo do print (varredura de 22/12/2026)', () => {
  it('sem o número da questão, sem a quebra de linha do PDF e sem a marca d’água', () => {
    const t = 'QUESTÃO 165 \nPara melhorar o fluxo de ônibus em uma avenida que \ntem dois semáforos, a prefeitura redu-\nzirá o tempo.\n(A) \n1,35. \n(B) \n3,00.\nENEM2024ENEM2024ENEM2024ENEM2024';
    expect(textoDoPrint(t, { numero: 165, materia: 'mat' })).toBe('Para melhorar o fluxo de ônibus em uma avenida que tem dois semáforos, a prefeitura reduzirá o tempo.\n(A) 1,35.\n(B) 3,00.');
    expect(textoDoPrint('12. O texto fala de um norte-\namericano que chamava-\nse João, na Argenti-\nna.', { numero: 12, materia: 'his' })).toBe('O texto fala de um norte-\namericano que chamava-\nse João, na Argentina.');
    expect(textoDoPrint('12. O texto', { numero: 12, comNumero: true })).toBe('12. O texto');
    expect(textoDoPrint('1.000 pessoas foram ouvidas', { numero: 1 })).toBe('1.000 pessoas foram ouvidas');
  });
  it('verso de poema continua em linhas', () => {
    const p = 'Cai a cinta a Vênus bela,\nsem cautela recostada;\ne turbada entre os pesares';
    expect(textoDoPrint(p, { numero: 3, materia: 'por' })).toBe(p);
  });
  it('texto que perdeu fração ou símbolo não é oferecido', () => {
    expect(textoIncompleto('a probabilidade de que ele escreva com a mão esquerda é\n. O número de alunos', 'mat')).toBe(true);
    expect(textoIncompleto('obtendo 15\n60\n. A partir daí', 'mat')).toBe(true);
    expect(textoIncompleto('o valor de \uf061 é', 'fis')).toBe(true);
    expect(textoIncompleto('A massa de 1010 moléculas de água, a 1,79 × 10–24 g cada', 'mat')).toBe(true);
    expect(textoIncompleto('uma área de 20 m2', 'fis')).toBe(true);
    expect(textoIncompleto('uma área de 20 km2', 'geo')).toBe(false);
    expect(textoIncompleto('Leia o texto.\n(A) um\n(B) dois', 'mat')).toBe(false);
  });
});
