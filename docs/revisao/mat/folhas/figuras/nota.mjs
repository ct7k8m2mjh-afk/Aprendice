/**
 * A FRASE DENTRO DO DESENHO (dono, 30/12/2026, sobre a frase no pé da figura: "O lugar onde esta este texto esta pessimo voce deve
 * estudar lugates melhores para colocar ele e a fonte esta péssima também, nao chama atencao").
 * Aprovada por ele no mesmo dia (`rev-desenho-frase`, "Ao lado do que muda"): escrita à mão ao lado da parte que muda, com uma seta.
 * A cena que usa exporta `nota(H, e, tela)`, com `e` = o estado do instante (momento, pedaços da frase e valores) e `tela` = { z, extra }:
 * quanto a folha encolhe a figura (a letra cresce para nunca ter menos de 26 px à vista) e quanto ela é mais larga que os 668 px. A frase
 * vem em dois pedaços: o primeiro diz de que parte se fala; o segundo, o que acontece com ela, maior e na cor da linha do gráfico.
 */
/**
 * TAMANHO E ESPAÇO DA NOTA, um valor só para todas as cenas (dono, 30/12/2026: "quando os textos ficam muito separados isso da um aspecto
 * puluido" e "Voce tem que testas com varios tipos de tamanhos espacos etc"). Saíram da prancha docs/revisao/mat/cenas/referencias/prancha-espacos.jpg:
 * a mais junta em que nenhuma letra encosta na de baixo. A 1ª linha tem 26 px na tela, seja qual for a folha; a 2ª, 1,15 vez isso; e a
 * distância entre as duas é 0,82 da letra da 2ª. O que é outra coisa fica a pelo menos o dobro disso.
 */
export const LETRA = 26.2, MAIOR = 1.15, ENTRELINHA = 0.82;
import { letras } from './letras.mjs';
export const tamanhos = (z = 1) => { if (globalThis.__foTexto) return letras(z); const t1 = Math.min(34, LETRA / z), t2 = t1 * MAIOR; return { t1, t2, salta: t2 * ENTRELINHA }; };
const n = (x) => (Math.round(x * 10) / 10).toString(), lim = (x) => Math.max(0, Math.min(1, x));
const op = (svg, p) => (p <= 0.01 ? '' : p >= 0.999 ? svg : `<g style="opacity:${p.toFixed(2)}">${svg}</g>`);
const letra = (c, x, y, s, tam, a = 'start') => !s.trim() ? '' : `<text class="${c}" style="font-size:${tam}px" x="${n(x)}" y="${n(y)}" text-anchor="${a}">${s.trim().replace(/\.$/, '').replace('³', '<tspan style="font-size:.6em" dy="-.55em">3</tspan>')}</text>`;
/** à mão, com a seta: a linha sai do texto e chega à coisa. `seta` = [de, meio, até], em px; `p` = quanto dela já foi riscado; `depois` = ela só entra com o
 * segundo pedaço (quando aponta para algo que ainda não existe) */
/** onde acaba o texto à mão, para a seta nascer logo depois dele */
export const fimDe = (x, s, tam) => x + largura(s.trim().replace(/\.$/, ''), tam);
export const aoLado = ([um, dois], { x, y, a = 'start', cor = '', seta, t1 = LETRA, t2 = t1 * MAIOR, salta = t2 * ENTRELINHA, depois = false }) => {
  let r = '';
  if (seta && (depois ? dois : um).op > 0.01) {
    const p = 1 - (1 - lim((depois ? dois : um).op)) ** 2, [A, B, C] = seta, q = (t) => [0, 1].map((i) => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * B[i] + t * t * C[i]), P = Array.from({ length: 13 }, (_, i) => q(p * i / 12)), g = Math.atan2(P[12][1] - P[10][1], P[12][0] - P[10][0]), f = (d) => `${n(P[12][0] - 10 * Math.cos(g + d))} ${n(P[12][1] - 10 * Math.sin(g + d))}`;
    const gr = t1 < LETRA - 1 ? ` style="stroke-width:${n(Math.max(1.6, t1 * 0.085))}"` : ''; // letra menor, seta mais fina
    r = `<path class="f-traco"${gr} d="M${P.map((v) => v.map(n).join(' ')).join('L')}"/>` + (p > 0.6 ? `<path class="f-traco"${gr} d="M${f(0.55)}L${P[12].map(n).join(' ')}L${f(-0.55)}"/>` : '');
  }
  return r + op(letra('f-mao f-nota', x, y, um.t, t1, a), um.op) + op(letra(`f-mao${cor && ' t-f'} f-nota${cor && ' t-' + cor}`, x, y + salta, dois.t, t2, a), dois.op);
};

/** a largura de cada letra à mão (milésimos do tamanho), as mesmas de testes/letras-figura.json; o teste da frase confere as duas */
const LARGURAS = { 178: 'l', 187: 'í·', 196: 'i', 198: ',.:;', 210: '!', 213: 'j', 242: ' ', 267: '“”', 283: '°', 300: 'f', 315: 'zJ', 320: '¹²³', 325: 'éê', 330: '()/', 331: 'tv', 334: 'e', 341: 'y', 343: 'x', 350: 's', 353: 'óôõ', 355: 'ç', 360: 'r', 362: 'o', 364: 'cg', 370: 'uú', 374: 'k?', 377: 'q', 378: 'p', 400: 'Í', 402: 'd', 409: 'I', 434: '5', 437: 'áàâã', 438: '9', 444: 'b', 446: '7a−+=×‹›', 450: '012348', 458: 'T', 459: 'n', 466: 'F', 468: 'P', 471: '6', 473: 'h', 477: 'C', 482: 'UÚÇ', 490: 'V', 492: 'Q', 494: 'G', 495: 'S', 496: 'ÓÔÕ', 502: 'ÁÂÃ', 504: 'Y', 505: 'O', 508: 'K', 511: 'A', 517: 'w', 522: 'Z', 523: 'B', 524: 'X', 534: 'E', 544: 'R', 546: 'L', 548: 'ÉÊ', 569: 'm', 574: 'H', 587: 'D', 600: '%', 619: 'N', 717: 'π', 720: 'W', 729: 'M' }, LARG = Object.fromEntries(Object.entries(LARGURAS).flatMap(([w, s]) => [...s].map((c) => [c, w / 1000])));
export const largura = (s, tam) => [...s].reduce((a, c) => a + (LARG[c] ?? 0.45), 0) * tam;
/**
 * A frase em linhas, cada uma com os pedaços que entram cada um na sua hora (`linhas` = listas de { t, op }). A 1ª linha tem o tamanho t1 e a
 * cor da tinta; as outras, t2 e a cor `cor`. A seta nasce 10 px depois da 1ª linha (ou antes dela, com `lado: 'esq'`) e vai até `alvo`; `meio` = por onde ela passa. `junto`: a 2ª linha
 * continua na 1ª (quando a folha é baixa e larga).
 */
export const emLinhas = (linhas, { x, y, cor = '', alvo, meio, lado = 'dir', t1 = LETRA, t2 = t1 * MAIOR, salta = t2 * ENTRELINHA, some = 1, junto = false }) => {
  const um = linhas[0], larg = largura(um.map((p) => p.t).join('').trim().replace(/\.$/, ''), t1), todo = junto ? larg + largura(' ' + linhas[1].map((p) => p.t).join('').trim().replace(/\.$/, ''), t2) : larg, A = lado === 'dir' ? [x + todo + 10, y - 8] : [x - 9, y - 8];
  const seta = alvo && aoLado([{ t: '', op: um[0].op * some }, { t: '', op: 0 }], { x, y, seta: [A, meio || [(A[0] + alvo[0]) / 2, A[1]], alvo] });
  return (seta || '') + linhas.map((l, i) => { let fim = junto && i ? x + larg + largura(' ', t2) : x; const tam = i ? t2 : t1; return l.map((p, j) => { const s = j ? p.t : p.t.trimStart(), x0 = fim + (s.startsWith(' ') ? largura(' ', tam) : 0); fim += largura(s, tam); return op(letra(`f-mao${i && cor ? ' t-f' : ''} f-nota${i && cor ? ' t-' + cor : ''}`, x0, junto ? y : y + i * salta, s, tam), p.op); }).join(''); }).join('');
};
