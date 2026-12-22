/**
 * FICHÁRIO (montagem no site, 22/12/2026): o que o texto da folha e a conta dos pontos ganham antes de ir para a pauta. As
 * palavras nunca mudam. A distribuição das linhas é medida na tela e se confere no navegador, não aqui.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { textoPuro, type Licao } from '../logica/revisaoLivro';
import type { RevisaoGeral } from '../logica/revisaoGeral';
import { Mat, PontoFrase } from '../ui/revisao-livro/fichario/pecas';
import { htmlLicao } from '../ui/revisao-livro/fichario/texto';

const RAIZ = resolve(__dirname, '../../..');
const ler = <T,>(p: string): T => JSON.parse(readFileSync(join(RAIZ, p), 'utf-8'));
const M104 = ler<Licao>('docs/revisao/mat/licoes/M10.4.json');
const geral = ler<RevisaoGeral>('docs/revisao/mat/geral.json');
const mat = (t: string) => renderToStaticMarkup(createElement(Mat, { t }));
/** o texto do HTML, sem as marcas */
const texto = (h: string) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent || ''; };

describe('texto da lição na pauta (fichario/texto.tsx)', () => {
  it('nenhum parágrafo muda de palavras: as posições do marca-texto continuam valendo', () => {
    for (const b of M104.blocos) for (const t of [...b.texto, b.guarde, b.pergunta]) expect(texto(htmlLicao(t)).replace(/\u2009/g, '\u202F')).toBe(textoPuro(t).replace(/\u2009/g, '\u202F'));
  });
  it('a conta não se parte, também quando vem um ponto e vírgula logo depois dela', () => {
    expect(htmlLicao('no 2.º, θ = 180° − α; no 3.º')).toContain('<span class="lv-xp"><span class="lv-xc">θ</span> <span class="lv-xc">= 180° − α</span></span>;');
    // a letra de um sinal escrito em HTML não é uma letra da conta
    expect(texto(htmlLicao('0 ≤ x < 2π'))).toBe('0 ≤ x < 2π');
    expect(htmlLicao('a < b')).toContain('&lt;');
  });
  it('o número do passo no meio do parágrafo vai junto da primeira palavra', () => {
    expect(htmlLicao('Exemplo. **1)** Sem o sinal, procure.')).toContain('<span class="lv-nw"><b>1)</b> Sem</span> o sinal');
  });
  it('"≈" sai desenhado; com um espaço de cada lado, só o de antes aparece', () => {
    expect(htmlLicao('π ≈ 3,14')).toContain('class="lv-aprox lv-entre"');
    expect(htmlLicao('(≈ é aproximadamente)')).toContain('class="lv-aprox"');
  });
});

describe('a conta dos pontos do tópico, à mão (fichario/pecas.tsx, Mat)', () => {
  it('o traço de cima é desenhado: a letra à mão não tem o acento U+0305', () => {
    const h = mat('racional: $0{,}\\overline{3}=\\frac{1}{3}$');
    expect(h).toContain('0,<span class="lv-sobre">3</span>');
    expect(mat('$\\overline{A\\cup B}$')).toMatch(/<span class="lv-sobre lv-alto">A ?∪ ?B<\/span>/);
    // nenhum ponto da revisão geral leva o acento para a tela (só o texto do leitor de tela, no aria-label)
    for (const t of geral.topicos) for (const p of [...t.pontos, t.pegadinha]) expect(texto(mat(p)), t.id).not.toContain('\u0305');
  });
  it('o índice da raiz vai pequeno em cima do sinal, nunca escrito entre colchetes', () => {
    expect(mat('$\\sqrt[n]{a}$')).toMatch(/<sup>n<\/sup><span class="fm-raiz">/);
    for (const t of geral.topicos) for (const p of [...t.pontos, t.pegadinha]) if (p.includes('\\sqrt[')) expect(texto(mat(p)), t.id).not.toMatch(/√\[/);
  });
  it('a letra inclinada não encosta na palavra que vem depois do espaço, e encosta na pontuação', () => {
    expect(mat('todo $x$ de A')).toContain('fm-em-linha lv-solta');
    expect(mat('monte $x$; depois')).not.toContain('lv-solta');
  });
  it('o "−" entre dois termos ganha respiro; o sinal de um número só, não', () => {
    expect(mat('$a-b$').match(/fm-esp e2/g)).toHaveLength(2);
    expect(mat('$-b$')).not.toContain('fm-esp e2');
    expect(mat('$1-\\text{sen}^2 a$').match(/fm-esp e2/g)).toHaveLength(2);
  });
  it('a conta fica ao lado da frase só quando a frase não traz outra conta', () => {
    const p = (t: string) => renderToStaticMarkup(createElement(PontoFrase, { p: t }));
    expect(p('$\\frac{a}{b}$: some com denominador comum')).toContain('lv-pt-mf lv-cola');
    expect(p('$a^2=b^2+c^2$ no triângulo')).toMatch(/class="lv-pt-mf"/);
    expect(p('$n(A)$; com três: $+n(B)$ e menos')).not.toContain('lv-pt-mf');
  });
});
