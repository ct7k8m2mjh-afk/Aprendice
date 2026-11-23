// "No caderno" da teoria: frase longa sem sinal de conta fica na letra do texto (dono, 23/11/2026; materias-3 T3)
import { describe, expect, it } from 'vitest';
import { fraseLongaSemConta } from '../logica/fracao';

describe('fraseLongaSemConta', () => {
  it('frase acima de 8 palavras, sem sinal de conta, é texto', () => {
    expect(fraseLongaSemConta('inversa: dobrando uma, a outra cai à metade (produto constante) → inverte uma das razões')).toBe(true);
    expect(fraseLongaSemConta('tabela: valor da célula dividido pelo total da linha ou coluna dada')).toBe(true);
    expect(fraseLongaSemConta('força proporcional ao produto das cargas e ao inverso de d²')).toBe(true);
  });
  it('frase curta ou com sinal de conta continua na letra da lista', () => {
    expect(fraseLongaSemConta('degenerado: vários códons para o mesmo aminoácido')).toBe(false);
    expect(fraseLongaSemConta('Q > 0: campo sai; Q < 0: campo entra; q < 0 sente força oposta ao campo')).toBe(false);
    expect(fraseLongaSemConta('b = f(0): onde a reta corta o eixo y')).toBe(false);
    expect(fraseLongaSemConta('a razão entre o cateto oposto e a hipotenusa vale sen/cos do ângulo')).toBe(false);
    expect(fraseLongaSemConta('raiz: x = −b/a')).toBe(false);
  });
});
