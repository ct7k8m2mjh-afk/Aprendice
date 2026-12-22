import { texto, ret, fracao, caminho } from './ferramentas.mjs';
export const desc = 'Três das dez ordens possíveis de 3 acertos e 2 erros em 5 questões. Cada acerto vale um quinto e cada erro, quatro quintos. O produto é igual em todas as ordens.';
export const alturas = [360, 300, 240];
export const desenho = (H) => {
  const w = 74, g = 14, x0 = 110, h = 40, X = (i) => x0 + i * (w + g), ord = [[1, 1, 1, 0, 0], [1, 0, 1, 1, 0], [0, 1, 0, 1, 1]], passo = H >= 300 ? 60 : 48;
  const cer = (x, y) => `<path d="M${x - 10} ${y}l7 8l13 -16" style="fill:none;stroke:var(--folha);stroke-width:4;stroke-linecap:round;stroke-linejoin:round"/>`, err = (x, y) => `<path d="M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16" style="fill:none;stroke:var(--folha);stroke-width:4;stroke-linecap:round"/>`;
  const lin = (o, y) => o.map((v, i) => ret(X(i), y, w, h, v ? 'f-b1' : 'f-b2', 8) + (v ? cer : err)(X(i) + w / 2, y + h / 2)).join('');
  const y1 = 6 + 2 * passo + h, yf = (y1 + H - 52) / 2 - 2;
  return ord.map((o, j) => texto(X(0) - 20, 6 + j * passo + 27, (j + 1) + '.ª', { c: 'l', a: 'end', solto: true }) + lin(o, 6 + j * passo)).join('')
    + texto(X(4) + w + 16, 6 + 2 * passo + 27, '…', { c: 'm', a: 'start', solto: true })
    + (H >= 300 ? ret(150, yf - 18, 46, 36, 'f-b1', 8) + cer(173, yf) + texto(208, yf + 7, 'vale', { a: 'start', solto: true }) + fracao(264, yf, 1, 5) + ret(364, yf - 18, 46, 36, 'f-b2', 8) + err(387, yf) + texto(422, yf + 7, 'vale', { a: 'start', solto: true }) + fracao(478, yf, 4, 5) : '')
    + texto(320, H - 37, '10 ordens, todas com a mesma chance:', { c: 'm' })
    + `<text class="f-t t-m" x="320" y="${H - 7}" text-anchor="middle"><tspan style="fill:var(--lv-p)">3 acertos</tspan> e <tspan style="fill:var(--lv-cos)">2 erros</tspan></text>`;
};
