import { texto, seg, ponto, caminho } from './ferramentas.mjs';
export const desc = 'Dois copos com os mesmos 30 pontos de soluto. No primeiro, em 200 mililitros; no segundo, espalhados em 600 mililitros. A concentração cai de 30 para 10.';
export const alturas = [360, 330, 300, 270];
export const desenho = (H) => {
  const h1 = H >= 330 ? 60 : H >= 300 ? 50 : 40, y1 = 25 + 30 * Math.floor((H - 95) / 30), topo = y1 - 3 * h1 - 14, w = 160;
  const copo = (x, h, cols, lins, v, c) => {
    let o = `<rect class="f-tri" x="${x}" y="${y1 - h}" width="${w}" height="${h}"/>` + seg(x, y1 - h, x + w, y1 - h, 'f-arco');
    for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) o += ponto(cols > 5 ? x + 13 + i * (w - 26) / (cols - 1) : x + (i + .5) * w / cols, y1 - h + (j + .5) * h / lins, 'f-b2', 5.5);
    return o + caminho(`M${x} ${topo}V${y1}H${x + w}V${topo}`, 'f-c') + texto(x + w / 2, y1 + 28, v, { c: 'm p' }) + texto(x + w / 2, y1 + 58, c, { c: 'm cos' });
  };
  const xa = 90, xb = 390, m = 320;
  return copo(xa, h1, 10, 3, '200 mL', '30 mg em cada mL') + copo(xb, 3 * h1, 5, 6, '600 mL', '10 mg em cada mL')
    + seg(xa + w + 26, y1 - 1.5 * h1, xb - 38, y1 - 1.5 * h1, 'f-arco') + `<polygon class="f-seta" points="${xb - 24},${y1 - 1.5 * h1} ${xb - 40},${y1 - 1.5 * h1 - 7} ${xb - 40},${y1 - 1.5 * h1 + 7}"/>`
    + texto(m, y1 - 1.5 * h1 - 38, 'entram', { solto: true }) + texto(m, y1 - 1.5 * h1 - 14, '400 mL', { solto: true, c: 'm p' }) + texto(m, y1 - 1.5 * h1 + 28, 'de água', { solto: true });
};
