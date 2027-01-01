import { texto, circulo, ponto, arco, ponta } from './ferramentas.mjs';
export const desc = 'Os sete dias da semana em círculo. Partindo da terça, 14 voltas inteiras voltam à terça, e o resto 2 anda até a quinta.';
export const alturas = [330, 300, 270, 240, 210];
export const desenho = (H) => {
  const cy = H / 2 + 4, r = Math.min(126, H / 2 - 38), cx = 320, dias = ['terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo', 'segunda'], ang = (i) => 90 - i * 360 / 7, rad = Math.PI / 180;
  let s = circulo(cx, cy, r, 'f-c').replace('<circle ', '<circle style="stroke:var(--campo-borda)" ');
  s += arco(cx, cy, r, ang(0), ang(2) + 6, 'f-arco').replace('fill:none', 'fill:none;stroke:var(--lv-cos);stroke-width:6');
  const fim = ang(2) + 7; s += ponta(cx + (r) * Math.cos(fim * rad), cy - (r) * Math.sin(fim * rad), fim - 90).replace('<polygon ', '<polygon style="fill:var(--lv-cos)" ');
  dias.forEach((d, i) => {
    const g = ang(i), x = cx + r * Math.cos(g * rad), y = cy - r * Math.sin(g * rad), co = Math.cos(g * rad), c = i === 0 ? 'm p' : i === 2 ? 'm cos' : '';
    s += ponto(x, y, i === 0 ? 'f-P' : 'f-esp', i === 0 || i === 2 ? 9 : 7).replace('<circle ', i === 2 ? '<circle style="fill:var(--lv-cos);stroke:none" ' : '<circle ');
    s += texto(x + co * 18, y - Math.sin(g * rad) * 18 + (i === 0 ? 0 : 7), d, { c, a: Math.abs(co) < .2 ? 'middle' : co > 0 ? 'start' : 'end', solto: true });
  });
  return s + texto(cx, cy - 4, '14 voltas inteiras', { c: 'p' , solto: true }) + texto(cx, cy + 26, 'e resto 2', { c: 'cos', solto: true });
};
