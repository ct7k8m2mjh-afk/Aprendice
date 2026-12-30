/** Questão mostrada em texto leva as alternativas escritas em TODAS as telas (defeito de 30/12/2026: no Treino geral sobravam só os botões A a E). */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const telas = ['Questao', 'Treino', 'SimuladoExec', 'RevisaoSlides'].map((t) => [t, readFileSync(`src/telas/${t}.tsx`, 'utf8')] as const);
describe('questão em texto', () => {
  it.each(telas)('%s não decide mostrarTexto só pela falta do print: a transcrição também conta', (_, s) => {
    expect(s).toMatch(/mostrarTexto=/);
    expect(s).not.toMatch(/(mostrarTexto|fonteEmBaixo)=\{!urlPrint\(m, q\.id\)\}/);
  });
});
