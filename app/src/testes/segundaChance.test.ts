import { describe, expect, it } from 'vitest';
import { dicaServe, folhaDoErro } from '../logica/segundaChance';

describe('segunda chance (proposta ideia-segunda-chance)', () => {
  it('sem dica, ou com dica que cita uma letra solta, a correção abre direto', () => {
    for (const d of [undefined, null, '', '  ', 'Compare com a alternativa B.', 'A letra "C" troca causa e efeito.', 'Releia o item (D).', 'Alternativas A e E dizem o mesmo?',
      // dicas do banco que entregavam a letra certa (revisão de 31/12/2026)
      'Teste cada alternativa; para a D, escreva o que o CO₂ faz na água.', 'Comece pela afirmação B: escreva 3 sen x + 4 cos x como uma só senoide.', 'Compare as duas alternativas quase iguais, B e C, e veja onde elas diferem.',
      'Na B, complete o quadrado de x² − 2x + 4.', 'Em A, quais algarismos podem formar produto 35?', 'Grife o INCORRETA do comando. Na C, veja se a oração principal afirma um fato.', 'Quanto vale p(1)? E D?',
      // na dúvida, também não serve: ponto, grupo químico
      'Qual é a distância do ponto A ao ponto B?', 'Conte os carbonos e veja onde está o C=O.']) expect(dicaServe(d), String(d)).toBe(false);
  });
  it('a dica comum serve: o artigo e o "e" que abrem a frase não são letra de alternativa', () => {
    for (const d of ['A tabela está na ordem dos anos. O que fazer com os números antes de procurar o meio?', 'Leia as alternativas e compare com o gráfico.', 'Procure o sinal de igual. E, antes de escolher a sigla, releia a frase.', 'O que o CO₂ faz na água? A chuva já é ácida?', 'Some DNA e RNA.']) expect(dicaServe(d), d).toBe(true);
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
