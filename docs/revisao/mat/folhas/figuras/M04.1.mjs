import { texto, seg, area, seta, caminho } from './ferramentas.mjs';
export const desc = 'Uma balança em equilíbrio com dois x e um peso 3 de um lado e pesos 3 e 8 do outro. Tirando 3 de cada lado, ela continua em equilíbrio: 2x é igual a 8.';
export const alturas = [360, 330, 300, 270];
const cx = (x, y, w, t, c, tom, cor, tr) => `<rect class="${tom}" style="stroke:var(${cor});stroke-width:1.8${tr ? ';stroke-dasharray:4 4' : ''}" x="${x}" y="${y}" width="${w}" height="34" rx="4"/>` + texto(x + w / 2, y + 24, t, { c: 'm semh' + c, solto: true });
const balanca = (m, y, esq, dir) => {
  const br = 70, p = 52; let o = '';
  const prato = (c, itens) => { const w = itens.reduce((a, i) => a + i.w + 3, -3); let x = c - w / 2; o += itens.map((i) => { const s = i.x ? cx(x, y - 36, i.w, 'x', ' p', 'f-tri', '--lv-p') : cx(x, y - 36, i.w, i.n, i.sai ? ' cos' : '', 'f-b0', i.sai ? '--lv-cos' : '--tinta', i.sai); x += i.w + 3; return s; }).join(''); o += caminho(`M${c - p - 6} ${y}H${c + p + 6}L${c + p - 14} ${y + 12}H${c - p + 14}Z`, 'f-c') + seg(c, y + 12, c, y + 34, 'f-r'); };
  prato(m - br, esq); prato(m + br, dir);
  return o + seg(m - br, y + 34, m + br, y + 34, 'f-r') + area([[m, y + 34], [m - 20, y + 74], [m + 20, y + 74]], 'f-b0') + seg(m - 44, y + 74, m + 44, y + 74, 'f-r');
};
export const desenho = (H) => {
  const y = H >= 330 ? 110 : 80, a = y + 121, X = { x: 1, w: 32 }, m1 = 172, m2 = 468;
  return texto(m1, H >= 330 ? 53 : 23, '2x + 3 = 11', { c: 'm' }) + texto(m2, H >= 330 ? 53 : 23, '2x = 8', { c: 'm' })
    + balanca(m1, y, [X, X, { n: 3, w: 32, sai: 1 }], [{ n: 3, w: 32, sai: 1 }, { n: 8, w: 56 }]) + balanca(m2, y, [X, X], [{ n: 8, w: 56 }])
    + seta(302, y + 54, 340, y + 54) + texto(m1, a, 'tire 3 dos dois lados', { c: 'cos' }) + texto(m2, a, 'continua em equilíbrio')
    + texto(320, a + (H >= 300 ? 60 : 30), 'metade de 8 para cada x: x = 4', { c: 'm p' });
};
