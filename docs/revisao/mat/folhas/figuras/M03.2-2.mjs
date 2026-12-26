import { texto, seg, ret, seta } from './ferramentas.mjs';
export const desc = 'Dois aumentos de 10 por cento levam 100 a 110 e depois a 121. Um aumento e um desconto de 10 por cento levam 100 a 110 e depois a 99.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const y0 = H >= 360 ? 295 : H - 65 + ((25 - (H - 65)) % 30 + 30) % 30, base = 25 + 30 * Math.round((y0 - 25) / 30), u = (base - 62) / 121, lw = 62, g = 24;
  const grupo = (x, tit, vs, cs, fs) => {
    let o = seg(x - 8, base, x + 3 * lw + 2 * g + 8, base, 'f-ax') + seg(x - 8, base - 100 * u, x + 3 * lw + 2 * g + 8, base - 100 * u, 'f-pj');
    vs.forEach((v, i) => { const xx = x + i * (lw + g); o += ret(xx, base - v * u, lw, v * u, cs[i]) + texto(xx + lw / 2, base - v * u - 9, v, { c: 'm' + (cs[i] === 'f-b1' ? ' p' : cs[i] === 'f-b2' ? ' cos' : ''), solto: true }); if (i) o += texto(xx - g / 2, base + 28, fs[i - 1], {}); });
    return o + texto(x + (3 * lw + 2 * g) / 2, base + 58, tit, { c: 'm' });
  };
  return grupo(54, 'sobe 21% no total', [100, 110, 121], ['f-b0', 'f-tri', 'f-b1'], ['· 1,10', '· 1,10']) + grupo(352, 'cai 1% no total', [100, 110, 99], ['f-b0', 'f-tri', 'f-b2'], ['· 1,10', '· 0,90']);
};
