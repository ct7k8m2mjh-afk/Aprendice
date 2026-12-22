/**
 * Fórmula química pela metade (aviso do dono em 22/12/2026: respondeu "SO4" para "Que ácido se forma quando o SO₃ reage
 * com a água?" e o cartão disse "Você errou"). "SO4" é o íon sulfato, não o ácido sulfúrico (H₂SO₄): não pode valer
 * "certo" (princípio 3), mas é resposta aparentada e vale "Foi quase". A fórmula inteira continua "certo" e a fórmula de
 * outro composto continua "errado".
 */
import { describe, expect, it } from 'vitest';
import { criaCorretor, formulaPelaMetade } from '../logica/correcao';
import type { Flashcard } from '../dados/tipos';

const k = (id: string, frente: string, verso: string, aceita: string[] = [], quase: string[] = [], essencial: string[] = [verso]): Flashcard =>
  ({ id, mod: 'Q03', sub: 'Q03.2', frente, verso, aceita, quase, essencial });
const QUI = [
  k('qui-d002', 'Que ácido se forma quando o SO₃ reage com a água?', 'Ácido sulfúrico', ['H₂SO₄', 'H2SO4', 'H_2SO_4'], [], ['sulfúrico']),
  k('qui-d017', 'Que sal se forma na neutralização total do H₂SO₄ com NaOH?', 'Sulfato de sódio', ['Na₂SO₄', 'Na2SO4', 'Na_2SO_4'], ['bissulfato de sódio', 'NaHSO4'], ['sulfato']),
  k('qui-z3', 'Qual o gás liberado na respiração celular?', 'Gás carbônico', ['CO₂', 'CO2', 'dióxido de carbono']),
];
const corr = criaCorretor(QUI, [], 'qui');
const v = (id: string, r: string) => corr(QUI.find((c) => c.id === id)!, r).veredito;

describe('fórmula química pela metade vale "Foi quase"', () => {
  it('a fórmula inteira é certa, com ou sem índice subscrito, em maiúscula ou minúscula', () => {
    for (const r of ['H2SO4', 'H₂SO₄', 'h2so4', 'ácido sulfúrico', 'acido sulfurico']) expect(v('qui-d002', r), r).toBe('certo');
  });
  it('o ânion sem o hidrogênio ("SO4") é quase, nunca certo', () => {
    for (const r of ['SO4', 'so4', 'SO₄', ' SO4 ']) expect(v('qui-d002', r), r).toBe('quase');
    expect(v('qui-d017', 'SO4')).toBe('quase');
  });
  it('outra fórmula, pedaço pequeno demais ou palavra comum continuam errados', () => {
    for (const r of ['H2SO3', 'SO3', 'SO2', 'H2S', 'H2SO', 'O4', 'H2', 'HCl', '2SO4']) expect(v('qui-d002', r), r).toBe('errado');
    for (const r of ['CO', 'O2', 'C']) expect(v('qui-z3', r), r).toBe('errado');
  });
  it('só vale para forma aceita que é fórmula com índice', () => {
    expect(formulaPelaMetade('SO4', ['H₂SO₄'])).toBe(true);
    expect(formulaPelaMetade('HCO3', ['NaHCO3'])).toBe(true);
    expect(formulaPelaMetade('sulf', ['Ácido sulfúrico'])).toBe(false);
    expect(formulaPelaMetade('H2SO4', ['H2SO4'])).toBe(false);
    expect(formulaPelaMetade('Aci', ['Acido'])).toBe(false);
    expect(formulaPelaMetade('a2SO4', ['Na2SO4'])).toBe(false);
  });
});
