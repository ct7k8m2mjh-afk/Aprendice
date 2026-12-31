import { describe, expect, it } from 'vitest';
import { dicaServe, folhaDoErro } from '../logica/segundaChance';

describe('segunda chance (proposta ideia-segunda-chance)', () => {
  it('sem dica, ou com dica que cita a letra de uma alternativa, a correção abre direto', () => {
    for (const d of [undefined, null, '', '  ', 'Compare com a alternativa B.', 'A letra "C" troca causa e efeito.', 'Releia o item (D).', 'Alternativas A e E dizem o mesmo?']) expect(dicaServe(d), String(d)).toBe(false);
  });
  it('a dica comum serve, mesmo falando do ponto B ou das alternativas em geral', () => {
    for (const d of ['A tabela está na ordem dos anos. O que fazer com os números antes de procurar o meio?', 'Qual é a distância do ponto A ao ponto B?', 'Leia as alternativas e compare com o gráfico.', 'Na opção = o que muda?']) expect(dicaServe(d), d).toBe(true);
  });
  it('a folha da questão 148 é a conta de quem marca A, sem a resposta: a conta está certa, a fila está fora de ordem', () => {
    const f = folhaDoErro('P7f8a7b01', 'A')!, n = f.fila.map(Number);
    expect(n.slice(f.pegou[0], f.pegou[1] + 1)).toEqual([11, 11]);
    expect((11 + 11) / 2).toBe(Number(f.da));
    expect(f.erro).toBe('fila');
    expect(n).not.toEqual([...n].sort((a, b) => a - b));
    const o = [...n].sort((a, b) => a - b); expect((o[5] + o[6]) / 2).toBe(15.5); expect(JSON.stringify(f)).not.toMatch(/15,5|15\.5/);
    for (const l of ['B', 'C', 'D', 'E'] as const) expect(folhaDoErro('P7f8a7b01', l)).toBeUndefined();
  });
});
