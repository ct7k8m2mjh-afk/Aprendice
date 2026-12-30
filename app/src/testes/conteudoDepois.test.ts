import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CabQuestaoSim } from '../telas/SimuladoExec';

const fonte = (f: string) => readFileSync(new URL(`../telas/${f}`, import.meta.url), 'utf8');

describe('tema e conteúdo só aparecem depois da resposta (30/12/2026)', () => {
  it('no simulado, sem o nome, o topo mostra só o número e a matéria', () => {
    const h = renderToStaticMarkup(createElement(CabQuestaoSim, { n: 7, grupo: 'Português', nome: null }));
    expect(h.replace(/<[^>]+>/g, '')).toBe('7Português');
  });
  it('as três telas de responder condicionam o nome do conteúdo à resposta', () => {
    expect(fonte('SimuladoExec.tsx')).toContain('nome={revelado ? nomeConteudoDoItem(');
    expect(fonte('Treino.tsx')).toContain('depois={revelado && sub && ');
    const q = fonte('Questao.tsx');
    expect(q).toContain('depois={<>{revelado && sub && ');
    expect(q).toContain("<TopoTexto nome={revelado ? cap(");
  });
});
