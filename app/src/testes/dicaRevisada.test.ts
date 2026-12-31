// 31/12/2026: a dica refeita na super revisão tem de chegar ao aluno. Na questão antiga a dica fica no banco, e o site mostra
// essa antes da que está na resolução; por isso o converte.py leva ao banco a dica de correcoes-res/<m>.json. Sem isso, 115
// dicas revisadas não apareciam. A dica escrita em correcoes-enun/<m>.json continua valendo mais que as duas.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const APP = join(__dirname, '..', '..');
const PUB = join(APP, 'public', 'conteudo');
type Dica = { pista?: string };
const ler = <T,>(p: string): T => JSON.parse(readFileSync(p, 'utf-8')) as T;
const seHouver = (p: string) => (existsSync(p) ? ler<Record<string, Dica>>(p) : {});
const montado = existsSync(join(PUB, 'fs', 'banco.json'));

describe.skipIf(!montado)('dica revisada', () => {
  it.each(['bio', 'qui', 'mat', 'por'])('%s: a questão antiga mostra a dica da super revisão', (m) => {
    const res = seHouver(join(APP, 'conteudo-fonte', 'correcoes-res', `${m}.json`));
    const enun = seHouver(join(APP, 'conteudo-fonte', 'correcoes-enun', `${m}.json`));
    for (const q of ler<({ id: string } & Dica)[]>(join(PUB, m, 'banco.json'))) {
      const certa = enun[q.id]?.pista ?? res[q.id]?.pista;
      if (q.pista && certa) expect(q.pista, q.id).toBe(certa);
    }
  });
});
