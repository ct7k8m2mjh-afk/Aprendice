import { describe, expect, it } from 'vitest';
import { tituloDaBarra } from '../logica/simulados';

// título curto na barra do simulado de um conteúdo só (Sim do dono, 07/12/2026)
describe('tituloDaBarra', () => {
  it('simulado de um conteúdo vira "Simulado de <matéria>: 1 conteúdo"', () => {
    expect(tituloDaBarra({ sid: 'conteudo:bio:B05.6', titulo: 'Simulado de Biotecnologia: PCR, eletroforese, DNA recombinante, transgênicos, CRISPR e clonagem' }))
      .toBe('Simulado de Biologia: 1 conteúdo');
  });
  it('refazer erradas de um conteúdo mantém o prefixo', () => {
    expect(tituloDaBarra({ sid: 'conteudo:bio:B05.6|refazer:123', titulo: 'Refazer erradas · Simulado de Biotecnologia: PCR' }))
      .toBe('Refazer erradas · Simulado de Biologia: 1 conteúdo');
  });
  it('vários conteúdos e prova inteira ficam com o título de sempre', () => {
    expect(tituloDaBarra({ sid: 'conteudo:fs:S01.1,S01.2,S01.3', titulo: 'Simulado de Filosofia e Sociologia: 3 conteúdos' })).toBe('Simulado de Filosofia e Sociologia: 3 conteúdos');
    expect(tituloDaBarra({ sid: 'prova:uerj-2025-1', titulo: 'UERJ 2025 – 1º Exame de Qualificação' })).toBe('UERJ 2025 – 1º Exame de Qualificação');
  });
});
