// "Sair da conta" não apaga o perfil (revisão de 19/11/2026, casca 38) e o perfil só volta para a mesma conta
// (privacidade, revisão de 20/11/2026, casca N5)
import { describe, expect, it } from 'vitest';
import { abreContaNova, saiDaConta, voltaAConta } from '../estado/conta';
import { migraEstado } from '../estado/migracao';
import { estadoVazio, type Estado } from '../estado/tipos';

const perfil = { nome: 'Ana', email: 'ana@x.com', provasAlvo: ['fuvest', 'unesp'], meta: 300, criadoEm: 1, datasProva: { fuvest: '2026-11-22' } };

describe('sair e entrar de novo', () => {
  const e0: Estado = { ...estadoVazio(), perfil, materias: { bio: { q: { P1: { tent: [{ ok: true, ts: 1, seg: 30 }] } } } as never } };
  const fora = saiDaConta(e0);
  it('sair tira o aluno da conta e guarda o perfil e o progresso com o e-mail (revisão funcional, 02/12/2026)', () => {
    expect(fora.perfil).toBeNull();
    expect(fora.perfisSalvos?.['ana@x.com']).toEqual(perfil);
    expect(fora.progressosSalvos?.['ana@x.com']?.materias).toBe(e0.materias);
    expect(fora.materias).toEqual({});
  });
  it('entrar de novo com o mesmo e-mail devolve nome, provas-alvo, datas, meta e o progresso', () => {
    const dentro = voltaAConta(fora, 'ana@x.com')!;
    expect(dentro.perfil).toEqual(perfil);
    expect(dentro.materias).toBe(e0.materias);
    expect(dentro.perfisSalvos?.['ana@x.com']).toBeUndefined();
    expect(dentro.progressosSalvos?.['ana@x.com']).toBeUndefined();
  });
  it('outra pessoa que cria conta no mesmo aparelho começa do zero, e o progresso de quem saiu continua guardado', () => {
    const nova = abreContaNova(fora);
    expect(nova.materias).toEqual({});
    expect(nova.progressosSalvos?.['ana@x.com']?.materias).toBe(e0.materias);
  });
  it('progresso solto de antes desta regra vai para a conta guardada dele quando outra pessoa cria conta', () => {
    const antigo: Estado = { ...e0, perfil: null, perfisSalvos: { 'ana@x.com': perfil } };
    const nova = abreContaNova(antigo);
    expect(nova.materias).toEqual({});
    expect(voltaAConta(nova, 'ana@x.com')!.materias).toBe(e0.materias);
  });
  it('sem conta guardada, o progresso anterior às contas fica com quem entrar (nada se perde)', () => {
    const solto: Estado = { ...e0, perfil: null };
    expect(abreContaNova(solto).materias).toBe(e0.materias);
  });
  it('o mesmo e-mail com maiúsculas ou espaços é a mesma conta', () => {
    expect(voltaAConta(fora, '  Ana@X.com ')!.perfil!.nome).toBe('Ana');
  });
  it('sem perfil guardado é conta nova: segue as boas-vindas', () => {
    expect(voltaAConta(estadoVazio(), 'novo@x.com')).toBeNull();
  });
  it('o perfil guardado sobrevive à migração do estado salvo', () => {
    const m = migraEstado(JSON.parse(JSON.stringify(fora)));
    expect(m.perfisSalvos?.['ana@x.com']).toEqual(perfil);
  });
});

describe('privacidade: outra conta no mesmo aparelho', () => {
  const fora = saiDaConta({ ...estadoVazio(), perfil });
  it('entrar com OUTRO e-mail não herda nome, provas-alvo, datas nem meta', () => {
    expect(voltaAConta(fora, 'outra.pessoa@exemplo.com')).toBeNull();
  });
  it('e-mail vazio não abre perfil nenhum', () => {
    expect(voltaAConta(fora, '  ')).toBeNull();
  });
  it('duas contas guardadas: cada uma recebe só o seu perfil', () => {
    const bia = { ...perfil, nome: 'Bia', email: 'bia@x.com', provasAlvo: ['enem'], meta: 100, datasProva: {} };
    const dentroBia = { ...fora, perfil: bia };
    const foraDasDuas = saiDaConta(dentroBia);
    expect(voltaAConta(foraDasDuas, 'bia@x.com')!.perfil).toEqual(bia);
    const ana = voltaAConta(foraDasDuas, 'ana@x.com')!;
    expect(ana.perfil).toEqual(perfil);
    expect(ana.perfisSalvos?.['bia@x.com']).toEqual(bia);
  });
  it('estado antigo com `perfilSalvo` único: só volta para o e-mail dele', () => {
    const antigo: Estado = { ...estadoVazio(), perfilSalvo: perfil };
    expect(voltaAConta(antigo, 'outra@x.com')).toBeNull();
    const ok = voltaAConta(antigo, 'ana@x.com')!;
    expect(ok.perfil).toEqual(perfil);
    expect(ok.perfilSalvo).toBeNull();
  });
});
