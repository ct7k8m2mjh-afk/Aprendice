// ENEM por dia (proposta 3, aprovada pelo dono em 02/12/2026): o simulado do ENEM pode ser o 1º dia (Linguagens e
// Ciências Humanas), o 2º dia (Ciências da Natureza e Matemática) ou a prova inteira, com o tempo oficial de cada parte.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ProvaCompleta } from '../dados/provasCompletas';
import { diaDaQuestao, planoDaProva } from '../logica/simulados';

const PUB = join(__dirname, '..', '..', 'public', 'conteudo', 'provas');
const ler = <T,>(p: string): T => JSON.parse(readFileSync(p, 'utf-8')) as T;
const montado = existsSync(join(PUB, 'indice.json'));

describe.skipIf(!montado)('ENEM por dia', () => {
  const enems = ler<{ id: string; catalogoId: string }[]>(join(PUB, 'indice.json')).filter((x) => x.catalogoId === 'enem');

  it('as duas partes somam a prova inteira, sem repetir questão, cada uma no caderno do seu dia', () => {
    expect(enems.length).toBeGreaterThan(0);
    for (const { id } of enems) {
      const p = ler<ProvaCompleta>(join(PUB, id, 'prova.json'));
      const d1 = planoDaProva(p, 'd1'), d2 = planoDaProva(p, 'd2'), tudo = planoDaProva(p, 'inteira');
      expect(d1.itens.length + d2.itens.length).toBe(tudo.itens.length);
      expect(new Set([...d1.itens, ...d2.itens].map((x) => x.id)).size).toBe(tudo.itens.length);
      for (const q of p.questoes) if (q.caderno) expect(q.caderno.startsWith(diaDaQuestao(q)! + '-'), `${id} q${q.n}`).toBe(true);
      expect(d1.sid).toBe(`prova:${id}:d1`);
      expect(tudo.sid).toBe(`prova:${id}`); // a prova inteira mantém o sid: simulados começados antes continuam
      expect(d1.titulo).toBe(`${p.titulo} · 1º dia`);
      expect(d2.titulo).toBe(`${p.titulo} · 2º dia`);
      expect(tudo.titulo).toBe(p.titulo);
      expect([d1.limiteSeg, d2.limiteSeg, tudo.limiteSeg]).toEqual([19800, 18000, 37800]);
    }
  });

  it('ENEM 2024: 90 questões no 1º dia e 89 no 2º (contagem do banco)', () => {
    const p = ler<ProvaCompleta>(join(PUB, 'enem-2024', 'prova.json'));
    expect(planoDaProva(p, 'd1').itens).toHaveLength(90);
    expect(planoDaProva(p, 'd2').itens).toHaveLength(89);
  });

  it('o dia sai da área; sem área conhecida, da matéria', () => {
    expect(diaDaQuestao({ area: 'Ciências da Natureza', materia: 'geo' })).toBe('d2');
    expect(diaDaQuestao({ area: 'Ciências Humanas', materia: 'por' })).toBe('d1');
    expect(diaDaQuestao({ area: 'Outra', materia: 'fs' })).toBe('d1');
    expect(diaDaQuestao({ area: 'Outra', materia: 'fis' })).toBe('d2');
  });

  it('prova que não é o ENEM ignora a parte', () => {
    const outra = ler<{ id: string; catalogoId: string }[]>(join(PUB, 'indice.json')).find((x) => x.catalogoId !== 'enem');
    if (!outra) return;
    const p = ler<ProvaCompleta>(join(PUB, outra.id, 'prova.json'));
    const pl = planoDaProva(p, 'd1');
    expect(pl.sid).toBe('prova:' + outra.id);
    expect(pl.itens).toHaveLength(p.questoes.length);
    // sem tempo de dia do ENEM: o limite só existe quando a prova está completa no ar, e aí é a duração oficial dela
    expect(pl.limiteSeg).toBe(p.duracao_horas && p.questoes.length === p.total_oficial ? p.duracao_horas * 3600 : undefined);
  });
});
