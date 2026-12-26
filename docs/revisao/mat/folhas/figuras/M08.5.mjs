import { texto, seg, areaLivre } from './ferramentas.mjs';
export const desc = 'Duas contas feitas com figuras. Em cima, um quadrado menos um quarto de círculo dá a parte pintada no canto. Embaixo, um retângulo mais um semicírculo dá uma janela em arco.';
export const alturas = [390, 360, 330, 300];
export const desenho = (H) => {
  const L = Math.min(H / 2 - 62, 136), [a, b, c] = [58, 320 - L / 2, 582 - L], y0 = 10 + L, z0 = y0 + Math.round((H - y0) / 30) * 30 - 30, base = (y) => 23 + 30 * Math.ceil((y + 18 - 23) / 30);
  const cam = (d, cl) => (cl ? areaLivre(d, cl) : '') + `<path class="f-r" style="fill:none" d="${d}"/>`, sin = (x, y, s) => texto(x, y + 9, s, { c: 'm', solto: true });
  const y1 = y0 - L, r = L / 2, zm = z0 - r, m1 = (a + L + b) / 2, m2 = (b + L + c) / 2;
  const tira = cam(`M${a} ${y0}V${y1}H${a + L}V${y0}Z`, 'f-tri') + `<path class="f-pj" style="fill:none" d="M${b} ${y1}H${b + L}V${y0}"/>` + cam(`M${b} ${y1}A${L} ${L} 0 0 1 ${b + L} ${y0}H${b}Z`, 'f-tc')
    + `<path class="f-pj" style="fill:none" d="M${c} ${y1}V${y0}H${c + L}"/>` + cam(`M${c} ${y1}A${L} ${L} 0 0 1 ${c + L} ${y0}V${y1}Z`, 'f-b1');
  const soma = cam(`M${a} ${z0}V${zm}H${a + L}V${z0}Z`, 'f-tri') + cam(`M${b} ${z0}A${r} ${r} 0 0 1 ${b + L} ${z0}Z`, 'f-tc') + areaLivre(`M${c} ${z0}V${zm}A${r} ${r} 0 0 1 ${c + L} ${zm}V${z0}Z`, 'f-b1') + cam(`M${c} ${z0}V${zm}A${r} ${r} 0 0 1 ${c + L} ${zm}V${z0}Z`);
  const n = (x, y, s, cl) => texto(x + L / 2, base(y), s, { c: cl });
  return tira + sin(m1, y0 - L / 2, '−') + sin(m2, y0 - L / 2, '=') + n(a, y0, 'o todo', 'm') + n(b, y0, 'o que sai', 'm cos') + n(c, y0, 'parte pintada', 'm p')
    + soma + sin(m1, z0 - r / 2, '+') + sin(m2, z0 - r / 2, '=') + n(a, z0, 'uma parte', 'm') + n(b, z0, 'outra parte', 'm cos') + n(c, z0, 'parte pintada', 'm p');
};
