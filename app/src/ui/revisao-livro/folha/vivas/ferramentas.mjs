/**
 * Peças para desenhar a figura de uma folha do livro de revisão (docs/revisao/FORMATO-LICAO.md, "A figura").
 * A folha é pautada: uma linha a cada 30px (y = 25, 55, 85, ...), e o texto senta nela com a base em y = 23, 53, 83, ...
 * A figura tem 668px de largura; o miolo vai de x = 44 a x = 596 (o que passar daí encosta na dobra ou na borda).
 * Cada arquivo <ID>.mjs exporta: `desc` (frase para quem não vê), `alturas` (múltiplos de 30, da maior para a menor) e
 * `desenho(H)`, que devolve o SVG para aquela altura. Depois: node app/scripts/figuras_folha.mjs <ID>
 */
export const W = 668, PA = 30, MEIO = 320;
const n1 = (x) => (Math.round(x * 10) / 10).toString();
/** a pauta mais perto de y: eixos e bases de figuras ficam nela */
export const pauta = (y) => 25 + PA * Math.round((y - 25) / PA);
/** a base do texto mais perto de y: todo nome senta na pauta */
export const base = (y) => 23 + PA * Math.round((y - 23) / PA);
const cl = (c = '') => c.split(' ').filter(Boolean).map((x) => ' t-' + x).join('');
/**
 * Texto. `c`: 'm' (maior, em negrito; use nos nomes principais), 'p' (cor da matéria), 'cos' (terracota), 'sen' (azul), 'l'
 * (apagado), 'semh' (sem o contorno que limpa o fundo; use dentro de áreas pintadas). `a`: 'start' | 'middle' | 'end'.
 * Por padrão senta na pauta; `solto: true` usa o y exato (só para nome de ponto que não cabe na pauta).
 */
export const texto = (x, y, s, { c = '', a = 'middle', solto = false } = {}) => `<text class="f-t${cl(c)}" x="${n1(x)}" y="${n1(solto ? y : base(y))}" text-anchor="${a}">${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
/** fração pequena com a barra em y (o numerador e o denominador ocupam 50px de altura) */
export const fracao = (x, y, a, b, { c = '', m = 12 } = {}) => texto(x, y - 6, a, { c, solto: true }) + `<line class="f-r" style="stroke-width:1.8" x1="${n1(x - m)}" y1="${n1(y)}" x2="${n1(x + m)}" y2="${n1(y)}"/>` + texto(x, y + 19, b, { c, solto: true });
/** segmento. estilos: 'f-r' traço principal · 'f-ax' eixo · 'f-pj' tracejado · 'f-cos' grosso terracota · 'f-sen' grosso azul · 'f-arco' médio azul */
export const seg = (x1, y1, x2, y2, c = 'f-r') => `<line class="${c}" x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"/>`;
/** caminho livre (d do SVG). 'f-c' traço de curva · 'f-arco' azul · 'f-cos'/'f-sen' grossos (sem preenchimento) */
export const caminho = (d, c = 'f-c') => `<path class="${c}" d="${d}" style="fill:none"/>`;
/** área pintada. 'f-tri' azul claro · 'f-q' azul mais claro · 'f-tc' terracota claro · 'f-b1' azul cheio · 'f-b2' terracota cheio · 'f-b0' vazia com contorno */
export const area = (pontos, c = 'f-tri') => `<polygon class="${c}" points="${pontos.map(([x, y]) => n1(x) + ',' + n1(y)).join(' ')}"/>`;
export const areaLivre = (d, c = 'f-tri') => `<path class="${c}" d="${d}"/>`;
export const ret = (x, y, w, h, c = 'f-b0', rx = 4) => `<rect class="${c}" x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${rx}"/>`;
export const circulo = (x, y, r, c = 'f-c') => `<circle class="${c}" cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}"/>`;
export const elipse = (x, y, rx, ry, c = 'f-c') => `<ellipse class="${c}" cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}"/>`;
/** ponto cheio ('f-P' azul, 'f-A' preto) ou aberto ('f-esp', branco com contorno) */
export const ponto = (x, y, c = 'f-P', r = 7) => circulo(x, y, r, c);
const rad = (g) => g * Math.PI / 180;
/** ponta de seta em (x, y) apontando para `dir` graus (0 = direita, 90 = para cima) */
export const ponta = (x, y, dir, c = 'f-seta') => { const a = rad(dir), p = (d, l) => `${n1(x + l * Math.cos(a + d))},${n1(y - l * Math.sin(a + d))}`; return `<polygon class="${c}" points="${p(0, 7)} ${p(2.5, 8)} ${p(-2.5, 8)}"/>`; };
export const seta = (x1, y1, x2, y2, c = 'f-arco') => { const g = Math.atan2(y1 - y2, x2 - x1) * 180 / Math.PI, L = Math.hypot(x2 - x1, y2 - y1), k = (L - 8) / L; return seg(x1, y1, x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, c) + ponta(x1 + (x2 - x1) * (L - 6) / L, y1 + (y2 - y1) * (L - 6) / L, g); };
/** arco de a até b graus (sentido anti-horário se b > a), centro (cx, cy) */
export const arco = (cx, cy, r, a, b, c = 'f-arco') => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / 4)); let d = ''; for (let i = 0; i <= n; i++) { const g = rad(a + (b - a) * i / n); d += (i ? 'L' : 'M') + n1(cx + r * Math.cos(g)) + ' ' + n1(cy - r * Math.sin(g)); } return caminho(d, c); };
/** o quadradinho do ângulo de 90° no vértice (x, y), entre as direções dos graus g1 e g2 */
export const reto = (x, y, g1, g2 = g1 + 90, l = 18) => { const u = [Math.cos(rad(g1)) * l, -Math.sin(rad(g1)) * l], v = [Math.cos(rad(g2)) * l, -Math.sin(rad(g2)) * l]; return `<path class="f-r" style="fill:none;stroke-width:1.8" d="M${n1(x + u[0])} ${n1(y + u[1])}l${n1(v[0])} ${n1(v[1])}L${n1(x + v[0])} ${n1(y + v[1])}"/>`; };
/**
 * Plano cartesiano com a mesma escala que você escolher. Devolve { X, Y, eixos, curva, marcaX, marcaY }.
 * x0, y0 = onde fica a origem (y0 vai para a pauta); ex, ey = pixels por unidade (com ey múltiplo de 30, as unidades caem na pauta).
 */
export const plano = ({ x0, y0, ex = 60, ey = 30, de = -1, ate = 6, baixo = -1, cima = 6, nx = 'x', ny = 'y' }) => {
  const o = pauta(y0), X = (x) => x0 + x * ex, Y = (y) => o - y * ey;
  return {
    X, Y,
    eixos: seg(X(de), o, X(ate), o, 'f-ax') + ponta(X(ate), o, 0, 'f-setax') + seg(x0, Y(baixo), x0, Y(cima), 'f-ax') + ponta(x0, Y(cima), 90, 'f-setax') + texto(X(ate) + 14, o - 2, nx, { c: 'l', a: 'start' }) + texto(x0 + 12, Y(cima) + 6, ny, { c: 'l', a: 'start', solto: true }),
    /** gráfico de f entre a e b, cortado na altura do plano */
    curva: (f, a, b, c = 'f-c', n = 160) => { let d = '', dentro = false; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x); if (!Number.isFinite(y) || y > cima || y < baixo) { dentro = false; continue; } d += (dentro ? 'L' : 'M') + n1(X(x)) + ' ' + n1(Y(y)); dentro = true; } return caminho(d, c); },
    marcaX: (x, s = String(x).replace('.', ',').replace('-', '−'), op = {}) => seg(X(x), o - 5, X(x), o + 5, 'f-ax') + texto(X(x), o + 28, s, op),
    marcaY: (y, s = String(y).replace('.', ',').replace('-', '−'), op = {}) => seg(x0 - 5, Y(y), x0 + 5, Y(y), 'f-ax') + texto(x0 - 12, Y(y) + 7, s, { a: 'end', solto: true, ...op }),
  };
};
/* ---- peças das cenas (tempo.mjs) */
/** conta à mão dentro do desenho (Caveat 28). `c`: 'f' o resultado (mais forte, na cor da matéria), 'cos', 'sen', 'l' (apagado) */
export const mao = (x, y, s, { c = '', a = 'middle' } = {}) => `<text class="f-mao${cl(c)}" x="${n1(x)}" y="${n1(y)}" text-anchor="${a}">${String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`;
/** a peça entrando ou saindo: p de 0 (não existe) a 1 (inteira) */
export const some = (svg, p) => (p <= 0.01 || !svg ? '' : p >= 0.999 ? svg : `<g style="opacity:${p.toFixed(2)}">${svg}</g>`);
/** a peça da vez: o mesmo tom, mais forte, por cima dela. p de 0 a 1; `c`: 'f-vez' azul · 'f-vez-c' terracota */
export const acende = (pontos, p, c = 'f-vez') => some(area(pontos, c), p);
