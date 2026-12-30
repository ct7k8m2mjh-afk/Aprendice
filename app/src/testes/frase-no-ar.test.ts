/** A frase ao lado do que muda no cubo (M11.1 p. 2), no cone (M11.3 p. 2) e no gráfico (M05.2 p. 1), em todas as folhas de verdade; e a tabela de larguras da letra à mão. */
import { describe, expect, it } from 'vitest';
import LETRAS from './letras-figura.json';
import { frase, type CenaComFrase, type Estado } from './fraseCena';
// @ts-expect-error cena em .mjs
import * as cubo from '../ui/revisao-livro/folha/vivas/M11.1-2.mjs';
// @ts-expect-error cena em .mjs
import * as cone from '../ui/revisao-livro/folha/vivas/M11.3-2.mjs';
// @ts-expect-error cena em .mjs
import * as grafico from '../ui/revisao-livro/folha/vivas/M05.2.mjs';
// @ts-expect-error motor em .mjs
import * as tempoMjs from '../ui/revisao-livro/folha/vivas/tempo.mjs';
// @ts-expect-error motor em .mjs
import { largura } from '../ui/revisao-livro/folha/vivas/nota.mjs';

const est = (C: CenaComFrase) => (t: number) => (tempoMjs as { estado: (L: unknown, t: number) => Estado }).estado(C.linha, t);
/** [altura, escala, largura a mais] em 1440x900, 1280x800, 1440x789, 1366x768, 1280x720, 1366x657 e 1920x945 */
const FOLHAS: [string, CenaComFrase, number[][]][] = [
  ['cubo', cubo, [[360, 1.007, 0], [360, 0.888, 0], [390, 0.874, 101], [390, 0.847, 82], [390, 0.785, 87], [300, 0.776, 151], [360, 1.101, 151]]],
  ['cone', cone, [[360, 1.007, 0], [360, 0.888, 0], [360, 0.874, 101], [360, 0.847, 82], [360, 0.785, 87], [270, 0.776, 151], [330, 1.101, 151]]],
  ['gráfico', grafico, [[360, 1.007, 0], [360, 0.888, 0], [360, 0.874, 101], [360, 0.847, 82], [360, 0.785, 87], [300, 0.776, 151], [360, 1.101, 151]]],
];
describe.each(FOLHAS)('a frase do %s', (_, C, telas) => {
  it.each(telas)('altura %i, escala %f, mais %i px: é grande e não encosta em nada', (...tela) => { expect(frase(C, est(C), tela, () => [])).toEqual([]); }, 30000);
});
it('a largura de cada letra à mão é a medida no navegador', () => { for (const [c, m] of Object.entries((LETRAS as unknown as { cf: Record<string, number[]> }).cf)) expect(largura(c, 1000), c).toBeCloseTo(m[0] * 1000, 0); });
