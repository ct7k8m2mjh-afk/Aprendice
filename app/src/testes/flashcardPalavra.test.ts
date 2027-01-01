// A palavra certa do cartão de flashcard: cada palavra num trecho que não quebra (nem no hífen), a fração empilhada do
// site inteira, e o tamanho vindo da LARGURA medida (não do número de letras): preenche a largura até o teto
// (100 × --fk), e várias palavras pequenas demais numa linha vão para 2 linhas.
import { describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { ajustaPalavra, PalavraCerta } from '../ui/Cartoes';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function monta(texto: string, grafia?: Parameters<typeof PalavraCerta>[0]['grafia']) {
  const p = document.createElement('p');
  const raiz = createRoot(p);
  act(() => raiz.render(createElement('span', { className: 'fcard-pal-in' }, createElement(PalavraCerta, { texto, grafia }))));
  return { p, fim: () => act(() => raiz.unmount()) };
}

describe('palavra certa em trechos que não quebram', () => {
  it('várias palavras: um .fcard-w por palavra; "sódio-potássio" fica inteiro; o texto não muda', () => {
    const { p, fim } = monta('Bomba de sódio-potássio');
    expect(p.textContent).toBe('Bomba de sódio-potássio');
    expect([...p.querySelectorAll('.fcard-w')].map((x) => x.textContent)).toEqual(['Bomba', 'de', 'sódio-potássio']);
    fim();
  });
  it('com a marca da grafia, a letra marcada no tom da matéria fica dentro da palavra dela', () => {
    const { p, fim } = monta('Ácido sulfúrico', { certa: 'Ácido sulfúrico', digitada: 'acido sulfurico', tipos: ['acento'], marcas: [{ i: 0, n: 1, tipo: 'acento' }, { i: 10, n: 1, tipo: 'acento' }], aviso: 'Faltou o acento.' });
    expect(p.textContent).toBe('Ácido sulfúrico');
    const ws = [...p.querySelectorAll('.fcard-w')];
    expect(ws.map((x) => x.textContent)).toEqual(['Ácido', 'sulfúrico']);
    expect(ws.map((x) => x.querySelector('.fcard-gm')?.textContent)).toEqual(['Á', 'ú']);
    fim();
  });
  it('fração ("10/3 h"): a fração empilhada do site, inteira num trecho só', () => {
    const { p, fim } = monta('10/3 h');
    expect(p.querySelectorAll('.fcard-w')).toHaveLength(1);
    expect(p.querySelector('.frac .frac-n')?.textContent).toBe('10');
    expect(p.querySelector('.frac .frac-d')?.textContent).toBe('3');
    fim();
  });
});

/** simula a medida: cada letra tem 0,55 em; o espaço, 0,25 em (a fonte de medida é 100 px) */
function mede(p: HTMLElement, largura: number) {
  Object.defineProperty(p, 'clientWidth', { configurable: true, get: () => largura });
  const fs = () => parseFloat(p.style.fontSize) || 100;
  const em = (t: string) => [...t].reduce((s, c) => s + (c === ' ' ? 0.25 : 0.55), 0);
  p.querySelectorAll<HTMLElement>('.fcard-w, .fcard-pal-in').forEach((w) => {
    Object.defineProperty(w, 'offsetWidth', { configurable: true, get: () => em(w.textContent || '') * fs() });
  });
}

describe('tamanho da palavra certa pela largura medida', () => {
  const ajusta = (texto: string, largura: number, fk = 1.2) => {
    const { p, fim } = monta(texto);
    p.style.setProperty('--fk', String(fk));
    document.body.appendChild(p);
    mede(p, largura);
    ajustaPalavra(p);
    const r = { px: parseFloat(p.style.fontSize), duas: p.classList.contains('fcard-pal-2') };
    p.remove(); fim();
    return r;
  };
  it('palavra curta: o teto aprovado (120 px em 1440, 106 em 1280)', () => {
    expect(ajusta('Auxina', 1046).px).toBe(120);
    expect(ajusta('Auxina', 922, 1.06).px).toBeCloseTo(106, 0);
  });
  it('sem salto entre 23 e 25 letras: o tamanho cai aos poucos com a largura do texto', () => {
    const a = ajusta('Bomba de sódio-potássio', 1046).px;
    const b = ajusta('Aceptor final de elétrons', 1046).px;
    expect(a).toBeLessThan(120);
    expect(b).toBeLessThan(a);
    expect(b / a).toBeGreaterThan(0.85);
  });
  it('várias palavras pequenas demais numa linha vão para 2 linhas, maiores', () => {
    const r = ajusta('Declaração dos Direitos do Homem e do Cidadão', 1046);
    expect(r.duas).toBe(true);
    expect(r.px).toBeLessThanOrEqual(56 * 1.2);
    expect(ajusta('Retículo endoplasmático liso', 1046).duas).toBe(false);
  });
  it('uma palavra só nunca vai para 2 linhas', () => {
    expect(ajusta('Pneumoultramicroscopicossilicovulcanoconiose', 1046).duas).toBe(false);
  });
});
