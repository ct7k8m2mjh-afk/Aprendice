// Revisão funcional de 15/12/2026: Zerar progresso só zera o progresso desta conta; a frase do tema não é cortada em
// abreviações; simulado sem questão anulada; outra quantidade no simulado por conteúdo é outro simulado.
import { beforeEach, describe, expect, it } from 'vitest';
import { estadoVazio, type Estado } from '../estado/tipos';
import { pegaEstado, substituiSemMarcar, zera } from '../estado/loja';
import { dasOutrasContas } from '../estado/conta';
import { primeiraFrase } from '../telas/Tema';
import { planoDaProva, planoDoConteudo, sidConteudoSemQtd } from '../logica/simulados';
import type { ProvaCompleta } from '../dados/provasCompletas';
import type { Questao } from '../dados/tipos';

const perfil = { nome: 'Ana', email: 'ana@x.com', provasAlvo: ['fuvest'], meta: 150, criadoEm: 1 };
const comQ = (e: Estado): Estado => ({ ...e, materias: { bio: { q: { P1: { tent: [{ letra: 'A', ok: true, ts: 1, seg: 9 }] } }, ult: null, sims: [], flash: {}, flg: {}, sessoes: [], revs: {}, geral: {} } } });

describe('Zerar progresso', () => {
  beforeEach(() => { localStorage.clear(); substituiSemMarcar(estadoVazio()); });
  it('zera só o progresso; perfil, senha e o que é de outras contas ficam', () => {
    const bia = { ...perfil, nome: 'Bia', email: 'bia@x.com' };
    substituiSemMarcar(comQ({ ...estadoVazio(), perfil, perfisSalvos: { 'bia@x.com': bia },
      progressosSalvos: { 'bia@x.com': { materias: comQ(estadoVazio()).materias, simulado: null, simuladosFeitos: [], treino: {}, treinoMisto: null } },
      senhasLocais: { 'ana@x.com': 'h-ana', 'bia@x.com': 'h-bia' } }));
    zera();
    const e = pegaEstado();
    expect(Object.keys(e.materias)).toHaveLength(0);
    expect(e.perfil?.nome).toBe('Ana');
    expect(e.perfisSalvos?.['bia@x.com']?.nome).toBe('Bia');
    expect(e.progressosSalvos?.['bia@x.com']?.materias.bio?.q.P1).toBeDefined();
    expect(e.senhasLocais).toEqual({ 'ana@x.com': 'h-ana', 'bia@x.com': 'h-bia' });
  });
  it('dasOutrasContas tira só a conta pedida (e-mail sem diferença de maiúsculas)', () => {
    const e = { ...estadoVazio(), perfisSalvos: { 'ana@x.com': perfil }, senhasLocais: { 'ana@x.com': 'a', 'bia@x.com': 'b' } };
    expect(dasOutrasContas(e, ' Ana@X.com ')).toEqual({ perfisSalvos: {}, progressosSalvos: {}, senhasLocais: { 'bia@x.com': 'b' } });
  });
});

describe('primeira frase do tema', () => {
  it('não corta em abreviações', () => {
    expect(primeiraFrase('Nos séc. XV e XVI, Portugal e depois a Espanha lideraram. Depois veio a Holanda.')).toBe('Nos séc. XV e XVI, Portugal e depois a Espanha lideraram.');
    expect(primeiraFrase('D. Pedro I dissolveu a Constituinte. Em 1824 outorgou outra.')).toBe('D. Pedro I dissolveu a Constituinte.');
    expect(primeiraFrase('O Iluminismo (c. 1680–1780) defendeu a razão. Depois...')).toBe('O Iluminismo (c. 1680–1780) defendeu a razão.');
  });
  it('continua cortando no fim de frase de verdade', () => {
    expect(primeiraFrase('Genes ligados ao sexo ficam no X sem correspondente no Y. O homem tem um só X.')).toBe('Genes ligados ao sexo ficam no X sem correspondente no Y.');
    expect(primeiraFrase('A república aristocrática começou em 509 a.C. Os plebeus lutaram.')).toBe('A república aristocrática começou em 509 a.C.');
    expect(primeiraFrase('Uma frase só')).toBe('Uma frase só');
  });
});

describe('simulados', () => {
  it('a prova inteira deixa de fora a questão sem gabarito (anulada)', () => {
    const p = { id: 'x-2024', titulo: 'X 2024', questoes: [
      { id: 'Q1', n: 1, area: 'Biologia', materia: 'bio', gab: 'A' },
      { id: 'Q2', n: 2, area: 'Biologia', materia: 'bio', gab: null },
    ] } as unknown as ProvaCompleta;
    expect(planoDaProva(p).itens.map((x) => x.id)).toEqual(['Q1']);
  });
  it('a prova com anulada continua com o tempo oficial', () => {
    const p = { id: 'x-2024', titulo: 'X 2024', duracao_horas: 1, total_oficial: 2, questoes: [
      { id: 'Q1', n: 1, area: 'Biologia', materia: 'bio', gab: 'A' },
      { id: 'Q2', n: 2, area: 'Biologia', materia: 'bio', gab: null },
    ] } as unknown as ProvaCompleta;
    expect(planoDaProva(p).limiteSeg).toBe(3600);
  });
  it('outra quantidade dos mesmos conteúdos é outro simulado; o sid antigo (sem quantidade) é reconhecido', () => {
    const banco = Array.from({ length: 30 }, (_, i) => ({ id: 'a' + i, sub: 'B01.1', dif: 3, escola: 'ENEM', modulo: 'B01' }) as Questao);
    const p10 = planoDoConteudo('bio', banco, ['B01.1'], 10, {}, { rnd: () => 0.5 });
    const p20 = planoDoConteudo('bio', banco, ['B01.1'], 20, {}, { rnd: () => 0.5 });
    expect(p10.sid).not.toBe(p20.sid);
    expect(sidConteudoSemQtd(p10.sid)).toBe('conteudo:bio:B01.1');
    expect(sidConteudoSemQtd('prova:x-2024')).toBeNull();
  });
});
