import { describe, expect, it } from 'vitest';
import { folhaErros } from '../logica/folhaErros';
import type { ErroAluno, ResumoErros } from '../logica/resumoErros';

const e = (id: string, hoje: boolean, extra: Partial<ErroAluno> = {}): ErroAluno => ({ id, letra: 'B', dica: false, ts: 0, hoje, vence: 0, nErros: 1, acertos: 0, ...extra });
const res = (primeira: string | null, erros: ErroAluno[]): ResumoErros =>
  ({ emRevisao: erros.length, hoje: erros.filter((x) => x.hoje).length, dias: [], proxima: null, conteudos: [], superadas: 0, primeira, erros });

describe('folha do bloco Revise seus erros', () => {
  it('com questão para hoje, a folha é a primeira da revisão (a que o clique abre)', () => {
    const f = folhaErros(res('c', [e('a', true), e('c', true), e('d', false)]));
    expect(f.folhaId).toBe('c');
    expect(f.erro?.id).toBe('c');
    expect(f.substituta).toBe(false);
  });
  it('a primeira de hoje é uma substituta de retirada: a folha é ela, marcada como substituta', () => {
    const f = folhaErros(res('x', [e('a', false)]));
    expect(f).toMatchObject({ folhaId: 'x', erro: null, substituta: true });
  });
  it('acerto com dica é erro da folha, nunca substituta', () => {
    const f = folhaErros(res('a', [e('a', true, { letra: undefined, dica: true })]));
    expect(f).toMatchObject({ folhaId: 'a', substituta: false });
    expect(f.erro?.dica).toBe(true);
  });
  it('sem questão para hoje, a folha é a próxima a voltar e nada abre', () => {
    const f = folhaErros(res(null, [e('a', false), e('b', false)]));
    expect(f).toMatchObject({ folhaId: 'a', substituta: false });
  });
  it('a primeira que já está nos erros com volta futura é substituta, não o erro dela', () => {
    const f = folhaErros(res('a', [e('a', false), e('b', true)]));
    expect(f).toMatchObject({ folhaId: 'b', substituta: false });
    const s = folhaErros(res('a', [e('a', false)]));
    expect(s).toMatchObject({ folhaId: 'a', erro: null, substituta: true });
  });
  it('sem erro nenhum, não há folha', () => {
    expect(folhaErros(res(null, []))).toMatchObject({ folhaId: null, erro: null, substituta: false });
  });
  it('letra em branco segue para a folha como null', () => {
    expect(folhaErros(res('a', [e('a', true, { letra: null })])).erro?.letra).toBeNull();
  });
});
