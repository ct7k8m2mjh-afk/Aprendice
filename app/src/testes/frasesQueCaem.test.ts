// A frase que o slide manda completar de memória é o que a prova cobra (dono, 31/12/2026: "esta pergunta nunca cairia em
// vestibulares"; princípio 4). Toda frase nova ou mudada precisa de uma questão real do mesmo conteúdo que a justifique,
// em docs/revisao/<m>/justificativas.json, uma lista por conteúdo:
//   "<conteúdo>": [ { "frase": "...", "questoes": ["P..."], "porque": "...", "fonte": "Título — URL" (só na frase nova) },
//                   { "frase": "...", "nao_cai": "motivo" } ]     slide inteiro fora do que cai, à espera de decisão
// As matérias ainda não revistas têm as frases de 31/12/2026 em docs/revisao/frases-sem-justificativa.json: essa lista só
// pode diminuir. Prende pela frase, não pela posição do slide: mudar a ordem ou pôr um slide no meio não quebra nada.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { frasesPedidas } from '../../scripts/frasesPedidas';
import { lacuna } from '../logica/cicloRevisao';

const RAIZ = join(__dirname, '..', '..', '..');
const PASTA = join(RAIZ, 'docs', 'revisao');
const ler = (p: string) => JSON.parse(readFileSync(p, 'utf-8'));
type Justificativa = { frase: string; questoes?: string[]; porque?: string; fonte?: string; nao_cai?: string };

/** Matérias com todas as frases lidas: nelas não se aceita frase da lista antiga. */
const PRONTAS = ['bio', 'ing', 'fis', 'his', 'geo', 'fs'];
/** Conteúdo que também aceita questão de outro do mesmo tema: o tipo de frase (simple, complex) só cai em I03.10; "by and large", do slide de I02.4, está numa questão de I02.1 (coordenação, 31/12/2026); sagrado e profano, do slide de S02.2, está numa de S01.4 (leitura das 73 pistas, 01/01/2027). */
const TAMBEM: Record<string, string> = { 'I03.7': 'I03.10', 'I02.4': 'I02.1', 'S02.2': 'S01.4' };
/** Palavra que deixa a pista pela metade: "G1, S e G2 formam:". Pista que começa por "O que", "Como", "Quem"… é pergunta inteira; "A regra que a cidadania exige:" é rótulo inteiro. */
const PELA_METADE = /(?:^| )(?:a|ao|com|como|contra|de|do|da|e|em|para|por|pelo|pela|que|é|são|foi|tem|têm|faz|gera|exige|pede|expressa|retoma|formam?|leva|levam|digere|sofrem|garante|dificulta|valoriza|substituiu|dizem|serve|antecipa|desconfiava|desacreditar|obedece-se):$/;
const PERGUNTA = /^(?:(?:A|Com|Contra|De|Do|Em|No|Para|Por) )?(?:o que|quem|como|onde|quando|qual) | que /i;
const frases = frasesPedidas(PASTA);
const antigas = ler(join(PASTA, 'frases-sem-justificativa.json')) as Record<string, string[]>;
const materias = [...new Set(frases.map((f) => f.m))];
const just = Object.fromEntries(materias.map((m) => {
  const p = join(PASTA, m, 'justificativas.json');
  return [m, existsSync(p) ? ler(p) as Record<string, Justificativa[]> : {}];
}));

describe('frase pedida nos slides: só entra com questão real que a justifique', () => {
  for (const m of materias) {
    it(`${m}: toda frase tem justificativa${PRONTAS.includes(m) ? '' : ' ou é uma das antigas, sem mudança'}`, () => {
      const faltam = frases.filter((f) => f.m === m).filter((f) => {
        const j = just[m][f.sub]?.find((x) => x.frase === f.frase);
        if (j) return !(j.nao_cai || (j.questoes?.length && j.porque));
        return PRONTAS.includes(m) || !antigas[f.sub]?.includes(f.frase);
      }).map((f) => `${f.id}: ${f.frase}`);
      expect(faltam).toEqual([]);
    });
  it.skipIf(!existsSync(join(RAIZ, 'app', 'public', 'conteudo', m, 'banco.json')))(`${m}: a questão citada está no ar e é do mesmo conteúdo (ou do tema, se o conteúdo tem poucas)`, () => {
      const banco = new Map((ler(join(RAIZ, 'app', 'public', 'conteudo', m, 'banco.json')) as { id: string; sub: string; pendente?: string; retirada?: unknown }[]).map((q) => [q.id, q]));
      // conteúdo com menos de 10 questões no ar aceita questão de outro conteúdo do mesmo tema (coordenação, 31/12/2026; I01.10 tem uma só)
      const noAr = [...banco.values()].filter((q) => !q.pendente && !q.retirada), n = (sub: string) => noAr.filter((q) => q.sub === sub).length;
      const vale = (q: string, sub: string) => { const x = noAr.find((y) => y.id === q); return !!x && (x.sub === sub || x.sub === TAMBEM[sub] || (n(sub) < 10 && x.sub.split('.')[0] === sub.split('.')[0])); };
      // questão pode sair do ar depois (anulada): basta uma das citadas continuar valendo
      const ruins = Object.entries(just[m]).flatMap(([sub, l]) => l.filter((j) => !j.nao_cai && !j.questoes!.some((q) => vale(q, sub))).map((j) => `${sub}: ${j.frase}`));
      expect(ruins).toEqual([]);
    });
  }
  it('frase nova: a pista que aparece ao aluno é um rótulo ou uma pergunta inteira, não uma frase cortada', () => {
    const novas = Object.values(just).flatMap((j) => Object.entries(j)).flatMap(([sub, l]) => l.filter((x) => x.fonte).map((x) => ({ sub, frase: x.frase })));
    const ruins = novas.map((x) => ({ ...x, pista: lacuna(x.frase)!.pista })).filter((x) => !x.pista.endsWith(':') || (PELA_METADE.test(x.pista) && !PERGUNTA.test(x.pista)));
    expect(ruins).toEqual([]);
  });
  it('sem sobra: justificativa e lista antiga só de frase que existe', () => {
    const tem = new Set(frases.map((f) => `${f.sub}|${f.frase}`)), pronta = new Set(frases.filter((f) => PRONTAS.includes(f.m)).map((f) => f.sub));
    expect(Object.values(just).flatMap((j) => Object.entries(j)).flatMap(([sub, l]) => l.map((x) => `${sub}|${x.frase}`)).filter((x) => !tem.has(x))).toEqual([]);
    expect(Object.entries(antigas).flatMap(([sub, l]) => l.filter((f) => pronta.has(sub) || !tem.has(`${sub}|${f}`)).map((f) => `${sub}|${f}`))).toEqual([]);
  });
});
