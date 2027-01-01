import { texto, seg, area, ponto } from './ferramentas.mjs';
export const desc = 'Quatro figuras com as duas diagonais. No paralelogramo elas se cortam ao meio. No retângulo também são iguais. No losango também formam 90 graus. No quadrado acontecem as três coisas.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const passo = Math.floor(H / 60) * 30, h = Math.min(passo - 60, 112), y1 = 25 + 30 * Math.ceil((h + 6 - 25) / 30), y2 = y1 + passo;
  const um = (cx, y0, nome, w, desl, tipo) => {
    const cy = y0 - h / 2, V = tipo === 'los' ? [[cx - w / 2, cy], [cx, y0], [cx + w / 2, cy], [cx, y0 - h]] : [[cx - w / 2 - desl / 2, y0], [cx + w / 2 - desl / 2, y0], [cx + w / 2 + desl / 2, y0 - h], [cx - w / 2 + desl / 2, y0 - h]];
    const q = tipo === 'los' ? [0, 90] : tipo === 'qua' ? [45, 135] : null;
    let o = area(V) + V.map((p, i) => seg(...p, ...V[(i + 1) % 4])).join('') + seg(...V[0], ...V[2], 'f-arco') + seg(...V[1], ...V[3], 'f-arco').replace('"f-arco"', '"f-arco" style="stroke:var(--lv-cos)"');
    if (q) { const l = 14, r = (g) => [Math.cos(g * Math.PI / 180) * l, -Math.sin(g * Math.PI / 180) * l], a = r(q[0]), b = r(q[1]); o += `<path class="f-r" style="fill:none;stroke-width:1.8" d="M${(cx + a[0]).toFixed(1)} ${(cy + a[1]).toFixed(1)}l${b[0].toFixed(1)} ${b[1].toFixed(1)}L${(cx + b[0]).toFixed(1)} ${(cy + b[1]).toFixed(1)}"/>`; }
    return o + ponto(cx, cy, 'f-A', 5) + texto(cx, y0 + 28, nome, { c: 'm' });
  };
  return um(178, y1, 'Paralelogramo', 150, 70, 'par') + um(470, y1, 'Retângulo', 190, 0, 'ret') + um(178, y2, 'Losango', 190, 0, 'los') + um(470, y2, 'Quadrado', h, 0, 'qua');
};
