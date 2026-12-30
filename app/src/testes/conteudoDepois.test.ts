import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const fonte = (f: string) => readFileSync(`src/telas/${f}`, 'utf8');

describe('na questão e no Treino geral, tema e conteúdo só aparecem depois da resposta (30/12/2026)', () => {
  // no simulado, o tema e o conteúdo no topo são escolha do dono ("forma A", 27/11/2026) e continuam como estavam
  it('as duas telas de responder condicionam o nome do conteúdo à resposta', () => {
    expect(fonte('Treino.tsx')).toContain('depois={revelado && sub && ');
    const q = fonte('Questao.tsx');
    expect(q).toContain('depois={<>{revelado && sub && ');
    expect(q).toContain("<TopoTexto nome={revelado ? cap(");
  });
});
