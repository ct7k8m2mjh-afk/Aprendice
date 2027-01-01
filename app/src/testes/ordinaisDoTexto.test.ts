import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/** O PDF da prova perde o º e o ª: "(3.o parágrafo)", "(1o verso)", "(2.0 parágrafo)". Até 01/01/2027, 28 questões antigas de
 *  Português mostravam isso em "Ver em texto". O conversor acerta (ordinais, em scripts/converte.py). */
const RUIM = /\b\d{1,2}(?:\.?[oa]|\.0)\s(?:parágrafo|verso|estrofe|quadrinho|quadro|período|linha)s?\b/;

describe('ordinais no texto das questões antigas', () => {
  for (const m of ['bio', 'qui', 'mat', 'por']) {
    const arq = resolve(__dirname, `../../public/conteudo/${m}/banco.json`);
    it.runIf(existsSync(arq))(`${m}: nenhum "3o parágrafo" no enunciado nem nas alternativas`, () => {
      const d = JSON.parse(readFileSync(arq, 'utf8')) as { id: string; enun?: string; alts?: Record<string, string> }[] | { banco: never };
      const ruins = (Array.isArray(d) ? d : (d.banco as never[])).filter((q: { enun?: string; alts?: Record<string, string> }) => RUIM.test([q.enun || '', ...Object.values(q.alts || {})].join('\n')));
      expect(ruins.map((q: { id: string }) => q.id)).toEqual([]);
    });
  }
});
