// Número da questão no print (dono, 07/12/2026: só aparece na prova inteira). Achado em 31/12/2026: 224 prints, quase todos do protótipo, nunca
// tinham passado pelo mapa numero-print.json, e o número aparecia no meio. Daqui em diante, print que entra sem passar pelo mapa não passa no teste.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Questao } from '../dados/tipos';

const DEST = join(__dirname, '..', '..', 'public', 'conteudo');
const MATERIAS = ['bio', 'qui', 'mat', 'por', 'fis', 'geo', 'his', 'fs', 'ing'];

/** vistos a olho: o print não traz número nenhum */
const SEM_NUMERO = new Set(['Pe9ee0e1', 'Pf2fba16', 'P00898a3', 'P0d5c067', 'P94475b9', 'Pe1879a7', 'P113600a', 'Pa8482f6', 'Pf2653f4', 'P2e9de75', // São Camilo, do portal
  'Pac7567d4', 'P6f0116f2', 'Pf95343fa', 'Pf811f664', 'Pef43343b', 'P4c8599a8', 'P2484bfc9']); // UEL, UFSM e Unitins

describe.skipIf(!existsSync(join(DEST, 'por', 'banco.json')))('número da questão no print', () => {
  const qs = MATERIAS.flatMap((m) => (JSON.parse(readFileSync(join(DEST, m, 'banco.json'), 'utf-8')) as Questao[]).map((q) => ({ m, q })));
  it('toda questão que aparece como imagem passou pelo mapa, ou foi vista sem número (docs/provas/numero-no-print.md)', () => {
    const fora = qs.filter(({ q }) => !q.transcricao && !q.pendente && !q.anuladaAprendice && !q.np && !SEM_NUMERO.has(q.id));
    expect(fora.map(({ m, q }) => `${m} ${q.id} (${q.escola} ${q.ano}, nº ${q.n})`)).toEqual([]);
  });
  it('o número no meio do print do caderno fica coberto, com a faixa inteira', () => {
    const np = qs.find(({ q }) => q.id === 'Pbe4a169')!.q.np!;
    expect(np.m![1]).toBeLessThan(0.7547); // "QUESTÃO 11", de 0,7547 a 0,7825 da altura no print do caderno original (01/01/2027)
    expect(np.m![3]).toBeGreaterThan(0.7825);
    expect(np.m![0]).toBeLessThan(0.02);
    expect(np.m![2]).toBeGreaterThan(0.98);
  });
});
