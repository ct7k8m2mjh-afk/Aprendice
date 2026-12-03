import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Acentos soltos da camada de texto do PDF (coordenação, 03/12/2026): "card´ıaca", "tradic¸˜ao", "contˆem", "ﬁ" e o hífen
 * invisível de fim de linha aparecem quebrados na tela. scripts/acentos_pdf.py junta o acento à letra; aqui se garante
 * que nenhuma prova volta a entrar com eles.
 */
const PROVAS = join(__dirname, '..', '..', 'conteudo-fonte', 'provas');
// (e o resto do cabeçalho "(URCA/2027.1)" no começo da transcrição: "**/2027.1) Em 1974...")
const SOLTO = /´[aeiouıAEIOU]|`[aA]|˜[aoAOnN]|¨[aeiouAEIOU]|c¸|¸c|[\uFB00-\uFB06]|\u00AD|"t": "(?:\*\*)?\/\d{4}\.\d\)/;

describe.skipIf(!existsSync(PROVAS))('texto das provas sem acento solto', () => {
  it('nenhum arquivo das provas tem acento separado da letra, ligadura ou hífen invisível', () => {
    const ruins: string[] = [];
    for (const p of readdirSync(PROVAS)) {
      const pasta = join(PROVAS, p);
      let arqs: string[] = [];
      try { arqs = readdirSync(pasta).filter((f) => f.endsWith('.json')); } catch { continue; }
      for (const f of arqs) {
        const m = readFileSync(join(pasta, f), 'utf-8').match(SOLTO);
        if (m) ruins.push(`${p}/${f}: ${JSON.stringify(m[0])}`);
      }
    }
    expect(ruins).toEqual([]);
  });
});
