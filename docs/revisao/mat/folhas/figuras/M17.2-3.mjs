import { texto, ret, area, seta, seg, ponta, caminho } from './ferramentas.mjs';
export const desc = 'Esquema: comece com um N maior que 1. N é par? Se sim, troque N pela metade; se não, troque N por N mais 1. N é igual a 1? Se não, volte para a pergunta; se sim, pare.';
export const alturas = [420, 390, 360, 330];
export const desenho = (H) => {
  const k = (H - 12) / 378, Y = (v) => 6 + v * k, m = 320, t = (x, y, s, o = {}) => texto(x, y, s, { solto: true, ...o });
  const caixa = (x, y, w, s, c = 'f-tri') => ret(x - w / 2, Y(y) - 19, w, 38, c, 10) + t(x, Y(y) + 6, s, { c: 'semh' });
  const losango = (x, y, w, h, s) => area([[x - w / 2, Y(y)], [x, Y(y) - h / 2], [x + w / 2, Y(y)], [x, Y(y) + h / 2]], 'f-tc') + t(x, Y(y) + 6, s, { c: 'm semh' });
  const h = 62 * Math.min(1, k + .05);
  let s = caixa(m, 20, 272, 'comece com um N maior que 1');
  s += seta(m, Y(20) + 19, m, Y(100) - h / 2 - 1) + losango(m, 100, 210, h, 'N é par?');
  s += seg(m - 105, Y(100), 144, Y(100), 'f-arco') + seta(144, Y(100), 144, Y(182) - 20) + t(180, Y(100) - 9, 'sim', { c: 'm p' }) + caixa(144, 182, 190, 'divida N por 2', 'f-tri');
  s += seg(m + 105, Y(100), 496, Y(100), 'f-arco') + seta(496, Y(100), 496, Y(182) - 20) + t(460, Y(100) - 9, 'não', { c: 'm p' }) + caixa(496, 182, 190, 'some 1 a N', 'f-tri');
  s += seg(144, Y(182) + 19, 144, Y(270), 'f-arco') + seta(144, Y(270), m - 106, Y(270)) + seg(496, Y(182) + 19, 496, Y(270), 'f-arco') + seta(496, Y(270), m + 106, Y(270));
  s += losango(m, 270, 210, h, 'N = 1?');
  s += seta(m, Y(270) - h / 2, m, Y(100) + h / 2 + 1) + t(m + 12, Y(186) + 5, 'não', { c: 'm p', a: 'start' });
  s += seta(m, Y(270) + h / 2, m, Y(352) - 20) + t(m + 14, Y(316) + 7, 'sim', { c: 'm p', a: 'start' }) + caixa(m, 352, 150, 'pare', 'f-tri');
  return s;
};
