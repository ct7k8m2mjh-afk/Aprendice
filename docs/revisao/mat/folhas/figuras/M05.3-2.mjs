/**
 * Uma história em gráfico: o vaso enche ao lado do gráfico da altura da água, na MESMA escala em pé.
 * O nível da água e o ponto do gráfico ficam sempre na mesma linha: a altura no vaso é o y do gráfico.
 *   desenho(H)     a figura pronta (8 minutos): é a que fica na folha
 *   desenho(H, t)  a figura no minuto t (0 a 8): serve para tocar uma vez ao abrir e para o aluno arrastar o ponto
 * Contas: entram 100 cm³ por minuto. Base de 50 cm²: 100/50 = 2 cm por min. Base de 25 cm²: 100/25 = 4 cm por min.
 * Parte larga: 8 cm em 4 min (400 cm³). Torneira fechada: do minuto 4 ao 6. Parte estreita: 8 cm em 2 min (200 cm³).
 */
import { texto, seg, ret, ponto, caminho, plano } from './ferramentas.mjs';
export const desc = 'À esquerda, um vaso com a parte de baixo larga, de base 50 centímetros quadrados, e a de cima estreita, de base 25. À direita, na mesma altura, o gráfico da altura da água pelo tempo: sobe devagar até 8 centímetros no minuto 4, fica parada até o minuto 6, com a torneira fechada, e sobe rápido até 16 centímetros no minuto 8.';
export const alturas = [390, 360, 330, 300];
/** a página toca esta figura (app/src/ui/revisao-livro/folha/FiguraViva.tsx) */
export const viva = 'vaso';
export const FIM = 8;
/** altura da água, em cm, no minuto t */
export const altura = (t) => (t <= 4 ? 2 * t : t <= 6 ? 8 : 8 + 4 * (t - 6));
export const X0 = 302, EX = 33;
export const medidas = (H) => ({ y0: H - 65, ey: H >= 360 ? 15 : 11.25 });
export const desenho = (H, t = FIM) => {
  const { y0, ey } = medidas(H), p = plano({ x0: X0, y0, ex: EX, ey, de: -0.3, ate: 8.7, baixo: -0.6, cima: (y0 - 18) / ey, nx: '', ny: 'altura (cm)' }), X = p.X, Y = p.Y;
  const cx = 128, l = 70, e = 35, h = altura(t), yn = Y(h), aberta = (t > 0 && t < 4) || (t > 6 && t < FIM), yt = Y(16) - 34;
  const agua = (x, y, w, a, c) => (a > 0.2 ? ret(x, y, w, a, c, 0).replace('/>', ' style="opacity:.42"/>') : '');
  // a água: azul na parte larga, terracota na estreita, como os pedaços da linha
  let o = agua(cx - l, Y(Math.min(h, 8)), 2 * l, Math.min(h, 8) * ey, 'f-b1') + agua(cx - e, yn, 2 * e, Math.max(0, h - 8) * ey, 'f-b2');
  // a torneira e o fio de água
  o += `<path class="f-ax" d="M${cx - 52} ${yt}H${cx}V${yt + 14}" style="fill:none;stroke-width:9;stroke-linejoin:round"/>` + texto(cx + 16, yt + 7, t >= 4 && t <= 6 ? 'fechada' : '100 cm³ por min', { c: 'l', a: 'start', solto: true });
  if (aberta) o += seg(cx, yt + 20, cx, yn - 2, 'f-arco');
  o += caminho(`M${cx - e} ${Y(16)}V${Y(8)}H${cx - l}V${y0}H${cx + l}V${Y(8)}H${cx + e}V${Y(16)}`, 'f-c').replace('style="fill:none"', 'style="fill:none;stroke-width:3.2;stroke-linejoin:round"');
  // as alturas 8 e 16 atravessam do vaso para o gráfico
  o += seg(cx + l + 6, Y(8), X(4), Y(8), 'f-pj') + seg(cx + e + 6, Y(16), X(8), Y(16), 'f-pj') + p.eixos;
  o += p.marcaY(8) + p.marcaY(16) + [4, 6, 8].map((x) => p.marcaX(x, String(x), { c: 'm' })).join('') + texto(X(8) + 14, y0 + 28, 'min', { c: 'l', a: 'start' });
  // o nível da água e o ponto estão na mesma altura (de 4 a 6 min, é a própria linha do 8)
  if (t < FIM && (t < 4 || t > 6) && Math.abs(h - 8) * ey > 9 && (16 - h) * ey > 9) o += seg(cx + (h > 8 ? e : l) + 6, yn, X(t), yn, 'f-pj');
  // a linha, até o minuto t
  const ate = (a, b) => Math.min(Math.max(t, a), b);
  if (t > 6) o += seg(X(6), Y(8), X(t), yn, 'f-cos');
  if (t > 4) o += seg(X(4), Y(8), X(ate(4, 6)), Y(8), 'f-r').replace('/>', ' style="stroke-width:6"/>');
  if (t > 0) o += seg(X(0), Y(0), X(ate(0, 4)), Y(altura(ate(0, 4))), 'f-sen');
  const nome = (x, y, s, c, a, q) => (q <= 0 ? '' : texto(x, y, s, { c, a, solto: true }).replace('<text', `<text style="opacity:${Math.min(1, q).toFixed(2)}"`));
  o += nome(X(2) + 16, Y(3) + 2, 'devagar', 'm sen', 'start', t - 1.6) + nome(X(5), Y(8) - 14, 'parada', 'm', 'middle', (t - 4.4) * 1.6) + nome(X(7) - 12, Y(12) - 2, 'rápido', 'm cos', 'end', (t - 6.6) * 1.6);
  o += texto(cx, y0 + 28, 'base 50 cm²') + texto(cx + e + 12, Y(12) + 7, 'base 25 cm²', { a: 'start', solto: true });
  return (o + ponto(X(t), yn, t <= 4 ? 'f-P' : t <= 6 ? 'f-A' : 'f-b2', 8)).replace(/<text[^>]*><\/text>/g, ''); // o eixo deitado não leva nome: a unidade está ao lado do 8
};
