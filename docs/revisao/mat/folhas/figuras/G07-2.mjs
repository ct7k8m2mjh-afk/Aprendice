import { quadro } from './M04.4-3.mjs';
export const desc = 'Quadro de sinais com as linhas x − 1, x − 3 e x + 2 e as raízes −2, 1 e 3. O resultado é −, +, −, +. Na reta, bolinha aberta em −2 e fechada em 1 e em 3.';
export const alturas = [390, 360, 330, 210];
export const desenho = (H) => quadro({ H, linhas: [['x − 1', 1], ['x − 3', 2], ['x + 2', 0]], raizes: [[-2, 'aberta'], [1, 'fechada'], [3, 'fechada']], total: ['resultado', ['−', '+', '−', '+']] });
