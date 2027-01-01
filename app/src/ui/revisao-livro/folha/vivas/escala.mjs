/**
 * Tamanho de cada letra do desenho pela prioridade dela para o aluno (dono, 30/12/2026: "organizar e entender quais infrmacoes tem prioridade
 * deixando as com uma fonte maior que as outras"). Em 1440 x 900: resultado 46, conta 28, nota 18 e 21, nomes e números do desenho 14. Na
 * folha baixa a figura inteira encolhe na tela, e por isso tudo cresce um pouco dentro dela. As peças são as de ferramentas.mjs, com tamanho.
 */
import { ret, viaja, some } from './ferramentas.mjs';
import { ENTRELINHA } from './nota.mjs';
export const letras = (H) => (H >= 330 ? { R: 14.4, C: 28, M: 46 } : H >= 300 ? { R: 16, C: 31, M: 52 } : { R: 17, C: 33, M: 56 });
/** a nota: 18 px e 21 px na tela, em qualquer janela, com a entrelinha que o dono aprovou */
export const nota2 = (z = 1) => { const t1 = Math.min(25, 18 / z), t2 = t1 * 21 / 18; return { t1, t2, salta: t2 * ENTRELINHA }; };
const n1 = (x) => (Math.round(x * 10) / 10).toString(), limpo = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** `cor`: 'sen' | 'cos' | 'f'. Com o quadradinho azul aceso (`luz`), o número vai para a cor da tinta, que tem contraste */
const letra = (base, x, y, s, tam, { a = 'middle', cor = '', luz = 0 }) => `<text class="${base}${cor && luz <= 0 ? ' t-' + cor : ''} t-semh" style="font-size:${n1(tam)}px${cor && luz > 0 ? `;fill:color-mix(in srgb,var(--lv-${cor}) ${Math.round(100 * (1 - luz))}%,var(--cad-tinta))` : ''}" x="${n1(x)}" y="${n1(y)}" text-anchor="${a}">${limpo(s)}</text>`;
/** nome ou número do desenho */
export const rot = (x, y, s, tam, op = {}) => letra('f-t t-m', x, y, s, tam, op);
/** a conta à mão; `cor: 'f'` = o resultado */
export const conta = (x, y, s, tam, op = {}) => letra('f-mao', x, y, s, tam, op);
/** o quadradinho azul da vez, do tamanho da letra (`tam` da conta; o nome do desenho é a letra de imprensa: `imp`) */
export const caixa = (x, y, s, tam, imp = false) => { const k = tam / (imp ? 21 : 28), w = 6 + 11.5 * k * String(s).length; return ret(x - w / 2, y - 19.5 * k - 0.5, w, 24.5 * k + 1, 'f-vez', 4); };
/** o número que viaja, com o tamanho de onde ele sai (`de.T`) virando o de aonde ele chega (`ate.T`) */
export const anda = (p, de, ate, s, op) => {
  const svg = viaja(p, de, ate, s, op); if (!svg) return '';
  const T = de.T + (ate.T - de.T) * p, imp = de.l !== 'mao' && p < 0.5, [, x, y, w] = /<rect[^>]*x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)"/.exec(svg);
  return svg.replace(/<rect[^>]*\/>/, caixa(+x + w / 2, +y + 20, s, T * (imp || de.l !== 'mao' && ate.l === 'mao' ? 28 - 7 * (1 - p) : ate.l === 'mao' ? 28 : 21) / 28)).replace(/<text class="([^"]*)"/g, (m, c) => `<text class="${c}" style="font-size:${n1(T)}px"`);
};
export { some };
