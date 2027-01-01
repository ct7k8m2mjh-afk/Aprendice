import { describe, expect, it } from 'vitest';
import { perguntaETrecho, perguntaNoFim } from '../logica/transcricao';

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
  it('fala do termo sublinhado ou destacado logo acima: fica no texto (Pb717f68c, P61242eb9)', () => {
    expect(perguntaNoFim(tr('Texto.', '• “a sombra de __que__ espontaneamente se desfaz.” (Drummond)', 'Os termos sublinhados referem-se, respectivamente, a'))).toBeNull();
    expect(perguntaNoFim(tr('Texto.', 'Lê-se a frase: “Era conhecida como a menina que **corria**.”', 'Sobre o emprego do tempo verbal destacado na frase, é **CORRETO** afirmar que o verbo está no pretérito:'))).toBeNull();
    // o destaque está no texto, longe, e o negrito de cima é o título na linha da fonte: a pergunta muda de lado
    const q = 'A expressão destacada no final do trecho serve ao propósito de';
    expect(perguntaNoFim(tr('Texto com **palavra**.', 'RIBEIRO, D. **Pequeno manual antirracista**. São Paulo: Companhia das Letras, 2019. (Fragmento).', q))).toBe(q);
    // o destaque está na própria pergunta
    const q2 = 'Em “saiu **a** pé”, a palavra destacada é';
    expect(perguntaNoFim(tr('Texto.', 'Leia: “**corria**”.', q2))).toBe(q2);
  });
});

describe('o trecho citado vai com a pergunta para o painel (aprovado pelo dono em 01/01/2027, `trecho-no-painel`)', () => {
  const trecho = (...ts: string[]) => perguntaETrecho(tr(...ts))?.trecho?.map((p) => p.t);
  const q = 'Em relação à oração que o sucede, o trecho sublinhado expressa ideia de', c = '“__apesar de todos os esforços__, só conseguiram pescar um baú” (6º parágrafo)';
  it('o trecho logo acima e a pergunta que fala dele (P5f1d0cf)', () => {
    expect(perguntaETrecho(tr('Texto comprido.', '(~~Melhores poemas~~, 2005.)', c, q))).toEqual({ pergunta: q, trecho: [{ a: 'e', t: c }] });
  });
  it('a pergunta que não fala do trecho vai sozinha', () => {
    expect(perguntaETrecho(tr('Texto comprido.', c, 'O narrador do conto é'))).toEqual({ pergunta: 'O narrador do conto é' });
  });
  it('dois trechos, um embaixo do outro, vão juntos (Pb717f68c); se a pergunta fala de dois e só há um, tudo fica no texto', () => {
    const d = ['• “um só __que__ contém o resumo de tudo.”', '• “a sombra de __que__ se desfaz.”'], p = 'Os termos sublinhados referem-se, respectivamente, a';
    expect(trecho('Texto comprido.', '(Pelé, 2014.)', ...d, p)).toEqual(d);
    expect(perguntaETrecho(tr('Texto comprido.', '(Pelé, 2014.)', d[0], p))).toBeNull();
  });
  it('a frase que apresenta o trecho vai com ele (Pbb4fc961)', () => {
    const d = ['O primeiro período do Texto II diz o seguinte:', '“A pandemia trouxe um novo problema de saúde pública.”'];
    expect(trecho('Texto comprido.', ...d, 'Sobre esse segmento pode-se afirmar corretamente que')).toEqual(d);
  });
  it('fala do sublinhado que o texto perdeu: a questão abre na imagem da prova, e nada vai para o painel (P84ac7ddc)', () => {
    expect(perguntaETrecho(tr('Texto.', '“Embora a forma da mudança difira, creio que descobri.”', 'No contexto em que se insere, o trecho sublinhado expressa ideia de'))).toBeNull();
    expect(perguntaETrecho(tr('Texto.', '“__Embora a forma da mudança difira__, creio que descobri.”', 'No contexto em que se insere, o trecho sublinhado expressa ideia de'))?.trecho).toHaveLength(1);
  });
});
