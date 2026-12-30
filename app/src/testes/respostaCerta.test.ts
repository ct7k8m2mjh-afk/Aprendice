import { describe, expect, it } from 'vitest';
import { partesDaResposta } from '../ui/Resolucao';

// "O que importa é maior" (dono, 30/12/2026): a letra e a resposta saem do texto dos dados sem perder nada
describe('a resposta certa em letra grande', () => {
  it('separa a letra e a resposta; quanto mais curta a resposta, maior a letra', () => {
    expect(partesDaResposta('Alternativa B — 3/10')).toEqual({ letra: 'B', resto: '3/10', porte: 'curta' });
    expect(partesDaResposta('Alternativa C: o rio Uruguai corre para o sul do país.')).toMatchObject({ letra: 'C', resto: 'o rio Uruguai corre para o sul do país.', porte: 'media' });
    expect(partesDaResposta('Alternativa D — o letramento das mulheres e a transformação cultural que veio com ele.')).toMatchObject({ letra: 'D', porte: 'longa' });
    expect(partesDaResposta('Alternativa A — 9 vermelhas : 7 brancas.')).toMatchObject({ letra: 'A', porte: 'media' }); // 24 letras em 29 px quebravam em duas linhas
    expect(partesDaResposta('Alternativa E.')).toMatchObject({ letra: 'E', resto: '' });
  });
  it('texto fora do formato fica inteiro', () => {
    const s = 'Alternativa C (a incorreta): a Bacia do Paraná não está inteira em território brasileiro.';
    expect(partesDaResposta(s)).toMatchObject({ letra: null, resto: s });
    expect(partesDaResposta('Alternativas B e D')).toMatchObject({ letra: null });
  });
});
