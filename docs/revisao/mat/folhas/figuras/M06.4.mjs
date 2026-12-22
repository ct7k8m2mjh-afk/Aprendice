import { texto, seg, circulo, seta } from './ferramentas.mjs';
export const desc = 'Reta numerada com a parte x > 2 pintada. O candidato 4 cai na parte pintada e serve: log de 4 mais log de 2, na base 2, dá 3. O candidato −2 cai fora dela e é descartado: o log de −2 não existe.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const y = H - 98, u = 52, X = (v) => 258 + u * v, yt = 23, ym = (yt + y) / 2 + 10;
  /** texto com o índice 2 no lugar de _ */
  const t2 = (x, s, c) => { const [ini, ...resto] = s.split('_'); return `<text class="f-t${c}" x="${x}" y="${y + 86}" text-anchor="middle">${ini}${resto.map((r) => `<tspan dy="5" style="font-size:12px">2</tspan><tspan dy="-5">${r}</tspan>`).join('')}</text>`; };
  let o = seg(X(-4), y, X(5.8), y, 'f-ax');
  for (let v = -3; v <= 5; v++) o += seg(X(v), y - 5, X(v), y + 5, 'f-ax') + (v === -2 || v === 4 || v === 2 ? '' : texto(X(v), y + 28, String(v).replace('-', '−'), { c: 'l', solto: true }));
  o += seg(X(2), y, X(5.8) - 12, y, 'f-sen') + `<polygon class="f-b1" points="${X(5.8) + 2},${y} ${X(5.8) - 16},${y - 9} ${X(5.8) - 16},${y + 9}"/>` + circulo(X(2), y, 7, 'f-esp') + texto(X(2), y + 28, '2', { c: 'm', solto: true });
  o += texto(X(-2), yt, 'x = −2', { c: 'm cos' }) + seta(X(-2), yt + 12, X(-2), y - 12, 'f-cos').replace('class="f-cos"', 'class="f-cos" style="stroke-width:3"').replace('f-seta', 'f-b2') + texto(X(-2), y + 28, '−2', { c: 'm cos', solto: true });
  o += seg(X(-2) - 9, y - 9, X(-2) + 9, y + 9, 'f-cos') + seg(X(-2) - 9, y + 9, X(-2) + 9, y - 9, 'f-cos');
  o += texto(X(4), yt, 'x = 4', { c: 'm p' }) + seta(X(4), yt + 12, X(4), y - 12, 'f-arco') + circulo(X(4), y, 8, 'f-P') + texto(X(4), y + 28, '4', { c: 'm p', solto: true });
  o += texto(X(-2) + 14, ym, 'fora: descarte', { c: 'cos', a: 'start', solto: true }) + texto(X(4) + 14, ym, 'dentro: serve', { c: 'p', a: 'start', solto: true }) + texto(X(3), y - 16, 'x > 2', { c: 'm p', solto: true });
  return o + t2(X(-2), 'log_ (−2) não existe', ' t-cos') + t2(X(4) - 6, 'log_ 4 + log_ 2 = 2 + 1 = 3', ' t-p');
};
