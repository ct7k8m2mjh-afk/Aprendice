// O que vale só depois de confirmar, e as teclas das alternativas, iguais nas três telas (revisores de fora, 30/12/2026)
import { describe, expect, it } from 'vitest';
import { letraDaTecla } from '../logica/teclas';
import { viuCorrecao } from '../telas/SimuladoExec';
import { comecaResposta } from '../ui/Resolucao';

describe('confirmar', () => {
  it('no simulado com resolução após cada resposta, marcar não é confirmar: a folha só mostra certo ou errado depois', () => {
    const novo = { iniciadoEm: Date.UTC(2027, 0, 5) }, antigo = { iniciadoEm: Date.UTC(2026, 10, 1) };
    expect([viuCorrecao(novo, undefined), viuCorrecao(novo, { letra: 'A', seg: 3 }), viuCorrecao(novo, { letra: 'A', seg: 3, vista: true })]).toEqual([false, false, true]);
    // começado antes de a confirmação ser guardada: o que já estava respondido continua respondido
    expect(viuCorrecao(antigo, { letra: 'A', seg: 3 })).toBe(true);
  });
  it('A a E e 1 a 5 marcam a alternativa; as outras teclas, não', () => {
    expect(['a', 'E', '1', '5', '6', '0', 'f', 'Enter', 'ArrowLeft', ''].map(letraDaTecla)).toEqual(['A', 'E', 'A', 'E', undefined, undefined, undefined, undefined, undefined, undefined]);
  });
  it('a resposta grande começa com maiúscula, menos quando é fórmula escrita com letras', () => {
    expect(['xyz = x − y − z', 'glu – cys – gly.', 'tiverem a mesma frequência.', 'a mesma massa', 'sen x', 'área = 12'].map(comecaResposta)).toEqual(['xyz = x − y − z', 'glu – cys – gly.', 'Tiverem a mesma frequência.', 'A mesma massa', 'sen x', 'Área = 12']);
  });
});
