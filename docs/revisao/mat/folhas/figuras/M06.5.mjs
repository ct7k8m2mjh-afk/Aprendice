import { texto, seg, ret, ponto, caminho, ponta, PA } from './ferramentas.mjs';
export const desc = 'Colunas de 80, 40, 20 e 10 mg nos tempos 0, 6, 12 e 18 horas. A cada 6 horas, a altura cai à metade.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = 25 + PA * Math.floor((H - 85) / PA), u = (y0 - 45) / 80, lw = 60, X = (h) => 84 + h * 24.5;
  let o = '', d = '';
  [80, 40, 20, 10].forEach((n, i) => { const x = X(6 * i), y = y0 - n * u; o += ret(x - lw / 2, y, lw, n * u, 'f-tri', 4) + texto(x + 9, y - 12, n + ' mg', { c: 'm', a: 'start', solto: true }) + texto(x, y0 + 28, i ? 6 * i + ' h' : 'início'); });
  for (let i = 0; i <= 120; i++) { const t = i / 120 * 20.6; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + (y0 - 80 * 0.5 ** (t / 6) * u).toFixed(1); }
  o += seg(X(0) - 40, y0, X(20.8), y0, 'f-ax') + caminho(d, 'f-arco');
  [80, 40, 20, 10].forEach((n, i) => { o += ponto(X(6 * i), y0 - n * u, 'f-P', 6); });
  for (const i of [0, 1, 2]) { const a = X(6 * i) + 10, b = X(6 * i + 6) - 10; o += caminho(`M${a} ${y0 + 44}V${y0 + 50}H${b}V${y0 + 44}`, 'f-cos').replace('fill:none', 'fill:none;stroke-width:2') + texto((a + b) / 2, y0 + 58, 'metade', { c: 'cos' }); }
  return o;
};
