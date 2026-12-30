// 30/12/2026: o simulado de PROVA INTEIRA não contava para nada (só o por conteúdo gravava tentativa). A resposta de cada
// questão que tem casa no banco (o mesmo id ou a irmã de duplicatas-provas.json) entra na matéria; os simulados já
// entregues são trazidos uma vez; e "questões feitas" não conta as deixadas em branco em lugar nenhum.
import { beforeEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { finaliza } from '../telas/SimuladoExec';
import { monta } from '../dados/conteudo';
import type { ProvaCompleta } from '../dados/provasCompletas';
import type { MateriaId, Questao } from '../dados/tipos';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';
import { mesclaEstados } from '../estado/mescla';
import { estadoVazio, type Estado, type SimuladoAndamento, type SimuladoFeito, type Tentativa } from '../estado/tipos';
import { progressoEscada, resumoMateria, semana } from '../logica/estatisticas';
import { desempenhoPeriodo, diasDeConstancia, ondeParouLeve } from '../logica/inicio';
import { dominioMateria, feitasDe } from '../logica/dominio';
import { desempenhoPorNivel } from '../logica/nivel';
import { DIA, SEM_AGENDA, filaDe } from '../logica/revisao';
import { vencidasDeTodas } from '../logica/revisaoDoDia';
import { fraseDaRevisao } from '../telas/SimuladoResultado';
import { regiaoDoEstado } from '../ui/FiltroRegiao';
import { resumoErros } from '../logica/resumoErros';
import { casaDoItem, casasDoBanco, entraramNaRevisao, trazSimulados } from '../logica/tentativasSimulado';

const q = (id: string, sub: string, x: object = {}) => ({ id, escola: 'ENEM', ano: '2023', n: '1', gab: 'A', modulo: sub.split('.')[0], sub, dif: 3, alts: {}, origem: 'prova', ...x }) as unknown as Questao;
const vazio = { modulos: [], areas: [], flash: [], flashImg: [], essencial: { abc: [], completar: [] } } as never;
const mats = () => [
  monta('mat', [q('Pcerta', 'M01.1'), q('Perrada', 'M01.1'), q('Pbranco', 'M01.1'), q('antiga', 'M01.1')], vazio),
  monta('por', [q('Partes', 'P01.1', { outraMateria: 'Artes', pendente: 'outra matéria: Artes' }), q('Pindisp', 'P01.1', { indisponivel: true }), q('Panul', 'P01.1', { anuladaAprendice: 'x', pendente: 'y' })], vazio),
];
const IRMAS = { Pdup: 'mat/antiga' };
const qp = (id: string, n: number, materia: MateriaId, gab: string | null = 'A') => ({ id, n, area: 'Matemática', materia, gab, texto: '', paginas: [], print: `q/${n}.webp` });
const prova = { id: 'enem-2023', titulo: 'ENEM 2023', escola: 'ENEM', ano: '2023', fase: '', banca: 'Inep', alternativas: 5, fontes: {}, nota: '',
  questoes: [qp('Pcerta', 1, 'mat'), qp('Perrada', 2, 'mat'), qp('Pbranco', 3, 'mat'), qp('Pdup', 4, 'mat'), qp('Partes', 5, 'por'), qp('Psem', 6, 'mat', null)] } as unknown as ProvaCompleta;
const T0 = new Date(2026, 11, 28, 9).getTime();
const sim = (): SimuladoAndamento => ({
  sid: 'prova:enem-2023', titulo: 'ENEM 2023', modo: 'prova', i: 0, limiteSeg: null, usadoSeg: 60, iniciadoEm: T0, pausado: false, marcadas: [],
  itens: prova.questoes.map((x) => ({ id: x.id, p: prova.id, a: x.area, m: x.materia })),
  resp: { Pcerta: { letra: 'A', seg: 20, ts: T0 + 1 }, Perrada: { letra: 'C', seg: 30, ts: T0 + 2 }, Pdup: { letra: 'B', seg: 40, ts: T0 + 3 }, Partes: { letra: 'B', seg: 5, ts: T0 + 4 }, Psem: { letra: 'B', seg: 5, ts: T0 + 5 } },
});

describe('simulado de prova inteira entra na revisão', () => {
  beforeEach(() => { localStorage.clear(); substituiSemMarcar(estadoVazio()); });

  it('grava a tentativa no mesmo id e na irmã; em branco entra como erro; sem casa não entra', () => {
    const f = finaliza(sim(), mats(), prova, IRMAS);
    const s = pegaEstado().materias;
    expect(Object.keys(s.mat!.q).sort()).toEqual(['Pbranco', 'Pcerta', 'Perrada', 'antiga']);
    expect(s.mat!.q.Pcerta.tent).toEqual([{ letra: 'A', ok: true, ts: T0 + 1, seg: 20, ctx: 'simulado' }]);
    expect(s.mat!.q.antiga.tent[0]).toMatchObject({ letra: 'B', ok: false, ts: T0 + 3, ctx: 'simulado' });
    expect(s.mat!.q.Pbranco.tent[0]).toMatchObject({ letra: null, ok: false, ts: f.ts, ctx: 'simulado' });
    expect(s.por?.q.Partes).toBeUndefined(); // Artes: só no resultado da prova
    expect(filaDe(s.mat!.q.Pcerta)).toBeNull();
    for (const id of ['Perrada', 'Pbranco', 'antiga']) expect(filaDe(s.mat!.q[id]), id).not.toBeNull();
    // o resultado da prova não muda: 5 questões com gabarito, 1 certa; e diz a verdade sobre a revisão (a de Artes fica fora)
    expect([f.total, f.acertos, f.naRevisao]).toEqual([5, 1, 1]);
    expect(entraramNaRevisao(f.itens, mats(), IRMAS, null)).toEqual({ noInicio: 3, soNaMateria: 0 });
  });

  it('prova de fora da região do aluno: os erros não contam como os da Revisão de hoje (a mesma conta do Início)', () => {
    const f = finaliza(sim(), mats(), prova, IRMAS), agora = f.ts + 3 * DIA;
    // a prova (e a irmã "antiga") é de São Paulo; a do ENEM é a nacional
    const sp = mats().map((mc) => ({ ...mc, banco: mc.banco.map((x) => ({ ...x, escola: 'Unesp', rg: 'sp' })) as Questao[] }));
    const conj = (ids: string[]) => regiaoDoEstado({ pref: estadoVazio().pref, perfil: { nome: 'Ana', email: 'a', provasAlvo: ids, meta: 100, criadoEm: 1 } }).conj;
    const conta = (ids: string[]) => ({ ...entraramNaRevisao(f.itens, sp, IRMAS, conj(ids)), inicio: vencidasDeTodas(sp, pegaEstado(), agora, SEM_AGENDA, conj(ids)).length });
    expect(conta(['enem'])).toEqual({ noInicio: 0, soNaMateria: 3, inicio: 0 });
    expect(conta(['unesp'])).toEqual({ noInicio: 3, soNaMateria: 0, inicio: 3 });
    // eles voltam em "Revise seus erros" da matéria, que não tem filtro de região: é o que a frase diz
    expect(resumoErros(sp[0], pegaEstado().materias.mat!, agora)).toMatchObject({ emRevisao: 3, hoje: 3 });
    expect(fraseDaRevisao(3, 0, 3)).toBe('3 questões, entre erros e em branco, voltam em “Revise seus erros”, na página de cada matéria.');
    expect(fraseDaRevisao(1, 0, 1)).toBe('1 questão (erro ou em branco) volta em “Revise seus erros”, na página da matéria.');
    expect(fraseDaRevisao(3, 0, 0)).toBe('Nenhuma questão entrou na sua revisão.');
    // simulado por conteúdo: a mesma conta (sem questões da região, o sorteio usa as de fora)
    const cont = [{ m: 'mat' as const, id: 'Perrada', letra: 'C' as const, ok: false }, { m: 'mat' as const, id: 'Pcerta', letra: 'A' as const, ok: true }];
    expect(entraramNaRevisao(cont, sp, IRMAS, conj(['enem']))).toEqual({ noInicio: 0, soNaMateria: 1 });
    expect(entraramNaRevisao(cont, sp, IRMAS, null)).toEqual({ noInicio: 1, soNaMateria: 0 });
  });

  it('entregue sem a lista das irmãs: o que falta entra depois, e nada entra duas vezes', () => {
    const f = finaliza(sim(), mats(), prova, null);
    expect(f.naRevisao).toBeUndefined();
    expect(pegaEstado().materias.mat!.q.antiga).toBeUndefined();
    const e = trazSimulados({ ...pegaEstado(), simuladosFeitos: [f] }, casasDoBanco(mats()), IRMAS);
    for (const id of ['Pcerta', 'Perrada', 'Pbranco', 'antiga']) expect(e.materias.mat!.q[id].tent, id).toHaveLength(1);
  });

  it('a mesma questão por dois caminhos no mesmo simulado conta uma vez', () => {
    const s = sim();
    s.itens.push({ id: 'antiga', p: prova.id, m: 'mat' });
    const p2 = { ...prova, questoes: [...prova.questoes, qp('antiga', 7, 'mat')] } as ProvaCompleta;
    finaliza(s, mats(), p2, IRMAS);
    expect(pegaEstado().materias.mat!.q.antiga.tent).toHaveLength(1);
  });

  it('a resposta entra em ordem de tempo quando o aluno já respondeu a questão depois dela', () => {
    const depois: Tentativa = { letra: 'A', ok: true, ts: T0 + 900, seg: 9, ctx: 'escada' };
    substituiSemMarcar({ ...estadoVazio(), materias: { mat: { q: { Perrada: { tent: [depois], rev: true } }, ult: 'Perrada', sims: [], flash: {}, flg: {}, sessoes: [] } } });
    finaliza(sim(), mats(), prova, IRMAS);
    const eq = pegaEstado().materias.mat!.q.Perrada;
    expect(eq.tent.map((t) => t.ts)).toEqual([T0 + 2, T0 + 900]);
    expect(eq.rev).toBe(true);
  });
});

describe('simulados de prova já entregues são trazidos uma vez', () => {
  // o que o site guardava antes: id, letra, acerto e a data da entrega
  const antigo: SimuladoFeito = { sid: 'prova:enem-2023', titulo: 'ENEM 2023', modo: 'prova', ts: T0, seg: 60, acertos: 1, total: 5, porMateria: {}, itens: [
    { m: 'mat', id: 'Pcerta', letra: 'A', ok: true, p: 'enem-2023' }, { m: 'mat', id: 'Perrada', letra: 'C', ok: false, p: 'enem-2023' },
    { m: 'mat', id: 'Pbranco', letra: null, ok: false, p: 'enem-2023' }, { m: 'mat', id: 'Pdup', letra: 'B', ok: false, p: 'enem-2023' },
    { m: 'por', id: 'Partes', letra: 'B', ok: false, p: 'enem-2023' }] };
  const porConteudo: SimuladoFeito = { sid: 'conteudo:mat:M01.1:1', titulo: 'x', modo: 'prova', ts: T0 + 50, seg: 9, acertos: 0, total: 1, porMateria: {}, itens: [{ m: 'mat', id: 'Pcerta', letra: 'B', ok: false }] };
  const casas = casasDoBanco(mats());
  const base = (): Estado => ({ ...estadoVazio(), simuladosFeitos: [antigo, porConteudo], mexidoEm: 7 });

  it('traz com a data da entrega; repetir não muda nada; o por conteúdo não é tocado', () => {
    const e = trazSimulados(base(), casas, IRMAS);
    expect(Object.fromEntries(Object.entries(e.materias.mat!.q).map(([id, x]) => [id, x.tent]))).toEqual({
      Pcerta: [{ letra: 'A', ok: true, ts: T0, seg: 0, ctx: 'simulado' }], Perrada: [{ letra: 'C', ok: false, ts: T0, seg: 0, ctx: 'simulado' }],
      Pbranco: [{ letra: null, ok: false, ts: T0, seg: 0, ctx: 'simulado' }], antiga: [{ letra: 'B', ok: false, ts: T0, seg: 0, ctx: 'simulado' }] });
    expect(e.simuladosFeitos.map((f) => f.naRevisao)).toEqual([1, undefined]);
    expect(e.simuladosFeitos[0].itens).toEqual(antigo.itens);
    expect(e.mexidoEm).toBe(7); // não é uma mudança do aluno
    expect(trazSimulados(e, casas, IRMAS)).toBe(e);
    // mesmo sem a marca (resultado que veio de uma cópia antiga), a tentativa do mesmo momento não se repete
    const semMarca = trazSimulados({ ...e, simuladosFeitos: [antigo, porConteudo] }, casas, IRMAS);
    expect(semMarca.materias).toEqual(e.materias);
  });

  it('dois aparelhos que trazem o mesmo simulado, juntados pela nuvem: uma tentativa só', () => {
    const a = trazSimulados(base(), casas, IRMAS), b = trazSimulados(base(), casas, IRMAS);
    for (const junto of [mesclaEstados(a, b), trazSimulados(mesclaEstados(base(), b), casas, IRMAS), trazSimulados(mesclaEstados(a, base()), casas, IRMAS)]) {
      expect(junto.simuladosFeitos).toHaveLength(2);
      for (const id of ['Pcerta', 'Perrada', 'Pbranco', 'antiga']) expect(junto.materias.mat!.q[id].tent, id).toHaveLength(1);
    }
  });

  it('"Continue de onde parou" fica no conteúdo que o aluno treinava, e não na última questão da prova', () => {
    const leve = [{ id: 'mat' as const, banco: mats()[0].banco, porSub: mats()[0].porSub }, { id: 'bio' as const, banco: [q('b1', 'B01.1'), q('b2', 'B01.1')], porSub: new Map([['B01.1', [q('b1', 'B01.1'), q('b2', 'B01.1')]]]) }];
    const e = base();
    e.materias = { bio: { q: { b1: { tent: [{ letra: 'A', ok: true, ts: T0 - 5000, seg: 9 }] } }, ult: 'b1', sims: [], flash: {}, flg: {}, sessoes: [] } };
    expect(ondeParouLeve(leve, trazSimulados(e, casas, IRMAS), (l) => l)).toMatchObject({ m: 'bio', prox: 'b2' });
  });
});

describe('questão em branco no simulado não é questão feita', () => {
  const agora = T0 + 3600e3;
  const e: Estado = { ...estadoVazio(), materias: { mat: { q: {
    Pcerta: { tent: [{ letra: 'A', ok: true, ts: T0, seg: 60 }] },
    Perrada: { tent: [{ letra: 'C', ok: false, ts: T0, seg: 60 }] },
    Pbranco: { tent: [{ letra: null, ok: false, ts: T0, seg: 0, ctx: 'simulado' }] },
    antiga: { tent: [{ letra: 'A', ok: true, ts: T0 - 9, seg: 60 }, { letra: null, ok: false, ts: T0, seg: 0, ctx: 'simulado' }] },
  }, ult: null, sims: [], flash: {}, flg: {}, sessoes: [] } } };
  const s = e.materias.mat!, mc = () => mats()[0];

  it('a Meta da semana, o desempenho e as telas da matéria dão o mesmo número de feitas', () => {
    expect(semana(e, agora).semana).toBe(3);
    expect(desempenhoPeriodo(e, 7, agora)).toEqual([{ m: 'mat', resolvidas: 3, acertos: 2 }]);
    expect(resumoMateria(mc(), s, agora)).toMatchObject({ feitas: 3, acertos: 2, tentativas: 3 });
    expect(progressoEscada(mc().banco, s)).toEqual({ total: 4, feitas: 3, certas: 2 });
    expect(desempenhoPorNivel(mc().banco, s)[0]).toMatchObject({ feitas: 3, certas: 2 });
    const comTema = { ...mc(), conteudo: { modulos: [{ id: 'M01', nome: 'M01', subs: [{ id: 'M01.1', nome: 'x' }] }] } } as never;
    expect(feitasDe(dominioMateria(comTema, s, undefined, agora).c)).toBe(3);
  });
  it('na revisão ela continua sendo um erro', () => {
    expect(resumoErros(mc(), s, agora).emRevisao).toBe(3);
    expect(resumoErros(mc(), s, agora).erros.find((x) => x.id === 'Pbranco')?.letra).toBeNull();
  });
  it('um dia só com questões em branco não entra nos dias seguidos', () => {
    const so = { ...estadoVazio(), materias: { mat: { ...s, q: { Pbranco: s.q.Pbranco } } } };
    expect(diasDeConstancia(so, agora)).toBe(0);
  });
});

const PUB = join(__dirname, '..', '..', 'public', 'conteudo');
describe.skipIf(!existsSync(join(PUB, 'duplicatas-provas.json')))('casa de cada questão no conteúdo de verdade', () => {
  it('no ENEM, toda questão com gabarito tem casa, menos as de matéria fora das nove', () => {
    const ler = (p: string) => JSON.parse(readFileSync(join(PUB, p), 'utf-8'));
    const indice = ler('indice-inicio.json') as { m: Record<MateriaId, [string][]> };
    const casas = casasDoBanco(Object.entries(indice.m).map(([id, l]) => ({ id: id as MateriaId, banco: l.map(([x]) => ({ id: x })) })));
    const irmas = ler('duplicatas-provas.json') as Record<string, string>;
    for (const ano of [2020, 2023, 2025]) for (const x of (ler(`provas/enem-${ano}/prova.json`) as ProvaCompleta).questoes) {
      if (!x.gab) continue;
      const casa = casaDoItem(x, casas, irmas);
      if (x.outraMateria) expect(casa, x.id).toBeNull(); else expect(casa, `${ano} q${x.n} ${x.id}`).not.toBeNull();
      if (irmas[x.id] && casa) expect(`${casa.m}/${casa.id}`).toBe(irmas[x.id]);
    }
  });
});
