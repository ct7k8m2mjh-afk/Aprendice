import { describe, expect, it } from 'vitest';
import { erroEPegadinha, letrasCitadas } from '../logica/pegadinhaRepetida';

// textos do site em 30/12/2026
const bhaskara = {
  erradas: { A: '15 m não confere: o custo seria (900 + 1500) × 15 = R$ 36.000,00.',
    E: 'Você chega a n² + 9n − 486 = 0, mas troca o sinal de b na fórmula de Bhaskara: faz (9 + 45)/2 = 27. O certo é (−9 + 45)/2 = 18. O 27 é a raiz −27 sem o sinal. Profundidade negativa não serve.' },
  armadilha: 'Trocar o sinal de b na fórmula de Bhaskara: (9 + 45)/2 = 27, alternativa E. O certo é (−9 + 45)/2 = 18; a outra raiz, −27, é negativa e não serve.',
};

describe('"Por que eu errei" e "A pegadinha" uma vez só quando contam o mesmo erro (30/12/2026)', () => {
  it('quem marca a letra da pegadinha lê uma vez, com o texto mais completo', () => {
    expect(erroEPegadinha(bhaskara, 'B', 'E')).toBe(bhaskara.erradas.E);
  });
  it('quem marca outra letra, acerta ou não marca vê a pegadinha no lugar de sempre', () => {
    expect(erroEPegadinha(bhaskara, 'B', 'A')).toBeNull();
    expect(erroEPegadinha(bhaskara, 'B', 'B')).toBeNull();
    expect(erroEPegadinha(bhaskara, 'B', null)).toBeNull();
    expect(erroEPegadinha(null, 'B', 'E')).toBeNull();
  });
  it('pegadinha que fala de outra letra, ou de duas, continua separada', () => {
    const r = { erradas: { B: 'Fungus é o mesmo cordyceps, com outro nome.', C: 'Sai de usar 1 hora em vez de 30 min: 0,2 × 11000 × 0,8 = 1760 kcal, e 1760/50 = 35,2 kg.' },
      armadilha: 'Esquecer os 80%: 1 100/50 = 22 kg, a alternativa B. Usar o gás de 1 hora em vez de 30 min dobra o resultado: 35,2 kg, a alternativa C.' };
    expect(erroEPegadinha(r, 'A', 'C')).toBeNull();
  });
  it('sem letra citada, os dois blocos ficam: a semelhança sozinha juntava erros diferentes', () => {
    const r = { erradas: { D: '12 é a turma da manhã antes das transferências. Depois de saírem 2 alunos, são 10.' }, armadilha: 'Parar em 12, a turma da manhã antes das transferências.' };
    expect(erroEPegadinha(r, 'B', 'D')).toBeNull();
  });
  it('nada se perde: texto que traz algo a mais continua separado', () => {
    const r = { erradas: { D: 'A característica da eutética é a fusão a temperatura constante; falar em ebulição com temperatura aumentando não descreve a eutética.' },
      armadilha: 'Trocar eutética com azeotrópica: eutética é fusão constante; azeotrópica é ebulição constante.' };
    expect(erroEPegadinha(r, 'B', 'D')).toBeNull();
    // mat/Pbb68969f: a frase a mais é a explicação, e as palavras dela não têm peso na conta
    const q = { erradas: { B: '64,8% sai de calcular "no máximo uma" vitória: nenhuma (0,216) + exatamente uma (3 × 0,4 × 0,36 = 0,432) = 0,648.' },
      armadilha: 'Calcular "no máximo uma" vitória, nenhuma (0,216) + exatamente uma (0,432) = 0,648, leva a 64,8%, alternativa B. "Pelo menos uma" é 1 − P(nenhuma).' };
    expect(erroEPegadinha(q, 'C', 'B')).toBeNull();
  });
  it('acha as letras citadas sem confundir conta e artigo', () => {
    expect(letrasCitadas('Marcar a alternativa D, aceitando a II.')).toEqual(['D']);
    expect(letrasCitadas('o arranjo A(3,2) e a energia E = mc²')).toEqual([]);
    expect(letrasCitadas('Marcar a E porque ela fala de paz.')).toEqual(['E']);
    expect(letrasCitadas('Quem marca C (II e III) esquece a I.')).toEqual(['C']);
    expect(letrasCitadas('leva a 15 m/s, a alternativa A, e à C')).toEqual(['A', 'C']);
  });
});
