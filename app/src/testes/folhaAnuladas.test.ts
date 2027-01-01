// Decisão do dono (16/12/2026): as questões anuladas (pela banca ou pelo Aprendice) não abrem; aparecem só na folha de
// respostas e no gabarito do simulado, com "Anulada" no lugar do número. O número de cada questão conta as anuladas.
import { describe, expect, it } from 'vitest';
import { anuladasDaProva, casasDaFolha, posDoItem } from '../logica/simulados';

const prova = {
  questoes: [
    { id: 'a', n: 1, gab: 'A' }, { id: 'b', n: 2, gab: 'B' }, { id: 'x', n: 3, gab: null },
    { id: 'c', n: 5, gab: 'C' }, { id: 'd', n: 7, gab: 'D' },
  ],
  fora: { anuladas: [4], anuladas_aprendice: [6, 8], indisponiveis: [9] },
} as never;
const itens = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];

describe('folha do simulado com as anuladas', () => {
  it('junta as anuladas da banca (sem gabarito ou em fora.anuladas) e as do Aprendice; a indisponível não entra', () => {
    expect(anuladasDaProva(prova)).toEqual([3, 4, 6, 8]);
  });

  it('põe cada anulada no lugar dela e numera contando as anuladas', () => {
    const casas = casasDaFolha(itens, prova, 'prova:p1');
    expect(casas.map((c) => (c.anulada ? 'Anulada' : String(c.pos)))).toEqual(['1', '2', 'Anulada', 'Anulada', '5', 'Anulada', '7', 'Anulada']);
    expect(posDoItem(casas, 2)).toBe(5);
    expect(posDoItem(casas, 3)).toBe(7);
  });

  it('simulado por conteúdo (sem prova) fica como antes', () => {
    const casas = casasDaFolha(itens, null, 'conteudo:qui:Q01.1:10');
    expect(casas.map((c) => c.pos)).toEqual([1, 2, 3, 4]);
    expect(casas.some((c) => c.anulada)).toBe(false);
  });

  it('num dia do ENEM só entram as anuladas entre a primeira e a última questão do dia', () => {
    const casas = casasDaFolha([{ id: 'a' }, { id: 'b' }, { id: 'c' }], prova, 'prova:enem:d1');
    expect(casas.filter((c) => c.anulada)).toHaveLength(2);
  });
});
