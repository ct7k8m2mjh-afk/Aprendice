// Em janela baixa (notebook com o navegador aberto, 1366×657) o cartão usa a medida de 1280×720 (--fk 1,06): a 1,2, "Enviar
// resposta", "Pedir pista" e "Ver gabarito" ficavam 44 px abaixo da janela em todos os cartões (correção de erro, 01/01/2027).
// A conta na tela de verdade é a de ferramentas/visual/uso-flashcards.cjs, que falha se um botão sair da janela.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ler = (f: string) => readFileSync(`src/estilo/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const FLASH = ler('flashcard.css'), BARALHO = ler('baralho.css');

/** O valor que uma janela recebe: a última regra que vale para ela (só as que têm o seletor e a propriedade pedidos). */
function vale(css: string, seletor: string, prop: string, w: number, h: number): string | undefined {
  const cabe = (media: string) => media.split(',').some((parte) => [...parte.matchAll(/\((min|max)-(width|height):\s*([\d.]+)px\)/g)]
    .every(([, lim, eixo, n]) => (lim === 'max' ? (eixo === 'width' ? w : h) <= +n : (eixo === 'width' ? w : h) >= +n)));
  let achou: string | undefined;
  for (const [, media, sel, corpo] of css.matchAll(/(?:@media ([^{]+)\{\s*)?([^{}@]+)\{([^{}]*)\}/g)) {
    if (!sel.split(',').some((s) => s.trim() === seletor) || (media && !cabe(media))) continue;
    const v = corpo.match(new RegExp(`(?:^|;)\\s*${prop}:\\s*([^;]+)`));
    if (v) achou = v[1].trim();
  }
  return achou;
}

describe('flashcard em janela baixa', () => {
  it.each(['.fcard-area', '.fcard-tela'])('%s: 1,06 em 1366×657 e em 1280×720; 1,2 em 1440×900', (s) => {
    expect(vale(FLASH, s, '--fk', 1366, 657)).toBe('1.06');
    expect(vale(FLASH, s, '--fk', 1280, 720)).toBe('1.06');
    expect(vale(FLASH, s, '--fk', 1440, 900)).toBe('1.2');
    expect(vale(FLASH, s, '--fk', 1366, 768)).toBe('1.2');
  });

  it('o cartão encolhido dos botões da matéria e do Início não muda com a altura da janela', () => {
    const s = '.fv-cena.fcard-area';
    for (const h of [657, 900]) { expect(vale(FLASH, s, '--fk', 1366, h)).toBe('1.2'); expect(vale(FLASH, s, 'width', 1366, h)).toBe('1132px'); }
    expect(vale(FLASH, s, '--fk', 1280, 720)).toBeUndefined(); // fica com o 1,06 da largura, com a cena de 972
    expect(vale(FLASH, s, 'width', 1280, 720)).toBe('972px');
  });

  it('a capa do baralho começa onde o cartão começa, em toda janela', () => {
    const alto = (w: number, h: number) => {
      const p = vale(BARALHO, '.bar', 'padding-top', w, h) || vale(BARALHO, '.bar', 'padding', w, h)!;
      return p.startsWith('calc(34px') ? 34 * +vale(BARALHO, '.bar', '--fk', w, h)! : parseFloat(p);
    };
    for (const [w, h] of [[1440, 900], [1440, 800], [1366, 768], [1366, 657], [1280, 720], [1280, 900]]) expect(alto(w, h)).toBeCloseTo(34 * +vale(FLASH, '.fcard-area', '--fk', w, h)!, 2);
  });
});
