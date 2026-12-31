// Print antigo que saiu sem o texto comum ou a figura (31/12/2026): o refeito, em conteudo-fonte/prints-corrigidos/, é o que
// vai ao site; e a questão antiga só de texto cujo print saiu sem o poema aparece escrita, com o poema.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { questaoEmTexto } from '../ui/QuestaoCartao';
import type { Questao } from '../dados/tipos';

const APP = join(__dirname, '..', '..');
const FONTE = join(APP, 'conteudo-fonte');
const DEST = join(APP, 'public', 'conteudo');
const banco = (m: string): Questao[] => JSON.parse(readFileSync(join(DEST, m, 'banco.json'), 'utf-8'));

describe('prints refeitos do protótipo', () => {
  const raiz = join(FONTE, 'prints-corrigidos');
  const arquivos = readdirSync(raiz).flatMap((m) => readdirSync(join(raiz, m)).map((f) => [m, f]));
  it.each(arquivos)('%s/%s: o site mostra o print refeito, de uma questão que está no banco', (m, f) => {
    expect(readFileSync(join(DEST, m, 'prints', f)).equals(readFileSync(join(raiz, m, f)))).toBe(true);
    expect(banco(m).some((q) => q.id + '.webp' === f)).toBe(true);
  });
});

describe('questão antiga com transcrição em correcoes-enun', () => {
  it('chega ao banco com a transcrição e aparece escrita, com o poema', () => {
    let n = 0;
    for (const m of ['bio', 'qui', 'mat', 'por']) {
      const arq = join(FONTE, 'correcoes-enun', m + '.json');
      if (!existsSync(arq)) continue;
      const corr: Record<string, Partial<Questao>> = JSON.parse(readFileSync(arq, 'utf-8'));
      const b = new Map(banco(m).map((q) => [q.id, q]));
      for (const [id, c] of Object.entries(corr)) if (c.transcricao) {
        n++;
        expect(b.get(id)!.transcricao, id).toEqual(c.transcricao);
        expect(questaoEmTexto(b.get(id)!, '/x.webp'), id).toBe(true);
      }
    }
    expect(n).toBeGreaterThan(0);
    const poema = banco('por').find((q) => q.id === 'P996fe42')!.transcricao!.enun.map((p) => p.t).join('\n');
    expect(poema).toContain('Não sei se isto é amor. Procuro o teu olhar,');
    expect(poema).toContain('Que adoecia talvez de te saber doente.');
  });
});
