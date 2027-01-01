// As questões marcadas em "Revisar depois" têm um lugar: a página da matéria (proposta `questoes-marcadas-casa`).
import { beforeEach, describe, expect, it } from 'vitest';
import type { Questao } from '../dados/tipos';
import type { MateriaCarregada } from '../dados/conteudo';
import { estadoVazio, type EstadoMateria } from '../estado/tipos';
import { mesclaQ } from '../estado/migracao';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';
import { conteudoMarcada, esqueceSessao, guardaSessao, marcadasDe, marcadasPorSituacao, sessaoMarcadas, situacao } from '../logica/marcadas';
import { alternaMarcada } from '../telas/Questao';

const q = (id: string, modulo: string, mais: Partial<Questao> = {}) => ({ id, modulo, sub: modulo + '.1', escola: 'Fuvest', ano: '2023', n: '1', ...mais } as Questao);
const mc = { banco: [q('a', 'M01'), q('b', 'M02'), q('c', 'M01'), q('d', 'M03')], conteudo: { modulos: [{ id: 'M01', nome: 'frações' }, { id: 'M02', nome: 'juros' }] } } as unknown as MateriaCarregada;
const t = (ok: boolean) => ({ letra: 'A' as const, ok, ts: 1, seg: 9 });
const s = (x: EstadoMateria['q']) => ({ q: x });

describe('questões marcadas', () => {
  it('a última marcada vem primeiro; as antigas, sem data, ficam no fim', () => {
    const e = s({ a: { tent: [], rev: true }, b: { tent: [], rev: true, revEm: 5 }, c: { tent: [], rev: true, revEm: 9 }, d: { tent: [], rev: false } });
    expect(marcadasDe(mc, e).map((x) => x.id)).toEqual(['c', 'b', 'a']);
  });
  it('o conteúdo só aparece depois de respondida, e nunca quando entrega a resposta de uma que vai ser refeita', () => {
    expect(conteudoMarcada(mc.banco[0], { tent: [], rev: true }, 'frações')).toBe('');
    expect(conteudoMarcada(mc.banco[0], { tent: [t(true)], rev: true }, 'frações')).toBe('Frações');
    expect(conteudoMarcada(q('a', 'M01', { ent: 1 } as Partial<Questao>), { tent: [t(true)], rev: true }, 'frações')).toBe(''); // acertada também: a marcada abre em branco
  });
  it('a lista separa pelo que houve da última vez, sem dizer o tema', () => {
    const e = s({ a: { tent: [t(true)], rev: true }, b: { tent: [], rev: true, revEm: 5 }, c: { tent: [t(false)], rev: true }, d: { tent: [], rev: true, revEm: 9 } });
    expect(marcadasPorSituacao(mc, e).map((g) => [g.id, g.l.map((y) => y.id)])).toEqual([['errada', ['c']], ['nova', ['d', 'b']], ['certa', ['a']]]);
  });
  it('a sessão aberta guarda a ordem ao recarregar, só na matéria dela, e acaba na volta à lista', () => {
    guardaSessao('mat', ['c', 'a']); expect(sessaoMarcadas('mat')).toEqual(['c', 'a']); expect(sessaoMarcadas('bio')).toEqual([]);
    esqueceSessao(); expect(sessaoMarcadas('mat')).toEqual([]);
  });
  it('diz como foi a última vez', () => {
    expect([undefined, { tent: [] }, { tent: [t(false), t(true)] }, { tent: [t(false)] }].map(situacao)).toEqual(['nova', 'nova', 'certa', 'errada']);
  });
});

describe('marcar e tirar a marca', () => {
  beforeEach(() => { localStorage.clear(); substituiSemMarcar(estadoVazio()); });
  it('guarda quando foi e não mexe nas respostas', () => {
    const e = estadoVazio(); e.materias = { mat: { q: { a: { tent: [t(true)] } }, ult: null, sims: [], flash: {}, flg: {}, sessoes: [] } }; substituiSemMarcar(e);
    alternaMarcada('mat', 'a');
    const x = pegaEstado().materias.mat!.q.a;
    expect(x.rev).toBe(true); expect(x.revEm).toBeGreaterThan(0); expect(x.tent).toHaveLength(1);
    alternaMarcada('mat', 'a');
    expect(pegaEstado().materias.mat!.q.a).toEqual({ tent: [t(true)], rev: false });
  });
  it('ao juntar dois aparelhos, a marca e a data ficam', () => {
    expect(mesclaQ({ a: { tent: [], rev: true, revEm: 3 } }, { a: { tent: [], rev: false }, b: { tent: [], rev: true, revEm: 7 } })).toEqual({ a: { tent: [], rev: true, revEm: 3 }, b: { tent: [], rev: true, revEm: 7 } });
    expect(mesclaQ({ a: { tent: [], rev: true } }, { a: { tent: [], rev: true } })).toEqual({ a: { tent: [], rev: true } });
  });
});
