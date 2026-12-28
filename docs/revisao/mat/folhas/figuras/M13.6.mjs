import { texto, circulo, areaLivre, caminho, ret } from './ferramentas.mjs';
export const desc = 'Dois círculos que se cruzam: 15 alunos fazem só inglês, 7 fazem os dois e 8 fazem só espanhol. Fora dos círculos ficam 10. Quem está no meio entra nos dois círculos.';
export const alturas = [390, 330, 300, 270];
const num = (x, y, s, cor = '--tinta') => `<text class="f-t t-m t-semh" style="font-size:32px;fill:var(${cor})" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
export const desenho = (H) => {
  const d = H >= 390 ? 30 : 0, h = H - 42 - (H >= 330 ? 30 : 0), r = Math.min(116, (h - 58) / 2), cy = h - r - 16, s = r * .6, a = 320 - s, b = 320 + s, q = Math.sqrt(r * r - s * s);
  const lente = `M320 ${cy - q}A${r} ${r} 0 0 1 320 ${cy + q}A${r} ${r} 0 0 1 320 ${cy - q}Z`;
  return ret(50, 6, 540, h - 2, 'f-b0', 10) + circulo(a, cy, r, 'f-tri') + circulo(b, cy, r, 'f-tc') + areaLivre(lente, 'f-tri').replace('<path ', '<path style="fill:color-mix(in srgb,color-mix(in srgb,var(--lv-sen) 50%,var(--lv-cos)) 30%,var(--folha))" ') + caminho(`M${a - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`) + caminho(`M${b - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`)
    + num(a - s * .85, cy + 11, 15) + num(320, cy + 11, 7) + num(b + s * .85, cy + 11, 8) + `<text class="f-t t-l t-semh" x="578" y="${h - 14}" text-anchor="end">nenhum: 10</text>`
    + `<text class="f-t t-m t-p" x="${a - r * .2}" y="${cy - r - 11}" text-anchor="middle">inglês: 22</text><text class="f-t t-m t-cos" x="${b + r * .2}" y="${cy - r - 11}" text-anchor="middle">espanhol: 15</text>`
    + texto(320, h + 28, '7 fazem os dois: estão nos 22 e nos 15', { c: 'm' }).replace('22', '<tspan style="fill:var(--lv-sen)">22</tspan>').replace('15', '<tspan style="fill:var(--lv-cos)">15</tspan>') + (H >= 330 ? texto(320, h + 58, '15 + 7 + 8 = 30 alunos na união', { c: '' }) : '');
};
