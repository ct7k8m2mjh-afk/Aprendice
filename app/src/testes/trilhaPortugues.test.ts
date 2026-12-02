// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ResolucaoView } from '../ui/Resolucao';
import type { Questao, Resolucao } from '../dados/tipos';

// Modelo da resolução de Português aprovado pelo dono (02/12/2026): trilha numerada, cartão da prova com a etiqueta
// de onde ela está, raciocínio em texto e palavras/contexto numa caixa azul separada.
const q = { id: 'x', escola: 'ENEM', ano: '2023', n: 18, gab: 'B', modulo: 'P01', sub: 'P01.1', conceito: '', url: '#', origem: 'prova' } as unknown as Questao;
const r = {
  resposta: 'Alternativa B — excesso de informação',
  passos: [
    { faz: 'Leia o comando', conta: '“têm em comum”', porque: 'A resposta vale nos dois textos.' },
    { faz: 'Texto I', conta: '“O sol nas bancas de revista”', onde: 'Texto I · verso 1', porque: 'Muita informação.', notas: [['Banca de revista', 'onde se compravam jornais.']] },
  ],
} as unknown as Resolucao;
const dom = (html: string) => new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');

describe('resolução de Português no modelo da trilha', () => {
  it('passos numa trilha, prova com etiqueta e nota separada', () => {
    const d = dom(renderToStaticMarkup(createElement(ResolucaoView, { q, r, marcada: 'A', materia: 'por' })));
    expect(d.querySelectorAll('.cor-trilha > li')).toHaveLength(2);
    expect(d.querySelector('.cor-prova-onde')?.textContent).toBe('Texto I · verso 1');
    expect(d.querySelector('.cor-nota')?.textContent).toContain('Banca de revista:');
    expect([...d.querySelectorAll('.cor-tit')].map((x) => x.textContent)).toContain('Refaça a questão em 2 passos');
  });
  it('as outras matérias de texto continuam como estavam', () => {
    const d = dom(renderToStaticMarkup(createElement(ResolucaoView, { q, r, marcada: 'A', materia: 'his' })));
    expect(d.querySelector('.cor-trilha')).toBeNull();
    expect(d.querySelectorAll('.cor-passos li')).toHaveLength(2);
  });
});
