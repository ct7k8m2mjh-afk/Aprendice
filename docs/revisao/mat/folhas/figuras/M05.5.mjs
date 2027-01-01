import { texto, ponto, elipse, caminho, ponta, seta } from './ferramentas.mjs';
export const desc = 'Três conjuntos em fila. A f, que soma 3, leva 2 para 5. A g, que eleva ao quadrado, leva 5 para 25. A composta vai direto de 2 para 25.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const y1 = 85, y2 = H - 65, cy = (y1 + y2) / 2, ry = (y2 - y1) / 2, xs = [100, 320, 540], v = [['1', '2'], ['4', '5'], ['16', '25']];
  const y = (i) => cy + (i ? 1 : -1) * ry * 0.4, tx = (n) => 11 * n.length / 2 + 14;
  let o = xs.map((x, k) => elipse(x, cy, 47, ry, k === 1 ? 'f-tc' : 'f-tri') + elipse(x, cy, 47, ry)).join('');
  [0, 1].forEach((i) => { [0, 1].forEach((k) => { o += seta(xs[k] + tx(v[k][i]) + 4, y(i), xs[k + 1] - tx(v[k + 1][i]) - 4, y(i), 'f-arco'); }); v.forEach((n, k) => { o += texto(xs[k], y(i) + 8, n[i], { c: 'm semh' + (i ? (k === 1 ? ' cos' : ' p') : ''), solto: true }); }); });
  o += caminho(`M${xs[0]} ${y1 - 12}C${xs[0] + 40} 14 ${xs[2] - 40} 14 ${xs[2] - 3} ${y1 - 18}`, 'f-r') + ponta(xs[2] - 2, y1 - 15, -72, 'f-A') + '<rect x="246" y="20" width="148" height="24" style="fill:var(--folha)"/>' + texto(320, 38, 'g(f(x)): direto', { c: 'm', solto: true });
  o += texto(210, cy - 6, 'f', { c: 'm p', solto: true }) + texto(210, cy + 18, 'soma 3', { c: 'p', solto: true }) + texto(430, cy - 6, 'g', { c: 'm p', solto: true }) + texto(430, cy + 18, 'ao quadrado', { c: 'p', solto: true });
  return o + texto(xs[0], H - 40, 'x', { c: 'm' }) + texto(xs[1], H - 40, 'f(x)', { c: 'm cos' }) + texto(xs[2], H - 40, 'g(f(x))', { c: 'm p' });
};
