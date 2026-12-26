import { texto, ret, seg, ponto, area } from './ferramentas.mjs';
export const desc = 'Histograma da espera: 5 pessoas de 0 a 10 minutos, 3 de 10 a 20 e 2 de 20 a 30. Os pontos médios 5, 15 e 25 representam as classes. A média, 12, fica marcada no eixo.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const X = (m) => 86 + m * 15.6, w = 156, y0 = 25 + 30 * Math.round((H - 105 - 25) / 30), u = (y0 - 34) / 5, f = [5, 3, 2], pm = [5, 15, 25];
  return f.map((v, i) => ret(X(i * 10), y0 - v * u, w, v * u, 'f-tri', 0).replace('<rect ', '<rect style="stroke:var(--lv-p);stroke-width:2" ') + texto(X(pm[i]), y0 - v * u - 9, v + ' pessoas', { c: 'm', solto: true }) + seg(X(pm[i]), y0 - v * u + 4, X(pm[i]), y0, 'f-pj')).join('')
    + seg(X(0) - 22, y0, X(30) + 22, y0, 'f-ax') + pm.map((m) => ponto(X(m), y0, 'f-P', 7)).join('')
    + [0, 10, 20, 30].map((m) => texto(X(m), y0 + 28, m, { c: 'l' })).join('') + pm.map((m) => texto(X(m), y0 + 28, m, { c: 'm p' })).join('') + texto(X(30) + 16, y0 + 28, 'min', { c: 'l', a: 'start' })
    + area([[X(12), y0 + 5], [X(12) - 11, y0 + 24], [X(12) + 11, y0 + 24]], 'f-b2') + texto(X(12), y0 + 58, 'média 12', { c: 'm cos' }) + texto(320, y0 + 88, 'em azul, o ponto médio de cada classe', { c: 'p' });
};
