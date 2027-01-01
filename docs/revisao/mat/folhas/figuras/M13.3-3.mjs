import { texto, seg, circulo } from './ferramentas.mjs';
export const desc = 'Três folhas e cinco cores: cada folha é uma bolinha e quatro divisórias separam as cores. No primeiro desenho saem 2 folhas da cor 1 e 1 da cor 3. No segundo, uma da cor 2, uma da cor 4 e uma da cor 5.';
export const alturas = [330, 300, 240];
export const desenho = (H) => {
  const x0 = 60, w = 104, linha = (y, q, nome) => {
    let o = '';
    for (let i = 0; i < 5; i++) for (let j = 0; j < q[i]; j++) o += circulo(x0 + w * (i + .5) + (j - (q[i] - 1) / 2) * 36, y, 14, 'f-P');
    for (let i = 1; i < 5; i++) o += seg(x0 + w * i, y - 22, x0 + w * i, y + 22, 'f-cos');
    return o + texto(320, y + 48, nome, { c: 'm' });
  };
  const a = H >= 330 ? 150 : H >= 300 ? 120 : 90;
  return [1, 2, 3, 4, 5].map((n, i) => texto(x0 + w * (i + .5), 23, 'cor ' + n, { c: 'l' })).join('') + linha(65, [2, 0, 1, 0, 0], '2 da cor 1 e 1 da cor 3') + linha(65 + a, [0, 1, 0, 1, 1], '1 da cor 2, 1 da cor 4 e 1 da cor 5')
    + (H >= 300 ? `<text class="f-t t-m" x="320" y="${H - 7}" text-anchor="middle">7 lugares: <tspan style="fill:var(--lv-p)">3 bolinhas</tspan> e <tspan style="fill:var(--lv-cos)">4 divisórias</tspan></text>` : '');
};
