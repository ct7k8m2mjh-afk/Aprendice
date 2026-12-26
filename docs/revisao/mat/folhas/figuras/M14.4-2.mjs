import { texto, seg } from './ferramentas.mjs';
export const desc = 'Roleta dividida em metade que paga 0, 30% que paga 10 e 20% que paga 20. Ao lado, cada valor vezes a chance dele: 0, 3 e 4. A soma é 7.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const r = Math.min(132, H / 2 - 18), cx = 50 + r, cy = H / 2, P = (g, k = 1) => [cx + k * r * Math.sin(g * Math.PI / 180), cy - k * r * Math.cos(g * Math.PI / 180)], f = (p) => p.map((v) => v.toFixed(1)).join(' ');
  const s = (a, z, c) => `<path class="${c}" style="stroke:var(--folha);stroke-width:3" d="M${cx} ${cy}L${f(P(a))}A${r} ${r} 0 0 1 ${f(P(z))}Z"/>`;
  const t = (g, a, b, cor) => { const [x, y] = P(g, .58); return `<text class="f-t t-m t-semh" style="font-size:25px;fill:var(${cor})" x="${x.toFixed(1)}" y="${(y + 2).toFixed(1)}" text-anchor="middle">${a}</text><text class="f-t t-semh" style="fill:var(${cor})" x="${x.toFixed(1)}" y="${(y + 24).toFixed(1)}" text-anchor="middle">${b}</text>`; };
  const y1 = 25 + 30 * Math.round((cy - 60 - 25) / 30) - 2, x = 370, lin = (i, c, a, v) => texto(x, y1 + 40 * i, a, { c: 'm ' + c, a: 'start', solto: true }) + texto(590, y1 + 40 * i, '= ' + v, { c: 'm ' + c, a: 'end', solto: true });
  return s(0, 180, 'f-tri') + s(180, 288, 'f-b1') + s(288, 360, 'f-b2') + t(90, '0', '50%', '--tinta') + t(234, '10', '30%', '--folha') + t(324, '20', '20%', '--folha')
    + lin(0, '', '0 · 0,5', 0) + lin(1, 'p', '10 · 0,3', 3) + lin(2, 'cos', '20 · 0,2', 4) + seg(x, y1 + 94, 590, y1 + 94) + texto(x, y1 + 124, 'em média', { a: 'start', solto: true }) + texto(590, y1 + 124, '7 reais', { c: 'm', a: 'end', solto: true });
};
