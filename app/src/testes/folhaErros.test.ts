import { describe, expect, it } from 'vitest';
import { folhaErros, MAX_FILA } from '../logica/folhaErros';
import type { ErroAluno, ResumoErros } from '../logica/resumoErros';

const e = (id: string, hoje: boolean, extra: Partial<ErroAluno> = {}): ErroAluno => ({ id, letra: 'B', dica: false, ts: 0, hoje, vence: 0, ...extra });
const res = (primeira: string | null, erros: ErroAluno[]): ResumoErros =>
  ({ emRevisao: erros.length, hoje: erros.filter((x) => x.hoje).length, dias: [], proxima: null, conteudos: [], superadas: 0, primeira, erros });
const respondidas = (...ids: string[]) => (id: string) => ids.includes(id);

describe('folha e fila do bloco Revise seus erros', () => {
  it('com questão para hoje, a folha é a primeira da revisão (a que o clique abre)', () => {
    const f = folhaErros(res('c', [e('a', true), e('c', true), e('d', false)]), respondidas('a', 'c', 'd'));
    expect(f.folhaId).toBe('c');
    expect(f.erro?.id).toBe('c');
    expect(f.fila.map((x) => x.id)).toEqual(['a', 'd']);
    expect(f.nova).toBe(false);
  });
  it('a primeira de hoje é uma substituta de retirada: a folha é ela, marcada como nova, e os erros vão para a fila', () => {
    const f = folhaErros(res('x', [e('a', false)]), respondidas('a'));
    expect(f).toMatchObject({ folhaId: 'x', erro: null, nova: true });
    expect(f.fila.map((x) => x.id)).toEqual(['a']);
  });
  it('acerto com dica é questão da fila, nunca "nova"', () => {
    const f = folhaErros(res('a', [e('a', true, { letra: undefined, dica: true })]), respondidas('a'));
    expect(f).toMatchObject({ folhaId: 'a', nova: false });
    expect(f.erro?.dica).toBe(true);
  });
  it('sem questão para hoje, a folha é a próxima a voltar e nada abre', () => {
    const f = folhaErros(res(null, [e('a', false), e('b', false)]), respondidas('a', 'b'));
    expect(f).toMatchObject({ folhaId: 'a', nova: false });
  });
  it('sem erro nenhum, não há folha', () => {
    expect(folhaErros(res(null, []), respondidas())).toMatchObject({ folhaId: null, erro: null, fila: [], resto: 0 });
  });
  it(`a fila mostra até ${MAX_FILA} e conta o resto ("+N")`, () => {
    const erros = Array.from({ length: 10 }, (_, i) => e('q' + i, true));
    const f = folhaErros(res('q0', erros), () => true);
    expect(f.fila).toHaveLength(MAX_FILA);
    expect(f.resto).toBe(10 - 1 - MAX_FILA);
  });
  it('letra em branco segue para a folha como null', () => {
    expect(folhaErros(res('a', [e('a', true, { letra: null })]), () => true).erro?.letra).toBeNull();
  });
});
