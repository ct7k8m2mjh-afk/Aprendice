import { texto, ponto, elipse, seta } from './ferramentas.mjs';
export const desc = 'Três diagramas de flechas. Injetora: 2 pontos vão para lugares diferentes e um ponto de B sobra. Sobrejetora: 3 pontos chegam a todos os 2 de B, dois no mesmo. Bijetora: 3 e 3, um para cada um.';
export const alturas = [330, 300, 270, 240];
export const desenho = (H) => {
  const y1 = 40, y2 = H - 65, cy = (y1 + y2) / 2, ry = (y2 - y1) / 2, L = 192;
  const casos = [['injetora', 2, 3, [0, 1], 'sobra um y'], ['sobrejetora', 3, 2, [0, 0, 1], 'dois x no mesmo y'], ['bijetora', 3, 3, [0, 1, 2], 'um para cada um']];
  return casos.map(([n, a, b, liga, diz], k) => {
    const xa = 80 + k * L, xb = xa + 96, y = (i, q) => cy + (i - (q - 1) / 2) * ry * 0.56;
    let o = elipse(xa, cy, 34, ry, 'f-tri') + elipse(xa, cy, 34, ry) + elipse(xb, cy, 34, ry, 'f-tc') + elipse(xb, cy, 34, ry);
    liga.forEach((v, i) => { o += seta(xa + 8, y(i, a), xb - 9, y(v, b)); });
    for (let i = 0; i < a; i++) o += ponto(xa, y(i, a), 'f-P', 7);
    for (let i = 0; i < b; i++) o += ponto(xb, y(i, b), liga.includes(i) ? 'f-P' : 'f-esp', 7);
    return o + texto(xa, 28, 'A', { c: 'm', solto: true }) + texto(xb, 28, 'B', { c: 'm', solto: true }) + texto((xa + xb) / 2, H - 40, n, { c: 'm p' }) + texto((xa + xb) / 2, H - 10, diz);
  }).join('');
};
