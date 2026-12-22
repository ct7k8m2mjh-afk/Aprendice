/**
 * Corretor dos flashcards: tolerar grafia, nunca palavra diferente (regra do dono, 16/12/2026). Defeitos achados na revisão
 * dos 559 cartões (coordenação, 22/12/2026):
 * - "Foi quase" largo demais: a palavra comum que abre muitos nomes ("lei", "ciclo", "solução") valia como a resposta;
 * - "não" e "menos" sozinhos davam certo em cartão de conectivo ("A menos que", "Se");
 * - masculino e feminino de palavras diferentes ("a menina" por "Meninos", "modo" por "Moda") passavam por erro de digitação;
 * - fórmula comparada como palavras soltas ("CH2" para CH₂=CH₂).
 */
import { describe, expect, it } from 'vitest';
import { criaCorretor } from '../logica/correcao';
import type { Flashcard } from '../dados/tipos';

const k = (id: string, frente: string, verso: string, aceita: string[] = [], quase: string[] = [], essencial: string[] = [verso]): Flashcard =>
  ({ id, mod: 'X', sub: 'X', frente, verso, aceita, quase, essencial });
function banca(m: string, cartoes: Flashcard[]) {
  const corr = criaCorretor(cartoes, [], m);
  return (id: string, r: string) => corr(cartoes.find((c) => c.id === id)!, r).veredito;
}

describe('"Foi quase" só com a palavra que diz qual é', () => {
  const his = banca('his', [
    k('his-1', 'Que lei de 1850 proibiu o tráfico de africanos?', 'Eusébio de Queirós', ['Lei Eusébio de Queirós'], ['Lei Feijó', 'Bill Aberdeen', 'Lei de Terras'], ['Eusébio']),
    k('his-2', 'Que poder dava ao imperador a palavra final sobre os outros?', 'Poder Moderador', ['Moderador'], ['Poder Executivo'], ['Moderador']),
  ]);
  const fis = banca('fis', [
    k('fis-1', 'Que lei dá o sentido da corrente induzida?', 'Lei de Lenz', ['Lenz'], ['lei de Faraday', 'indução eletromagnética'], ['Lenz']),
    k('fis-2', 'Que lei relaciona pressão e volume de um gás à temperatura constante?', 'Lei de Boyle', ['Boyle'], ['lei de Charles'], ['lei de Boyle']),
    k('fis-3', 'Que lei explica por que o corpo parado tende a ficar parado?', 'Inércia', [], ['segunda lei de Newton'], ['inércia']),
    k('fis-4', 'Que grandeza é igual nas bordas de duas polias ligadas por correia?', 'Velocidade linear', ['velocidade tangencial'], ['velocidade', 'velocidade angular'], ['linear']),
  ]);
  const bio = banca('bio', [
    k('bio-1', 'Que etapa quebra a glicose no citosol?', 'Glicólise', ['via glicolítica'], ['ciclo de Krebs', 'cadeia respiratória', 'fermentação'], ['glicólise']),
    k('bio-2', 'Que processo a mitocôndria realiza para produzir ATP?', 'Fosforilação oxidativa', [], ['respiração celular'], ['fosforilação oxidativa']),
  ]);
  it('outro nome com a mesma palavra comum é errado', () => {
    for (const r of ['Lei Áurea', 'Lei dos Sexagenários', 'lei', 'a lei', 'lei seca']) expect(his('his-1', r), r).toBe('errado');
    for (const r of ['Poder Legislativo', 'Que poder']) expect(his('his-2', r), r).toBe('errado');
    for (const r of ['lei de Newton', 'lei de Ohm', 'lei']) expect(fis('fis-1', r), r).toBe('errado');
    for (const r of ['lei de Coulomb', 'lei']) expect(fis('fis-2', r), r).toBe('errado');
    for (const r of ['segunda lei de Kepler', 'lei de Newton da gravitação universal', 'primeira lei']) expect(fis('fis-3', r), r).toBe('errado');
    for (const r of ['velocidade da luz', 'velocidade média']) expect(fis('fis-4', r), r).toBe('errado');
    for (const r of ['cadeia alimentar', 'ciclo da ureia', 'ciclo de Calvin', 'ciclo']) expect(bio('bio-1', r), r).toBe('errado');
  });
  it('a forma quase do cartão, inteira ou pela palavra que diz qual é, continua quase', () => {
    for (const r of ['Lei Feijó', 'lei feijo', 'Feijó', 'Bill Aberdeen', 'lei das terras']) expect(his('his-1', r), r).toBe('quase');
    expect(his('his-2', 'Poder Executivo')).toBe('quase');
    for (const r of ['lei de Faraday', 'Faraday', 'lei de Faraday-Neumann']) expect(fis('fis-1', r), r).toBe('quase');
    for (const r of ['velocidade', 'velocidade angular']) expect(fis('fis-4', r), r).toBe('quase');
    for (const r of ['ciclo de Krebs', 'Krebs', 'cadeia respiratória', 'fermentação']) expect(bio('bio-1', r), r).toBe('quase');
    for (const r of ['respiração', 'respiração celular', 'respiração aeróbica', 'fazer a respiração celular']) expect(bio('bio-2', r), r).toBe('quase');
  });
  it('a resposta incompleta e a mal digitada continuam quase', () => {
    const b = banca('bio', [
      k('bio-1', 'Que organela produz lipídios?', 'Retículo endoplasmático liso', ['REL'], ['retículo endoplasmático'], ['liso']),
      k('bio-2', 'Que organela tem ribossomos na membrana?', 'Retículo endoplasmático rugoso', ['retículo granuloso'], ['ribossomo'], ['rugoso']),
      k('bio-3', 'Que retículo guarda cálcio no músculo?', 'Retículo sarcoplasmático', [], ['ciclo de Krebs'], ['sarcoplasmático']),
    ]);
    expect(b('bio-1', 'retículo')).toBe('quase');
    for (const r of ['ciclo de rebs', 'ciclo de Kerbs', 'ciclod e Krebs']) expect(b('bio-3', r), r).toBe('quase');
    for (const r of ['retículo asrcoplasmático', 'retícul osarcoplasmático']) expect(b('bio-3', r), r).toBe('quase');
    expect(b('bio-3', 'que retículo')).toBe('errado');
  });
  it('a resposta certa não muda, e o nome próprio muito mal escrito continua quase', () => {
    for (const r of ['Lei Eusébio de Queirós', 'eusebio de queiros', 'Eusébio']) expect(his('his-1', r), r).toBe('certo');
    for (const r of ['é a lei de Lenz', 'é Lenz', 'o nome é lei de Lenz', 'lei de Lenz', 'Lenz', 'lei de lens']) expect(fis('fis-1', r), r).toBe('certo');
    expect(fis('fis-2', 'lei de boile')).toBe('certo');
    expect(fis('fis-2', 'lei de boeilee')).toBe('quase');
  });
});

describe('palavra vazia sozinha não é resposta', () => {
  const ing = banca('ing', [
    k('ing-1', 'Em ‘We will go unless it rains’, o que significa ‘unless’?', 'A menos que', ['a não ser que', 'salvo se', 'exceto se', 'se não'], ['até que', 'caso'], ['a menos que']),
    k('ing-2', 'Em ‘I don’t know whether she will come’, o que significa ‘whether’?', 'Se', ['se ou não'], ['quando', 'que'], ['se']),
    k('ing-3', 'Que ideia o prefixo ‘un-’ dá à palavra?', 'Negação', ['não', 'negativa'], [], ['negação']),
    k('ing-4', 'Em ‘hardly anything’, o que a expressão significa?', 'Quase nada', ['mais ou menos nada', 'praticamente nada'], ['nada'], ['quase nada']),
  ]);
  it('"não", "menos" e "mais" soltos são errados', () => {
    for (const r of ['não', 'nao', 'menos', 'mais', 'n', 'nem', 'ou não', 'que']) expect(ing('ing-1', r), r).toBe('errado');
    for (const r of ['não', 'ou não', 'menos']) expect(ing('ing-2', r), r).toBe('errado');
    for (const r of ['mais', 'mais ou menos']) expect(ing('ing-4', r), r).toBe('errado');
    const mal = banca('ing', [k('ing-1', 'O que ‘hardly’ significa?', 'Por pouco', ['mal', 'quase não'], [], ['por pouco'])]);
    expect(mal('ing-1', 'mais')).toBe('errado'); // não é o plural de "mal"
    expect(mal('ing-1', 'mal')).toBe('certo');
  });
  it('a forma inteira, ou só sem o "que" do fim, continua certa', () => {
    for (const r of ['a menos que', 'a menos', 'a não ser que', 'a nao ser', 'se não', 'salvo se']) expect(ing('ing-1', r), r).toBe('certo');
    for (const r of ['se', 'Se', 'se ou não']) expect(ing('ing-2', r), r).toBe('certo');
    expect(ing('ing-2', 'que')).toBe('quase');
    for (const r of ['não', 'nao', 'negação']) expect(ing('ing-3', r), r).toBe('certo');
  });
});

describe('masculino e feminino', () => {
  const ing = banca('ing', [k('ing-1', 'Em ‘The boys met the girl, but they left without her’, a quem ‘they’ se refere?', 'Meninos', ['os meninos', 'the boys', 'garotos', 'os garotos', 'rapazes'], ['eles'], ['meninos'])]);
  const mat = banca('mat', [
    k('mat-1', 'Que medida é o valor que mais se repete?', 'Moda', [], ['média'], ['moda']),
    k('mat-2', 'Que parte da circunferência liga o centro à borda?', 'Raio', [], ['diâmetro'], ['raio']),
    k('mat-3', 'Que curva tem equação do 2º grau?', 'Parábola', [], [], ['parábola']),
  ]);
  const qui = banca('qui', [
    k('qui-1', 'Que função orgânica tem nitrogênio ligado à carbonila?', 'Amida', [], ['amina'], ['amida']),
    k('qui-2', 'Como se classifica a reação que absorve calor?', 'Endotérmica', [], [], ['endotérmica']),
    k('qui-3', 'Para que lado o equilíbrio se desloca?', 'Direita', ['para a direita'], [], ['direita']),
  ]);
  it('palavra diferente é errado', () => {
    for (const r of ['a menina', 'as meninas', 'menina', 'a garota', 'garotas']) expect(ing('ing-1', r), r).toBe('errado');
    expect(mat('mat-1', 'modo')).toBe('errado');
    expect(mat('mat-2', 'raia')).toBe('errado');
    expect(qui('qui-1', 'amido')).toBe('errado');
    expect(qui('qui-3', 'direito')).toBe('certo'); // "lado direito"
  });
  it('concordância e plural da mesma palavra continuam certos', () => {
    for (const r of ['menino', 'meninos', 'o menino', 'garoto', 'mininos']) expect(ing('ing-1', r), r).toBe('certo');
    for (const r of ['endotérmico', 'endotermica', 'endotérmicas']) expect(qui('qui-2', r), r).toBe('certo');
    for (const r of ['moda', 'modas']) expect(mat('mat-1', r), r).toBe('certo');
    expect(mat('mat-3', 'parabolas')).toBe('certo');
  });
});

describe('fórmula é comparada inteira', () => {
  const qui = banca('qui', [
    k('qui-1', 'Qual é o monômero do polietileno?', 'Eteno', ['etileno', 'CH₂=CH₂', 'CH2=CH2', 'H2C=CH2', 'C₂H₄', 'C2H4'], ['CH2–CH2'], ['eteno']),
    k('qui-2', 'Que gás o alumínio libera em contato com a soda cáustica?', 'Hidrogênio', ['H₂', 'gás hidrogênio'], ['H+', 'íon hidrogênio'], ['hidrogênio']),
    k('qui-3', 'Que sal tem fórmula com sódio e o ânion do ácido acético?', 'Etanoato de sódio', ['CH₃COONa', 'CH3COO−Na+'], ['CH3COO-'], ['etanoato de sódio']),
    k('qui-4', 'Que ácido se forma quando o SO₃ reage com a água?', 'Ácido sulfúrico', ['H₂SO₄', 'H_2SO_4'], ['SO4'], ['sulfúrico']),
  ]);
  it('pedaço ou outra fórmula não é certo', () => {
    for (const r of ['CH2', 'CH₂', 'CH3', '(–CH₂–CH₂–)ₙ', '(-CH2-CH2-)n', 'CH2CH2CH2', 'C2H6']) expect(qui('qui-1', r), r).not.toBe('certo');
    for (const r of ['H', 'H2O', 'H2O2']) expect(qui('qui-2', r), r).not.toBe('certo');
    for (const r of ['H2SO3', 'H2S']) expect(qui('qui-4', r), r).toBe('errado');
  });
  it('a fórmula inteira, com ou sem índice, espaço ou maiúscula, é certa', () => {
    for (const r of ['CH2=CH2', 'CH₂ = CH₂', 'ch2=ch2', 'H2C=CH2', 'C2H4', 'c2h4', 'C 2 H 4']) expect(qui('qui-1', r), r).toBe('certo');
    for (const r of ['H2', 'h2', 'H₂', 'gás H2']) expect(qui('qui-2', r), r).toBe('certo');
    for (const r of ['CH3COONa', 'CH3COO-Na+', 'ch3coona']) expect(qui('qui-3', r), r).toBe('certo');
    for (const r of ['H2SO4', 'h2so4', 'H₂SO₄', 'ácido sulfúrico (H2SO4)']) expect(qui('qui-4', r), r).toBe('certo');
    expect(qui('qui-4', 'SO4')).toBe('quase');
  });
});
