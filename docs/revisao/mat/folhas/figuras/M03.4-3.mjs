import { texto, seg, seta, ponto } from './ferramentas.mjs';
export const desc = 'Linha do tempo: a parcela de 605 em 1 mês vale 550 hoje, e a de 2 meses vale 500 hoje. Juntas, valem 1 050 hoje.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const y = H >= 330 ? 85 : 55, X = [110, 330, 550], d = H >= 270 ? 60 : 45, a = y + 45 + (H >= 300 ? 40 : 30), b = a + d, s = b + (H >= 300 ? 60 : 48);
  const volta = (x, yy, c, v) => seg(x, y + 36, x, yy - 5, 'f-pj') + seta(x, yy, X[0] + 48, yy, 'f-arco') + texto((x + X[0] + 48) / 2, yy - 9, c, { solto: true }) + texto(X[0], yy + 7, v, { c: 'm p', solto: true });
  return seg(X[0] - 20, y, X[2] + 30, y, 'f-ax') + X.map((x) => ponto(x, y, 'f-A', 6)).join('')
    + texto(X[0], y + 28, 'hoje', { c: 'm' }) + texto(X[1], y + 28, '1 mês') + texto(X[2], y + 28, '2 meses') + texto(X[1], y - 14, '605', { c: 'm cos', solto: true }) + texto(X[2], y - 14, '605', { c: 'm cos', solto: true })
    + volta(X[1], a, 'dividir por 1,10', '550') + volta(X[2], b, 'dividir por 1,21, que é 1,10 · 1,10', '500')
    + seg(X[0] - 40, b + 20, X[0] + 40, b + 20, 'f-r') + texto(X[0], s, '1 050', { c: 'm p', solto: true }) + texto(X[0] + 48, s, 'reais é o preço a prazo, em dinheiro de hoje', { a: 'start', solto: true });
};
