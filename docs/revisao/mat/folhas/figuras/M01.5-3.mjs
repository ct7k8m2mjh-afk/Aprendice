import { texto, areaLivre, circulo, ret, pauta } from './ferramentas.mjs';
export const desc = 'Dois círculos dentro da turma de 40: 15 só no futebol, 10 nos dois, 8 só no vôlei e 7 fora dos círculos.';
export const alturas = [390, 360, 330, 300, 270, 240, 210];
export const desenho = (H) => {
  const t = 8, b = H - 14, r = Math.min(128, (b - t - 62) / 2), cy = b - 22 - r, d = r * .56, a = 306 - d, c = 306 + d, m = Math.sqrt(r * r - d * d), n = (x) => x.toFixed(1);
  let s = ret(60, t, 520, b - t, 'f-b0', 14) + areaLivre(`M306 ${n(cy - m)}A${n(r)} ${n(r)} 0 0 1 306 ${n(cy + m)}A${n(r)} ${n(r)} 0 0 1 306 ${n(cy - m)}Z`, 'f-tc') + circulo(a, cy, r) + circulo(c, cy, r);
  const gr = (x, y, v, cor) => texto(x, y, v, { c: 'm semh ' + cor, solto: true }).replace('<text ', '<text style="font-size:28px" ');
  s += gr(a - r * .5, cy + 10, '15', 'sen') + gr(306, cy + 10, '10', 'cos') + gr(c + r * .5, cy + 10, '8', 'sen') + texto(566, cy + r + 4, 'nenhum: 7', { c: 'm semh', a: 'end', solto: true });
  s += texto(78, t + 29, 'turma: 40', { a: 'start', c: 'm semh', solto: true }) + texto(a - r * .35, cy - r - 11, 'futebol: 25', { c: 'm sen', solto: true, a: 'middle' }) + texto(c + r * .35, cy - r - 11, 'vôlei: 18', { c: 'm sen', solto: true });
  return s;
};
