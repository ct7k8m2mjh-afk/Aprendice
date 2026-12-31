import { describe, expect, it } from 'vitest';
import type { SimuladoAndamento, SimuladoFeito } from '../estado/tipos';
import { circuladasVizinhas, ehRodadaDireta, faltaAcertar, faltamRefazer, filaDeRefazer, origemDoRefazer, proximaRodada, proximaSemResposta, refeitasDe, respostasDaRodada, rodadaAcabou, rodadasDe, semRodadas, type PesoDaQuestao } from '../logica/refazer';
import { casasDaFolha, planoRefazer } from '../logica/simulados';
import { ingressos, linhasDosSimulados } from '../logica/mapaProvas';

// "Comece pelas seis circuladas" (proposta `ideia-seis-circuladas`, 30/12/2026)
const it_ = (id: string, ok: boolean, letra: SimuladoFeito['itens'][number]['letra'] = ok ? 'A' : 'B') => ({ id, letra, ok, p: 'enem-2023', m: 'mat' as const });
const feito = (sid: string, ts: number, itens: SimuladoFeito['itens']): SimuladoFeito => ({ sid, titulo: 'ENEM 2023', modo: 'prova', ts, seg: 60, acertos: itens.filter((x) => x.ok).length, total: itens.length, porMateria: {}, itens });
const PESO: Record<string, PesoDaQuestao> = {
  q1: { nivel: 5 }, q2: { nivel: 2, trib: 0.6 }, q3: { nivel: 2, trib: -0.4 }, q4: { nivel: 1, semResolucao: true }, q5: { nivel: 3 }, q6: { nivel: 3 }, q7: { nivel: 9 }, q8: { nivel: 4 }, q9: { nivel: 1 },
};
const peso = (id: string) => PESO[id];
const ids = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9'];
const base = feito('prova:enem-2023:d2', 1000, ids.map((id) => (id === 'q9' ? it_(id, true) : id === 'q8' ? it_(id, false, null) : it_(id, false))));

describe('quais questões a caneta circula', () => {
  it('erradas e em branco, da mais fácil à mais difícil; empate pela medida do Inep e depois pela ordem da prova; sem resolução por último', () => {
    expect(filaDeRefazer(base.itens, new Map(), peso)).toEqual(['q3', 'q2', 'q5', 'q6', 'q8', 'q1', 'q7', 'q4']);
  });
  it('as seis primeiras, mostradas na ordem da prova', () => {
    expect(proximaRodada(base.itens, filaDeRefazer(base.itens, new Map(), peso))).toEqual({ ids: ['q1', 'q2', 'q3', 'q5', 'q6', 'q8'], circula: true });
  });
  it('seis ou menos: todas, sem círculo; nenhuma: rodada vazia', () => {
    const seis = base.itens.slice(0, 6);
    expect(proximaRodada(seis, filaDeRefazer(seis, new Map(), peso))).toEqual({ ids: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'], circula: false });
    expect(proximaRodada(base.itens, [])).toEqual({ ids: [], circula: false });
  });
  it('a questão que saiu do ar fica fora, como a anulada; no mesmo nível, vale a ordem da prova', () => {
    expect(filaDeRefazer(base.itens, new Map(), (id) => (id === 'q5' ? undefined : peso(id)))).not.toContain('q5');
    expect(filaDeRefazer(base.itens, new Map(), () => ({ nivel: 99 }))).toEqual(['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8']);
  });
});

describe('depois de uma rodada', () => {
  const sid = planoRefazer(base, 180).sid;
  const r1 = feito(sid, 2000, [it_('q2', true), it_('q3', false, 'D'), it_('q5', false, null)]);
  const r2 = feito(sid, 3000, [it_('q6', true, 'C'), it_('q7', false, 'E')]);
  const outra = feito('prova:enem-2023:d2|refazer:999', 2500, [it_('q1', true)]);
  const rodadas = rodadasDe(1000, [base, r2, outra, r1]);
  it('só contam as rodadas deste resultado, na ordem em que foram feitas', () => {
    expect(rodadas.map((x) => x.ts)).toEqual([2000, 3000]);
    expect(rodadasDe(100, [feito('x|refazer:1000', 5, [])])).toEqual([]); // "1000" não é "100"
    expect([origemDoRefazer(sid), origemDoRefazer('prova:enem-2023')]).toEqual([1000, null]);
  });
  it('a acertada sai, a errada de novo vai para o fim da fila e a que ficou em branco na rodada continua como não refeita', () => {
    const ref = refeitasDe(rodadas);
    expect(Object.fromEntries([...ref].map(([k, v]) => [k, v.letra + (v.ok ? '+' : '-')]))).toEqual({ q2: 'A+', q3: 'D-', q6: 'C+', q7: 'E-' });
    expect(filaDeRefazer(base.itens, ref, peso)).toEqual(['q5', 'q8', 'q1', 'q4', 'q3', 'q7']);
  });
  it('conta também o "refazer" feito em cima de outro "refazer" dele', () => {
    const neta = feito('prova:enem-2023:d2|refazer:2000', 4000, [it_('q3', true, 'C')]);
    expect(rodadasDe(1000, [neta, r1, base]).map((x) => x.ts)).toEqual([2000, 4000]);
    expect(refeitasDe(rodadasDe(1000, [neta, r1, base])).get('q3')).toMatchObject({ letra: 'C', ok: true });
  });
  it('quantas ainda faltam acertar, para o botão de "Meus resultados"', () => {
    expect([faltamRefazer(base, [base]), faltamRefazer(base, [base, r1, r2])]).toEqual([8, 6]);
  });
  it('as rodadas não viram nota em "Meus resultados" nem em "Seus simulados"; sem o resultado de origem, aparecem', () => {
    const antiga = feito(sid, 5000, ids.map((id) => it_(id, true))); // a de antes, com todas as erradas juntas, continua na lista
    expect(semRodadas([base, r1, antiga]).map((x) => x.ts)).toEqual([1000, 5000]);
    expect(semRodadas([base, r1, r2]).map((x) => x.ts)).toEqual([1000]);
    expect(semRodadas([r1]).map((x) => x.ts)).toEqual([2000]);
    expect(ingressos([base, r1, r2]).lista.map((x) => x.ts)).toEqual([1000]);
    expect(linhasDosSimulados([], [base, r1, r2]).map((x) => x.ts)).toEqual([1000]);
  });
});

describe('a rodada que ficou pela metade (30/12/2026)', () => {
  const gab = (id: string) => (id === 'x' ? undefined : 'A' as const);
  it('as respondidas já valem como refeitas; a que falta e a que saiu do ar, não', () => {
    const s = { itens: [{ id: 'q1' }, { id: 'q2' }, { id: 'q3' }, { id: 'x' }], resp: { q1: { letra: 'A' as const, seg: 1, ts: 7 }, q2: { letra: 'C' as const, seg: 1 }, x: { letra: 'A' as const, seg: 1 } } };
    expect(Object.fromEntries(respostasDaRodada(s, gab))).toEqual({ q1: { letra: 'A', ok: true, ts: 7 }, q2: { letra: 'C', ok: false, ts: 0 } });
  });
  it('"Só erros" conta e mostra só o que ainda falta acertar', () => {
    const ref = new Map([['q1', { letra: 'A' as const, ok: true, ts: 1 }], ['q2', { letra: 'C' as const, ok: false, ts: 1 }]]);
    expect(base.itens.filter((x) => faltaAcertar(x, ref)).map((x) => x.id)).toEqual(['q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8']);
  });
});

describe('a rodada, questão por questão', () => {
  const s = (m: Partial<SimuladoAndamento>): SimuladoAndamento => ({ sid: 'prova:x|refazer:1', titulo: '', modo: 'treino', itens: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], resp: {}, marcadas: [], i: 0, limiteSeg: null, usadoSeg: 0, iniciadoEm: 1, pausado: false, ...m });
  const r = { letra: 'A' as const, seg: 1, ts: 1 };
  it('direto na questão só na rodada sem relógio; a começada pela tela antiga continua simulado', () => {
    expect([ehRodadaDireta(s({})), ehRodadaDireta(s({ limiteSeg: 600 })), ehRodadaDireta(s({ modo: 'prova' })), ehRodadaDireta(s({ sid: 'prova:x' })), ehRodadaDireta(null), ehRodadaDireta(s({ itens: ids.map((id) => ({ id })) }))]).toEqual([true, false, false, false, false, false]);
  });
  it('segue para a próxima sem resposta, dando a volta; com todas respondidas, acabou', () => {
    expect(proximaSemResposta(s({}))).toBe(1);
    expect(proximaSemResposta(s({ i: 2, resp: { c: r } }))).toBe(0);
    expect(proximaSemResposta(s({ i: 1, resp: { b: r, c: r } }))).toBe(0);
    expect(proximaSemResposta(s({ i: 2, resp: { a: r, b: r, c: r } }))).toBe(-1);
    expect(proximaSemResposta(s({ i: 0 }), (x) => x.id === 'c')).toBe(2);  // a que saiu do ar é pulada
    expect(proximaSemResposta(s({ i: 2, resp: { c: r } }), (x) => x.id === 'c')).toBe(-1);
  });
  it('com todas respondidas, sair por qualquer caminho entrega a rodada; faltando uma, ela continua aberta', () => {
    const sid = 'prova:x|refazer:1', cheia = { a: r, b: r, c: r };
    expect([rodadaAcabou(s({ resp: cheia }), sid), rodadaAcabou(s({ resp: { a: r, b: r } }), sid), rodadaAcabou(s({ resp: cheia }), 'prova:x|refazer:2'), rodadaAcabou(null, sid)]).toEqual([true, false, false, false]);
    expect(rodadaAcabou(s({ resp: { a: r, b: r } }), sid, (x) => x.id !== 'c')).toBe(true);           // a que falta saiu do ar
    expect(rodadaAcabou(s({ resp: cheia, limiteSeg: 600 }), sid)).toBe(false);                       // com relógio, só o "Entregar" entrega
  });
  it('circuladas vizinhas: lado a lado na mesma linha ou uma embaixo da outra', () => {
    expect([circuladasVizinhas([3, 4]), circuladasVizinhas([17, 18]), circuladasVizinhas([2, 20]), circuladasVizinhas([0, 2, 21])]).toEqual([true, false, true, false]);
  });
  it('a folha do "refazer" conta só as questões dele, sem as anuladas da prova', () => {
    const p = { questoes: [{ id: 'a', n: 91, gab: 'A' }, { id: 'x', n: 92, gab: undefined }, { id: 'b', n: 93, gab: 'B' }], fora: {} } as never;
    expect(casasDaFolha([{ id: 'a' }, { id: 'b' }], p, 'prova:p:d2|refazer:1')).toEqual([{ anulada: false, pos: 1, i: 0 }, { anulada: false, pos: 2, i: 1 }]);
    expect(casasDaFolha([{ id: 'a' }, { id: 'b' }], p, 'prova:p:d2').length).toBe(3);
  });
});
