import { describe, expect, it } from 'vitest';
import { resumoErros } from '../logica/resumoErros';
import { DIA, emNDias, iniDia } from '../logica/revisao';
import type { MateriaRevisao } from '../dados/conteudo';
import type { EstadoMateria } from '../estado/tipos';

const AGORA = new Date(2026, 11, 13, 10, 0, 0).getTime();
const q = (id: string, sub: string) => ({ id, sub, dif: 3, degrau: 1, gab: 'E' }) as MateriaRevisao['banco'][number];
const banco = [q('a', 'S1'), q('b', 'S1'), q('c', 'S2'), q('d', 'S2'), q('e', 'S3'), q('f', 'S3')];
const mc = { id: 'por', banco, porSub: new Map(), retiradas: [] } as unknown as MateriaRevisao;
const t = (diasAtras: number, ok: boolean) => ({ letra: 'A' as const, ok, ts: AGORA - diasAtras * DIA, seg: 30 });
const estado = (qs: EstadoMateria['q']): EstadoMateria => ({ q: qs, ult: null, sims: [], flash: {}, flg: {}, sessoes: [] });

describe('resumo dos erros da matéria (botão Revise seus erros)', () => {
  it('sem erro nenhum, tudo zerado', () => {
    const r = resumoErros(mc, estado({ a: { tent: [t(2, true)] } }), AGORA);
    expect(r).toMatchObject({ emRevisao: 0, hoje: 0, proxima: null, conteudos: [], superadas: 0, primeira: null });
    expect(r.dias).toHaveLength(7);
    expect(r.dias[0].d).toBe(iniDia(AGORA));
  });
  it('erro de ontem volta hoje; erro de hoje volta amanhã', () => {
    const r = resumoErros(mc, estado({ a: { tent: [t(1, false)] }, c: { tent: [t(0, false)] } }), AGORA);
    expect(r.emRevisao).toBe(2);
    expect(r.hoje).toBe(1);
    expect(r.dias.map((x) => x.n)).toEqual([1, 1, 0, 0, 0, 0, 0]);
    expect(r.proxima).toBe(iniDia(AGORA));
    expect(r.primeira).toBe('a');
  });
  it('nada para hoje: diz quando é a próxima volta', () => {
    const r = resumoErros(mc, estado({ a: { tent: [t(0, false)] } }), AGORA);
    expect(r.hoje).toBe(0);
    expect(r.primeira).toBeNull();
    expect(r.proxima).toBe(emNDias(AGORA, 1));
  });
  it('erro seguido de acerto na data volta mais à frente e continua na revisão', () => {
    // errou há 2 dias, acertou ontem (na data): volta 3 dias depois do acerto, ou seja, daqui a 2 dias
    const r = resumoErros(mc, estado({ a: { tent: [t(2, false), t(1, true)] } }), AGORA);
    expect(r.emRevisao).toBe(1);
    expect(r.dias.map((x) => x.n)).toEqual([0, 0, 1, 0, 0, 0, 0]);
  });
  it('conteúdos do que tem mais questões na revisão para o que tem menos', () => {
    const r = resumoErros(mc, estado({ a: { tent: [t(1, false)] }, c: { tent: [t(1, false)] }, d: { tent: [t(1, false)] } }), AGORA);
    expect(r.conteudos).toEqual([{ sub: 'S2', n: 2 }, { sub: 'S1', n: 1 }]);
  });
  it('questão que saiu da revisão com 3 acertos na data conta como superada', () => {
    const r = resumoErros(mc, estado({ a: { tent: [t(40, false), t(39, true), t(36, true), t(29, true)] } }), AGORA);
    expect(r.emRevisao).toBe(0);
    expect(r.superadas).toBe(1);
  });
  it('lista os erros do aluno com a letra marcada: os de hoje primeiro, depois os próximos a voltar', () => {
    const errou = (diasAtras: number, letra: 'B' | 'D' | null) => ({ letra, ok: false, ts: AGORA - diasAtras * DIA, seg: 30 });
    const r = resumoErros(mc, estado({
      a: { tent: [errou(0, 'B')] }, // volta amanhã
      c: { tent: [errou(3, 'D')] }, // venceu há 2 dias
      e: { tent: [errou(1, null)] }, // em branco no simulado; venceu hoje
      f: { tent: [t(2, true)] }, // acertou: fora
    }), AGORA);
    expect(r.erros.map(({ vence: _v, dica: _d, nErros: _n, acertos: _a, ...x }) => x)).toEqual([
      { id: 'c', letra: 'D', ts: AGORA - 3 * DIA, hoje: true },
      { id: 'e', letra: null, ts: AGORA - DIA, hoje: true },
      { id: 'a', letra: 'B', ts: AGORA, hoje: false },
    ]);
    expect(iniDia(r.erros[2].vence)).toBe(emNDias(AGORA, 1));
  });
  it('a letra é a do último erro, mesmo com acerto depois', () => {
    const r = resumoErros(mc, estado({ a: { tent: [{ letra: 'C', ok: false, ts: AGORA - 2 * DIA, seg: 9 }, t(1, true)] } }), AGORA);
    expect(r.erros).toMatchObject([{ id: 'a', letra: 'C', ts: AGORA - 2 * DIA, hoje: false }]);
  });
  it('acerto com dica entra na lista sem letra marcada (nunca a letra da tentativa, que é a certa)', () => {
    const r = resumoErros(mc, estado({ a: { tent: [{ letra: 'E', ok: true, dica: 1, ts: AGORA - DIA, seg: 20 }] } }), AGORA);
    expect(r.emRevisao).toBe(1);
    expect(r.erros).toMatchObject([{ id: 'a', letra: undefined, dica: true }]);
  });
  it('letra que virou a certa (gabarito trocado depois) não aparece como erro', () => {
    const r = resumoErros(mc, estado({ a: { tent: [{ letra: 'E', ok: false, ts: AGORA - DIA, seg: 20 }] } }), AGORA);
    expect(r.erros).toMatchObject([{ id: 'a', letra: undefined, dica: false, nErros: 0 }]);
  });
  it('a contagem de erros segue o gabarito de hoje: a letra que virou a certa não conta, as outras e o em branco contam', () => {
    const r = resumoErros(mc, estado({ a: { tent: [{ letra: 'E', ok: false, ts: AGORA - 3 * DIA, seg: 20 }, { letra: 'B', ok: false, ts: AGORA - 2 * DIA, seg: 20 }, { letra: null, ok: false, ts: AGORA - DIA, seg: 20 }] } }), AGORA);
    expect(r.erros[0].nErros).toBe(2);
  });
  it('o motivo é a última tentativa fraca: erro antigo superado e acerto com dica agora mostra a dica, não a letra antiga', () => {
    const r = resumoErros(mc, estado({ a: { tent: [{ letra: 'B', ok: false, ts: AGORA - 40 * DIA, seg: 9 }, t(39, true), t(36, true), t(29, true), { letra: 'E', ok: true, dica: 1, ts: AGORA - DIA, seg: 9 }] } }), AGORA);
    expect(r.erros).toMatchObject([{ id: 'a', letra: undefined, dica: true, ts: AGORA - DIA }]);
  });
  it('cada erro diz quantas vezes o aluno errou a questão e os acertos espaçados desde o último erro', () => {
    // a: errou há 5 dias, acertou na data (há 4), errou de novo há 3 e acertou na data (há 2): 2 erros, 1 acerto
    // c: deixada em branco ontem (conta como erro), nenhum acerto depois
    const branco = { letra: null, ok: false, ts: AGORA - DIA, seg: 30 };
    const r = resumoErros(mc, estado({ a: { tent: [t(5, false), t(4, true), t(3, false), t(2, true)] }, c: { tent: [branco] } }), AGORA);
    const a = r.erros.find((x) => x.id === 'a')!, c = r.erros.find((x) => x.id === 'c')!;
    expect(a).toMatchObject({ nErros: 2, acertos: 1 });
    expect(c).toMatchObject({ nErros: 1, acertos: 0, letra: null });
  });
});
