import { texto, circulo, areaLivre, ponto, ret } from './ferramentas.mjs';
export const desc = 'Três diagramas. Todo A é B: o círculo A está dentro do B. Algum A é B: os círculos se cruzam e há um ponto no meio. Nenhum A é B: os círculos estão separados. Embaixo de cada um, a negação.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const w = 176, g = 12, h = Math.min(186, H - 112), cy = 8 + h / 2, n = (x) => x.toFixed(1); let s = '';
  const nome = (x, y, v, c = '') => texto(x, y, v, { c: 'm semh ' + c, solto: true });
  [['Todo A é B', 'algum A não é B'], ['Algum A é B', 'nenhum A é B'], ['Nenhum A é B', 'algum A é B']].forEach(([f, ng], i) => {
    const x = 44 + i * (w + g), c = x + w / 2;
    s += ret(x, 8, w, h, 'f-b0', 10);
    if (i === 0) { const R = Math.min(78, h / 2 - 8), r = R * .5; s += circulo(c, cy, R) + circulo(c - R * .28, cy + R * .16, r, 'f-tri') + circulo(c - R * .28, cy + R * .16, r) + nome(c - R * .28, cy + R * .16 + 7, 'A', 'sen') + nome(c + R * .5, cy - R * .32, 'B'); }
    if (i === 1) { const r = Math.min(52, h / 2 - 8), d = r * .52, m = Math.sqrt(r * r - d * d); s += areaLivre(`M${c} ${n(cy - m)}A${n(r)} ${n(r)} 0 0 1 ${c} ${n(cy + m)}A${n(r)} ${n(r)} 0 0 1 ${c} ${n(cy - m)}Z`, 'f-tri') + circulo(c - d, cy, r) + circulo(c + d, cy, r) + ponto(c, cy) + nome(c - d - r * .5, cy + 7, 'A', 'sen') + nome(c + d + r * .5, cy + 7, 'B'); }
    if (i === 2) { const r = 37; s += circulo(c - 42, cy, r, 'f-tri') + circulo(c - 42, cy, r) + circulo(c + 42, cy, r) + nome(c - 42, cy + 7, 'A', 'sen') + nome(c + 42, cy + 7, 'B'); }
    const y = 23 + 30 * Math.ceil((8 + h + 25 - 23) / 30);
    s += texto(c, y, f, { c: 'm', solto: true }) + texto(c, y + 30, 'a negação é', { c: 'l', solto: true }) + texto(c, y + 56, ng, { c: 'cos', solto: true });
  });
  return s;
};
