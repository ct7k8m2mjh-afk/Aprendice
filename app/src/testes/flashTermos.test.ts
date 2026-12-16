import { describe, expect, it } from 'vitest';
import { achaTermos, ilustracaoDe } from '../ui/Cartoes';

// Flashcard "Revelação em camadas" (aprovado em 16/12/2026): "você usou" vale quando o termo essencial aparece na
// resposta, sem acento e sem diferença de maiúscula, como palavra inteira.
describe('termos essenciais no flashcard', () => {
  it('acha sem acento e sem maiúscula, com a posição do texto original', () => {
    const t = 'O meio e HIPOTONICO: a agua entra por osmose.';
    const a = achaTermos(t, ['hipotônico', 'osmose']);
    expect(a.map((x) => t.slice(x.ini, x.fim))).toEqual(['HIPOTONICO', 'osmose']);
  });
  it('não acha pedaço de palavra', () => {
    expect(achaTermos('Auxinas e ATPase', ['auxina', 'ATP'])).toEqual([]);
  });
  it('termo com acento no texto e sem no termo', () => {
    const t = 'Porque o meio é hipotônico.';
    const [x] = achaTermos(t, ['hipotonico']);
    expect(t.slice(x.ini, x.fim)).toBe('hipotônico');
  });
  it('só os cartões com ilustração aprovada têm a faixa, com texto alternativo', () => {
    expect(ilustracaoDe('bio-d001')?.alt).toMatch(/Hemácia/);
    expect(ilustracaoDe('bio-d001')?.url).toMatch(/ilustracoes\/flash\/bio-d001\.webp$/);
    expect(ilustracaoDe('bio-d010')).toBeNull();
  });
});
