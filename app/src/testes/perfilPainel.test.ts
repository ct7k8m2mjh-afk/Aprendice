import { describe, expect, it } from 'vitest';
import { andamentoMeta, estadoDaConta, limpaNome, metaDoDia, pedeConfirmacaoAoSair, textoRitmo } from '../logica/perfil';

describe('painel Meu perfil: meta', () => {
  it('ritmo por dia com os mesmos números do Início e do cadastro', () => {
    expect([70, 100, 150, 200, 300].map((m) => metaDoDia(m))).toEqual([10, 15, 22, 29, 43]);
    expect(textoRitmo(70)).toBe('10 por dia, o ritmo da Revisão do Início. Vale toda questão respondida.');
    expect(textoRitmo(150)).toBe('Cerca de 22 por dia, o ritmo da Revisão do Início. Vale toda questão respondida.');
    expect(textoRitmo(150, 5)).toBe('30 por dia de estudo, o ritmo da Revisão do Início. Vale toda questão respondida.');
    expect(textoRitmo(undefined)).toContain('Cerca de 22 por dia');
  });
  it('andamento desde segunda, quantas faltam e meta batida', () => {
    expect(andamentoMeta(61, 150, false)).toEqual({ feitas: 61, falta: 89, batida: false, fracao: 61 / 150, sufixo: 'desde segunda' });
    const b = andamentoMeta(160, 150, false);
    expect(b.batida).toBe(true);
    expect(b.falta).toBe(0);
    expect(b.fracao).toBe(1);
    expect(andamentoMeta(0, 70, true).sufixo).toBe('hoje');
    expect(andamentoMeta(10, undefined, false).falta).toBe(140);
  });
});

describe('painel Meu perfil: nome', () => {
  it('limpa espaços nas pontas e repetidos', () => {
    expect(limpaNome('  Ana   Clara  ')).toBe('Ana Clara');
    expect(limpaNome('   ')).toBe('');
  });
});

describe('painel Meu perfil: onde o progresso fica', () => {
  it('cada situação da conta tem sua frase', () => {
    expect(estadoDaConta({ fase: 'local', sinc: 'ok' }, true, false)).toMatchObject({ tipo: 'local', acao: 'baixar', aviso: false });
    expect(estadoDaConta({ fase: 'carregando', sinc: 'ok' }, true, false)?.tipo).toBe('abrindo');
    expect(estadoDaConta({ fase: 'nova-senha', sinc: 'ok' }, true, false)?.tipo).toBe('abrindo');
    expect(estadoDaConta({ fase: 'dentro', sinc: 'ok' }, true, false)).toMatchObject({ tipo: 'salvo', acao: null });
    expect(estadoDaConta({ fase: 'dentro', sinc: 'enviando' }, true, false)?.tipo).toBe('salvo');
    expect(estadoDaConta({ fase: 'dentro', sinc: 'enviando' }, true, true)?.tipo).toBe('salvando');
    expect(estadoDaConta({ fase: 'dentro', sinc: 'pendente' }, false, false)).toMatchObject({ tipo: 'sem-internet', aviso: true });
    expect(estadoDaConta({ fase: 'dentro', sinc: 'pendente' }, true, false)).toMatchObject({ tipo: 'sem-resposta', aviso: true });
    expect(estadoDaConta({ fase: 'fora', sinc: 'ok' }, true, false)).toBeNull();
  });
  it('o papel de admin não muda a faixa', () => {
    const aluno = estadoDaConta({ fase: 'dentro', sinc: 'ok', papel: 'aluno' } as never, true, false);
    const admin = estadoDaConta({ fase: 'dentro', sinc: 'ok', papel: 'admin' } as never, true, false);
    expect(admin).toEqual(aluno);
  });
  it('sair pede confirmação só com progresso que não subiu', () => {
    expect(pedeConfirmacaoAoSair({ fase: 'local', sinc: 'ok' }, false)).toBe(false);
    expect(pedeConfirmacaoAoSair({ fase: 'dentro', sinc: 'ok' }, false)).toBe(false);
    expect(pedeConfirmacaoAoSair({ fase: 'dentro', sinc: 'enviando' }, false)).toBe(false);
    expect(pedeConfirmacaoAoSair({ fase: 'dentro', sinc: 'enviando' }, true)).toBe(true);
    expect(pedeConfirmacaoAoSair({ fase: 'dentro', sinc: 'pendente' }, false)).toBe(true);
  });
});
