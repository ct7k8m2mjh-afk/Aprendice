import { describe, expect, it } from 'vitest';
import { perguntaNoFim } from '../logica/transcricao';

const tr = (...ts: string[]) => ({ enun: ts.map((t) => ({ a: 'e' as const, t })), alts: {} });

describe('pergunta no painel, junto das alternativas (30/12/2026)', () => {
  it('é o último parágrafo do texto, com as palavras da prova', () => {
    expect(perguntaNoFim(tr('Texto comprido.', '**De acordo com o texto, assinale a alternativa correta.**'))).toBe('**De acordo com o texto, assinale a alternativa correta.**');
  });
  it('questão de um parágrafo só fica inteira no texto', () => { expect(perguntaNoFim(tr('Qual é a capital?'))).toBeNull(); });
  it('fonte do texto e item de lista não são pergunta', () => {
    for (const t of ['Disponível em: https://exemplo.br. Acesso em: 12 jan. 2023.', '(José de Alencar, ~~O sertanejo~~.)', 'IV. As reformas de Sólon contiveram as agitações sociais.', '( ) A crônica é um gênero.', '3) O sal é iônico.'])
      expect(perguntaNoFim(tr('Texto.', t)), t).toBeNull();
  });
  it('a pergunta nunca aparece pela metade: com o comando no parágrafo de cima, tudo fica no texto', () => {
    expect(perguntaNoFim(tr('Texto.', 'Marque a alternativa **INCORRETA**.', 'Os contos da obra narram'))).toBeNull();
    expect(perguntaNoFim(tr('Texto.', 'Which of the following statements represents one of the main ideas?', 'Mark the only **CORRECT** alternative.'))).toBeNull();
    expect(perguntaNoFim(tr('Leia o texto para responder às questões de 11 a 15.', 'Texto.', 'O termo “figure” refere-se a'))).toBe('O termo “figure” refere-se a');
  });
  it('lista sem pontuação, dados da conta e trecho citado não são pergunta', () => {
    for (const t of ['IV Intencionalidade é a direção da consciência para algo.', 'Dados: massa molar da água = 18 g/mol', '“Um exemplo comum disso é a entrevista de emprego com os colegas”.', 'O texto fala de um rio.', 'Nesse segmento, a autora defende que', 'Essa passagem inicia', 'Sobre esse segmento, é correto afirmar que', 'Com base nesse trecho, assinale a alternativa correta.'])
      expect(perguntaNoFim(tr('Texto.', t)), t).toBeNull();
  });
  it('parágrafo alinhado à direita (autor) ou comprido demais fica no texto', () => {
    expect(perguntaNoFim({ enun: [{ a: 'e', t: 'x' }, { a: 'd', t: 'Clarice Lispector' }], alts: {} })).toBeNull();
    expect(perguntaNoFim(tr('Texto.', 'a'.repeat(421)))).toBeNull();
  });
  it('fala do trecho citado logo acima, no meio da frase: fica no texto, junto dele (Pf5fd9d0, 01/01/2027)', () => {
    const q = 'Ao passar a oração sublinhada nesse trecho para a voz passiva analítica, teremos:';
    expect(perguntaNoFim(tr('Texto comprido.', 'Observe o trecho do texto: “e assim **__recebi o livro__** na mão(...)”', q))).toBeNull();
    expect(perguntaNoFim(tr('Texto comprido.', '“Ei-la: a evolução produziu o animal homem.”', 'Ao se transpor esse trecho para a voz passiva, a forma verbal resultante será:'))).toBeNull();
    // o trecho é o texto inteiro, e o parágrafo de cima é a fonte: a pergunta pode mudar de lado
    expect(perguntaNoFim(tr('Texto comprido.', '(~~Dois irmãos~~, 2000.)', 'Os acontecimentos descritos neste trecho'))).toBe('Os acontecimentos descritos neste trecho');
  });
});
