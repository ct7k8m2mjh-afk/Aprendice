import { texto, seg, ponto, seta } from './ferramentas.mjs';
export const desc = 'Duas turmas com média 5. Na turma A, as notas 4, 5, 5, 5 e 6 ficam juntas. Na turma B, as notas 2, 4, 5, 6 e 8 ficam espalhadas: os desvios vão de menos 3 a mais 3.';
export const alturas = [330, 300, 270];
export const desenho = (H) => {
  const X = (v) => 320 + (v - 5) * 62, yA = H >= 330 ? 115 : 85, yB = H - 65, pB = 25 + 30 * Math.round((yB - 25) / 30);
  const eixo = (y, n) => seg(X(1.2), y, X(8.8), y, 'f-ax') + n.map((v) => texto(X(v), y + 28, v, { c: 'l' })).join('');
  const bola = (v, y, k = 0) => ponto(X(v), y - 13 - 23 * k, v === 5 ? 'f-A' : 'f-P', 9);
  let o = `<line class="f-pj" x1="320" y1="${yA - 80 > 8 ? yA - 80 : 8}" x2="320" y2="${pB}"/>` + eixo(yA, [4, 6]) + eixo(pB, [2, 4, 6, 8]);
  o += bola(4, yA) + bola(5, yA) + bola(5, yA, 1) + bola(5, yA, 2) + bola(6, yA) + [2, 4, 5, 6, 8].map((v) => bola(v, pB)).join('');
  const s = (v, y, r) => seta(320, y, X(v), y) + `<text class="f-t t-p" x="${(320 + X(v)) / 2 + (v < 5 ? -6 : 6)}" y="${y - 7}" text-anchor="middle">${r}</text>`;
  o += s(2, pB - 68, '−3') + s(8, pB - 68, '+3') + s(4, pB - 38, '−1') + s(6, pB - 38, '+1');
  return o + texto(320, pB + 28, 'média 5', { c: 'm' }) + texto(48, yA - 32, 'turma A', { c: 'm', a: 'start' }) + texto(592, yA - 32, 's ≈ 0,6', { c: 'm p', a: 'end' }) + texto(48, pB - 92, 'turma B', { c: 'm', a: 'start' }) + texto(592, pB - 92, 's = 2', { c: 'm p', a: 'end' });
};
