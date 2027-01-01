import { ret, seg, ponto, caminho } from './ferramentas.mjs';
export const desc = 'Quatro gráficos pequenos: barras separadas para comparar times, histograma com colunas coladas para faixas de idade, setores para as partes de um total e linhas para a mudança mês a mês.';
export const alturas = [390, 330, 300];
export const desenho = (H) => {
  const cel = H / 2, h = cel - 78, p = (s, x, y, a = 'middle') => `<text class="f-t t-l" style="font-size:max(15.5px,calc(var(--pf)*1.01*var(--ff)))" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
  const caixa = (cx, y0, nome, f) => { const b = y0 + 8 + h; return f(cx, b) + `<text class="f-t t-m t-p" x="${cx}" y="${b + 47}" text-anchor="middle">${nome}</text>`; };
  const u = h / 8, eixo = (cx, b) => seg(cx - 118, b, cx + 118, b, 'f-ax');
  const barras = (cx, b) => [5, 7.5, 3, 6].map((v, i) => { const x = cx - 104 + i * 56; return ret(x, b - v * u, 40, v * u, 'f-b1', 3) + p('ABCD'[i], x + 20, b + 20); }).join('') + eixo(cx, b);
  const hist = (cx, b) => [3, 6, 7.5, 4].map((v, i) => ret(cx - 104 + i * 52, b - v * u, 52, v * u, 'f-tri', 0).replace('<rect ', '<rect style="stroke:var(--lv-p);stroke-width:2" ')).join('') + [0, 10, 20, 30, 40].map((v, i) => p(v, cx - 104 + i * 52, b + 20)).join('') + eixo(cx, b);
  const setores = (cx, b) => { const r = Math.min(h / 2 + 8, 66), cy = b - r + 12, pt = (g) => `${(cx + r * Math.sin(g * Math.PI / 180)).toFixed(1)} ${(cy - r * Math.cos(g * Math.PI / 180)).toFixed(1)}`, s = (a, z, c) => `<path class="${c}" style="stroke:var(--folha);stroke-width:2.5" d="M${cx} ${cy}L${pt(a)}A${r} ${r} 0 ${z - a > 180 ? 1 : 0} 1 ${pt(z)}Z"/>`; return s(0, 180, 'f-b1') + s(180, 270, 'f-b2') + s(270, 360, 'f-tri').replace('stroke:var', 'fill:color-mix(in srgb,var(--lv-p) 34%,var(--folha));stroke:var') + p('50%', cx + r + 10, cy + 6, 'start') + p('25%', cx - r - 8, cy + r * .62 + 6, 'end') + p('25%', cx - r - 8, cy - r * .62 + 6, 'end'); };
  const linhas = (cx, b) => { const v = [3, 4.5, 4, 7.5], x = (i) => cx - 90 + i * 60; return eixo(cx, b) + caminho(v.map((n, i) => (i ? 'L' : 'M') + x(i) + ' ' + (b - n * u).toFixed(1)).join(''), 'f-arco') + v.map((n, i) => ponto(x(i), b - n * u, 'f-P', 5) + p(['jan', 'fev', 'mar', 'abr'][i], x(i), b + 20)).join(''); };
  return caixa(178, 0, 'barras: comparar', barras) + caixa(470, 0, 'histograma: faixas', hist) + caixa(178, cel, 'setores: partes', setores) + caixa(470, cel, 'linhas: tempo', linhas);
};
