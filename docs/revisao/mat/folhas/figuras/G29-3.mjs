import { texto, seg, ret, circulo, caminho, ponta, PA } from './ferramentas.mjs';
export const desc = 'O 3 e o 8 em duas caixas. O antilogaritmo leva do 3 ao 8, porque 2 ao cubo é 8. O logaritmo de base 2 traz do 8 de volta ao 3. Na reta, o cologaritmo é o −3, espelho do 3.';
export const alturas = [330, 300, 270];
const sub = (x, y, a, b, c, cl = '', an = 'middle') => `<text class="f-t t-m${cl}" x="${x}" y="${y}" text-anchor="${an}">${a}<tspan dy="6" style="font-size:14px">${b}</tspan><tspan dy="-6">${c}</tspan></text>`;
const sup = (x, y, a, b, c, cl = '', an = 'middle') => `<text class="f-t t-m${cl}" x="${x}" y="${y}" text-anchor="${an}">${a}<tspan dy="-9" style="font-size:14px">${b}</tspan><tspan dy="9">${c}</tspan></text>`;
export const desenho = (H) => {
  const g = H - 270, yc = 85 + g / 2, w = 92, h = 60;
  const cx = (x, n, nome) => ret(x - w / 2, yc - h / 2, w, h, 'f-b0', 10) + `<text class="f-t t-m" style="font-size:30px" x="${x}" y="${yc + 11}" text-anchor="middle">${n}</text>` + texto(x, yc + h / 2 + 24, nome, { c: 'l', solto: true });
  const alt = 36 + g * .4;
  let o = cx(120, '3', 'expoente') + cx(520, '8', 'número');
  o += caminho(`M174 ${yc - 14}Q320 ${yc - 52} 458 ${yc - 17}`, 'f-arco') + ponta(456, yc - 17.5, -17) + sup(320, yc - 45, 'antilog: 2', '3', ' = 8', ' t-p');
  o += caminho(`M466 ${yc + 14}Q320 ${yc + 52} 182 ${yc + 17}`, 'f-cos').replace('style="fill:none"', 'style="fill:none;stroke-width:3"') + ponta(184, yc + 17.5, 163, 'f-b2') + sub(320, yc + 62, 'log', '2', ' 8 = 3', ' t-cos');
  const y = H - 55, X = (v) => 320 + v * 72;
  o += seg(X(-3.7), y, X(3.7), y, 'f-ax');
  for (let v = -3; v <= 3; v++) o += seg(X(v), y - 4, X(v), y + 4, 'f-ax');
  o += circulo(X(3), y, 7, 'f-b2') + circulo(X(-3), y, 7, 'f-b2') + texto(X(0), y + 28, '0') + sub(X(3), y + 28, 'log', '2', ' 8 = 3') + sub(X(-3) + 14, y + 28, 'colog', '2', ' 8 = −3');
  return o + caminho(`M${X(3) - 5} ${y - 12}Q320 ${y - 12 - 2 * alt} ${X(-3) + 9} ${y - 16}`, 'f-pj') + ponta(X(-3) + 8, y - 15, 212, 'f-setax') + texto(320, y - alt - 6, 'troca o sinal', { c: 'l', solto: true });
};
