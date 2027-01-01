// Decisão do dono (13/11/2026): "questão anulada pelo Aprendice" (gabarito oficial contra os fatos, enunciado com erro,
// dado faltando ou premissa impossível) vale como anulada pela banca: fora do site (temas, conteúdos, treinos, treino
// geral, simulado por conteúdo) e, no simulado da prova inteira, contada como anulada (sai da prova publicada).
// Lista única: conteudo-fonte/anuladas-aprendice.json (scripts/converte.py). A fonte não muda e o id também não.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { monta } from '../dados/conteudo';
import type { ProvaCompleta } from '../dados/provasCompletas';
import { planoDaProva, planoDoConteudo } from '../logica/simulados';
import { questoesTreinoGeral, type RegiaoId } from '../logica/regiao';
import type { MateriaConteudo, MateriaId, Questao } from '../dados/tipos';

const APP = join(__dirname, '..', '..');
const PUB = join(APP, 'public', 'conteudo');
const MATERIAS: MateriaId[] = ['bio', 'qui', 'mat', 'por', 'fis', 'geo', 'his', 'fs', 'ing'];
const ler = <T,>(p: string): T => JSON.parse(readFileSync(p, 'utf-8')) as T;
const montado = existsSync(join(PUB, 'fs', 'banco.json')) && existsSync(join(PUB, 'provas', 'indice.json'));
interface Anulada { questao: string; motivo: string; decisao: string; oficial?: string; professores?: string[]; caso?: 1 | 2 | 3 | 'banca'; fonte?: string }
const LISTA = ler<{ questoes: Record<string, Anulada> }>(
  join(APP, 'conteudo-fonte', 'anuladas-aprendice.json')).questoes;
const IND = existsSync(join(APP, 'conteudo-fonte', 'indisponiveis.json'))
  ? ler<{ questoes: Record<string, unknown> }>(join(APP, 'conteudo-fonte', 'indisponiveis.json')).questoes : {};
const DECIDIDAS = ['Pc90de958', 'Pd7fbdc3f', 'P855bb53e', 'Pb1863457', 'Pe5a5d0ab', 'Pb024ee4d', 'P88f37147', 'P7f440cd0',
  'P525706b9', 'Pcc7ef326', 'Pd1c0ef9d', 'Pc520853b'];

describe('lista de anuladas pelo Aprendice', () => {
  it('traz as 12 questões decididas pelo dono, cada uma com motivo e decisão', () => {
    for (const id of DECIDIDAS) expect(LISTA[id], id).toBeDefined();
    for (const [id, v] of Object.entries(LISTA)) {
      expect(id).toMatch(/^P?[0-9a-f]{7,8}$/); // sem o P ou com 7: questão antiga do banco (protótipo) sem a prova completa no site
      expect(v.motivo.length, id).toBeGreaterThan(20);
      // a decisão cita o dono ou a regra que ele deu em 30/12/2026 ("Voce sabe quando se deve anular, nao me pergunte"), escrita no LEIA.md da coordenação
      expect(v.decisao, id).toMatch(/dono|docs\/coordenacao\/LEIA\.md/);
    }
  });
});

// Lição que virou teste (31/12/2026): o motivo sozinho não dizia a que letra cada professor chegou nem onde se procurou. Linha nova diz; as antigas
// estão em anuladasAntigas.json, que só diminui
const ANTIGAS = ler<{ ids: string[] }>(join(__dirname, 'anuladasAntigas.json')).ids, TETO = 357;
/** o que falta na linha, em palavras; vazio se está completa */
function falta(v: Anulada): string[] {
  const f: string[] = [], letra = /^(nenhuma|[A-E]( e [A-E])*)$/;
  if (v.caso === 'banca') {
    if (!/^(anulada|[A-E] e [A-E])$/.test(v.oficial || '')) f.push('oficial: "anulada", ou as duas letras que a banca aceitou ("D e E")');
    if (!/https?:\/\//.test(v.fonte || '')) f.push('fonte: o link do gabarito definitivo');
    return f;
  }
  const fora = (v.professores || []).filter((l) => l !== v.oficial).length, n = v.professores?.length || 0;
  if (!/^[A-E]$/.test(v.oficial || '')) f.push('oficial: a letra da banca');
  if (n < 2 || n > 3 || !v.professores!.every((l) => letra.test(l))) f.push('professores: duas ou três letras, às cegas ("A", "A e E" ou "nenhuma")');
  if (![1, 2, 3].includes(v.caso as number)) f.push('caso: 1, 2 ou 3 (docs/coordenacao/LEIA.md, seção 1)');
  else if (n && (v.caso === 1 ? fora > 0 : v.caso === 2 ? n !== 3 : fora * 2 <= n)) f.push(`caso ${v.caso} não combina com as letras: 1 = os dois na oficial; 2 = um na oficial e outro não, com um terceiro; 3 = a maioria fora dela`);
  if (!/https?:\/\/|procurei e não achei/.test(v.fonte || '')) f.push('fonte: o link que prova o motivo, ou "procurei e não achei"');
  return f;
}

describe('a linha da anulada diz como se chegou à decisão', () => {
  it('linha nova traz a letra oficial, a de cada professor, o caso e a fonte', () => {
    const antigas = new Set(ANTIGAS);
    const ruins = Object.entries(LISTA).filter(([id]) => !antigas.has(id)).map(([id, v]) => [id, falta(v)] as const).filter(([, f]) => f.length);
    expect(ruins.map(([id, f]) => `${id} (${LISTA[id].questao}): falta ${f.join('; ')}`)).toEqual([]);
  });
  it('a lista das antigas só diminui: sem id novo, repetido, já completo ou que saiu da lista de anuladas', () => {
    expect(ANTIGAS.length, 'não suba o TETO: linha nova vem completa').toBeLessThanOrEqual(TETO);
    expect(new Set(ANTIGAS).size).toBe(ANTIGAS.length);
    expect(ANTIGAS.filter((id) => !LISTA[id] || !falta(LISTA[id]).length), 'tire estes ids de anuladasAntigas.json').toEqual([]);
  });
  it('o conferente da linha recusa o que falta e aceita a completa', () => {
    const base = { questao: 'x', motivo: 'y', decisao: 'z' }, ok = { ...base, oficial: 'E', professores: ['A', 'A'], caso: 3 as const, fonte: 'procurei e não achei' };
    expect(falta(ok)).toEqual([]);
    expect(falta({ ...base, oficial: 'C', professores: ['C', 'A e C', 'A e C'], caso: 2, fonte: 'https://exemplo.br/norma' })).toEqual([]);
    expect(falta({ ...base, oficial: 'anulada', caso: 'banca', fonte: 'https://exemplo.br/gabarito.pdf' })).toEqual([]);
    expect(falta({ ...base, oficial: 'D e E', caso: 'banca', fonte: 'https://exemplo.br/retificado.pdf' })).toEqual([]);
    expect(falta({ ...base, oficial: 'D', caso: 'banca', fonte: 'https://exemplo.br/retificado.pdf' })).toHaveLength(1);
    expect(falta(base)).toHaveLength(4);
    expect(falta({ ...ok, professores: ['E', 'E'] })).toEqual([expect.stringMatching(/^caso 3 não combina/)]);
    expect(falta({ ...ok, caso: 1 })).toEqual([expect.stringMatching(/^caso 1 não combina/)]);
    expect(falta({ ...ok, professores: ['A'] })).toEqual([expect.stringMatching(/^professores/)]);
    expect(falta({ ...base, oficial: 'anulada', caso: 'banca', fonte: 'site da banca' })).toEqual([expect.stringMatching(/link/)]);
  });
});

describe.skipIf(!montado)('questões anuladas pelo Aprendice (fora do site)', () => {
  const bancos = Object.fromEntries(MATERIAS.map((m) => [m, ler<Questao[]>(join(PUB, m, 'banco.json'))])) as Record<MateriaId, Questao[]>;
  const conteudos = Object.fromEntries(MATERIAS.map((m) => [m, ler<MateriaConteudo>(join(PUB, m, 'materia.json'))])) as Record<MateriaId, MateriaConteudo>;
  const carregadas = MATERIAS.map((m) => monta(m, bancos[m], conteudos[m]));
  const dup = ler<Record<string, string>>(join(PUB, 'duplicatas-provas.json'));
  // a anulada ou a questão antiga que ficou no lugar dela (duplicata), com o mesmo motivo
  const alvo = new Set(Object.keys(LISTA).flatMap((id) => (dup[id] ? [id, dup[id].split('/')[1]] : [id])));

  it('no banco, com o id de sempre: marcada e fora do ar', () => {
    let n = 0;
    for (const m of MATERIAS) for (const q of bancos[m]) {
      if (!alvo.has(q.id)) { expect(q.anuladaAprendice, `${m}/${q.id}`).toBeUndefined(); continue; }
      n++;
      expect(q.anuladaAprendice).toBeTruthy();
      expect(q.pendente).toMatch(/^anulada pelo Aprendice: /);
    }
    expect(n).toBeGreaterThanOrEqual(Object.keys(LISTA).length);
  });

  it('não aparece em matéria nenhuma (conteúdos, treino geral, simulado por conteúdo)', () => {
    const todas = new Set(['nac', 'sp', 'se', 'sul', 'ne', 'no', 'co'] as RegiaoId[]);
    for (const mc of carregadas) {
      for (const id of alvo) expect(mc.porId.has(id), `${mc.id}/${id}`).toBe(false);
      for (const l of mc.porSub.values()) for (const q of l) expect(alvo.has(q.id), `${mc.id}/${q.id}`).toBe(false);
      for (const id of conteudos[mc.id].essencial?.abc || []) expect(alvo.has(id), `treino geral ${mc.id}/${id}`).toBe(false);
      for (const id of questoesTreinoGeral(conteudos[mc.id].essencial?.abc || [], mc.banco, todas)) expect(alvo.has(id)).toBe(false);
    }
    const fis = bancos.fis.find((q) => q.id === 'P7f440cd0');
    expect(fis).toBeDefined();
    const plano = planoDoConteudo('fis', bancos.fis, [fis!.sub], 45, {}, { rnd: () => 0.5 });
    expect(plano.itens.some((x) => x.id === 'P7f440cd0')).toBe(false);
  });

  it('no simulado da prova inteira conta como anulada: sai da prova publicada e o número vai para fora.anuladas_aprendice', () => {
    const indice = ler<{ id: string; questoes: number; sem_gabarito?: number }[]>(join(PUB, 'provas', 'indice.json'));
    const vistas = new Set<string>();
    for (const e of indice) {
      const fonte = ler<ProvaCompleta>(join(APP, 'conteudo-fonte', 'provas', e.id, 'prova.json'));
      const anul = fonte.questoes.filter((q) => LISTA[q.id]);
      const pub = ler<ProvaCompleta>(join(PUB, 'provas', e.id, 'prova.json'));
      for (const q of pub.questoes) expect(LISTA[q.id], `${e.id}/${q.id}`).toBeUndefined();
      if (!anul.length) { expect(pub.fora?.anuladas_aprendice).toBeUndefined(); continue; }
      for (const q of anul) vistas.add(q.id);
      // a indisponível (dono, 19/11/2026: conteudo-fonte/indisponiveis.json) também sai da prova publicada
      const ind = fonte.questoes.filter((q) => IND[q.id] && !LISTA[q.id]);
      expect(pub.questoes).toHaveLength(fonte.questoes.length - anul.length - ind.length);
      // o índice conta à parte as sem gabarito (anuladas pela banca), que também ficam fora do simulado (15/12/2026)
      expect(e.questoes + (e.sem_gabarito || 0)).toBe(pub.questoes.length);
      expect(pub.fora?.anuladas_aprendice).toEqual(anul.map((q) => q.n).sort((a, b) => a - b));
      expect(planoDaProva(pub).itens.some((x) => LISTA[x.id])).toBe(false);
    }
    // questão antiga do banco (protótipo) sem a prova completa no site: não há simulado dela; o teste do banco, acima, garante que saiu do ar
    const antigas = new Set((['bio', 'qui', 'mat', 'por'] as const).flatMap((m) =>
      ler<{ banco: { id: string }[] }>(join(APP, '..', 'app-atual', m, 'dados.json')).banco.map((q) => q.id)));
    expect([...vistas].sort()).toEqual(Object.keys(LISTA).filter((id) => vistas.has(id) || !antigas.has(id)).sort());
  });

  it('URCA 2025.1: anuladas da banca, do Aprendice e indisponíveis ficam fora, e as 120 da prova estão todas contadas', () => {
    const pub = ler<ProvaCompleta>(join(PUB, 'provas', 'urca-2025-1', 'prova.json'));
    expect(pub.fora?.anuladas).toEqual([17, 35]);
    // a lista do Aprendice cresce a cada revisão: a q2 (13/11/2026) tem de estar nela, e o resto sai da própria lista
    const doAprendice = pub.fora?.anuladas_aprendice ?? [];
    expect(doAprendice).toContain(2);
    // e as 5 indisponíveis (dono, 19/11/2026) também saem do simulado da prova inteira
    expect(pub.fora?.indisponiveis).toEqual([25, 26, 30, 37, 98]);
    const fora = [17, 35, ...doAprendice, 25, 26, 30, 37, 98];
    expect(new Set(fora).size).toBe(fora.length);
    for (const n of fora) expect(pub.questoes.some((q) => q.n === n), `q${n}`).toBe(false);
    expect(pub.questoes.length + fora.length).toBe(120);
  });
});
