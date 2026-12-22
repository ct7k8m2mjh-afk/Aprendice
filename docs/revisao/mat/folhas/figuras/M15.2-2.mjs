import { sarrus } from './M15.1.mjs';
export const desc = 'Matriz 3 por 3 com as duas primeiras colunas repetidas à direita. As diagonais que descem dão 2, 2 e 18. As que sobem dão 3, 3 e 8.';
export const alturas = [390, 360, 330, 300, 270];
export const desenho = (H) => {
  const ch = Math.min(88, (H - 130) / 2), cw = 86, y = (H - 2 * ch) / 2 - 6;
  return sarrus({ x: 116, y, cw, ch, M: [[1, 2, 3], [2, 1, 1], [1, 3, 2]], sobe: [3, 3, 8], desce: [2, 2, 18], fs: 30 });
};
