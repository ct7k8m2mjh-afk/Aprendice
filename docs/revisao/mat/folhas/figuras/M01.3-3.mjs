import { texto, seg, seta, area, caminho, ponta, pauta } from './ferramentas.mjs';
export const desc = 'Escada de sete degraus que desce do quilômetro ao milímetro: km, hm, dam, m, dm, cm e mm. Cada degrau vale 10 vezes o de baixo. De km a m são três degraus, vezes 1 000; de m a cm são dois, vezes 100; de cm a mm é um, vezes 10. Assim, 3 km são 3 000 m, ou 300 000 cm.';
export const alturas = [360, 330, 300];
export const desenho = (H) => {
  const U = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'], F = [0, 3, 5, 6], x0 = 44, w = 78, chao = pauta(H - 100), d = Math.min(30, (chao - 85) / 6), t = (i) => chao - 26 - d * (6 - i), cx = (i) => x0 + w * i + w / 2;
  let s = '';
  U.forEach((u, i) => { const f = F.includes(i), xa = x0 + w * i + 2, xb = x0 + w * (i + 1) - 2; s += area([[xa, t(i)], [xb, t(i)], [xb, chao], [xa, chao]], f ? 'f-b1' : 'f-tri').replace('<polygon ', f ? '<polygon ' : '<polygon style="stroke:var(--lv-p);stroke-width:1.4" ') + texto(cx(i), t(i) - 8, u, { c: f ? 'm' : 'l', solto: true }); });
  s += seg(x0 - 6, chao, x0 + 7 * w + 6, chao, 'f-ax');
  // os saltos que mais aparecem
  const salto = (a, b, n) => { const xa = cx(a) + 22, ya = t(a) - 14, xb = cx(b) + 2, yb = t(b) - 32, mx = (xa + xb) / 2, my = Math.min(ya, yb) - 12; return caminho(`M${xa.toFixed(1)} ${ya.toFixed(1)}Q${(xb).toFixed(1)} ${(ya - 4).toFixed(1)} ${xb.toFixed(1)} ${(yb - 6).toFixed(1)}`).replace('fill:none', 'fill:none;stroke:var(--lv-cos)') + ponta(xb, yb, 270).replace('<polygon ', '<polygon style="fill:var(--lv-cos)" ') + texto(xb + 8, (ya + yb) / 2 - 2, n, { c: 'm cos', a: 'start', solto: true }); };
  s += salto(0, 3, 'vezes 1 000') + salto(3, 5, 'vezes 100') ;
  s += texto(cx(0), chao + 28, '3 km', { c: 'm' }) + texto(cx(1) + w / 2, chao + 28, '=', { c: 'm' }) + texto(cx(3), chao + 28, '3 000 m', { c: 'm' }) + texto(cx(4), chao + 28, '=', { c: 'm' }) + texto(cx(5) + 14, chao + 28, '300 000 cm', { c: 'm' });
  const y = chao + 60;
  s += texto(cx(0) - 20, y - 2, 'desce um degrau: vezes 10', { c: 'cos', a: 'start' }) + texto(cx(4) - 20, y - 2, 'sobe um: divida por 10', { c: 'p', a: 'start' });
  return s;
};
