// "Informar a data" no lugar (dono, 03/12/2026): a data vale no perfil pela mesma regra de Meu perfil.
import { beforeEach, describe, expect, it } from 'vitest';
import { estadoVazio } from '../estado/tipos';
import { pegaEstado, substituiSemMarcar } from '../estado/loja';
import { salvaDataProva } from '../ui/DataProvaNoLugar';

describe('salvaDataProva', () => {
  beforeEach(() => {
    localStorage.clear();
    const e = estadoVazio();
    substituiSemMarcar({ ...e, perfil: { nome: 'A', provasAlvo: ['enem', 'fuvest'], email: 'a@x.com', meta: 150, criadoEm: 1, datasProva: { fuvest: '2027-11-21' } } as NonNullable<typeof e.perfil> });
  });
  it('grava a data sem apagar as outras', () => {
    salvaDataProva('enem', '2027-11-07');
    expect(pegaEstado().perfil?.datasProva).toEqual({ fuvest: '2027-11-21', enem: '2027-11-07' });
  });
  it('valor vazio apaga a data daquela prova', () => {
    salvaDataProva('fuvest', '');
    expect(pegaEstado().perfil?.datasProva).toEqual({});
  });
  it('sem perfil não faz nada', () => {
    substituiSemMarcar(estadoVazio());
    salvaDataProva('enem', '2027-11-07');
    expect(pegaEstado().perfil).toBeFalsy();
  });
});
