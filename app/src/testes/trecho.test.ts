import { describe, expect, it } from 'vitest';
import { MAX_TRECHO, trechoDaQuestao } from '../logica/trecho';

const tr = (...t: string[]) => ({ transcricao: { enun: t.map((x) => ({ a: 'e' as const, t: x })), alts: {} } });

describe('trecho do enunciado no bloco Revise seus erros', () => {
  it('questão sem transcrição (só print) não tem trecho', () => {
    expect(trechoDaQuestao({})).toBeNull();
    expect(trechoDaQuestao(tr())).toBeNull();
  });
  it('pula cabeçalho, número da questão, instrução e rótulo, e pega o primeiro parágrafo de texto inteiro', () => {
    expect(trechoDaQuestao(tr('BIOLOGIA - QUESTÕES 01 A 15', 'Leia o texto a seguir.', 'A hemofilia é uma doença genética ligada ao cromossomo X.'))).toBe('A hemofilia é uma doença genética ligada ao cromossomo X.');
    expect(trechoDaQuestao(tr('14', 'Durante uma atividade, os alunos mediram a massa de um objeto.'))).toBe('Durante uma atividade, os alunos mediram a massa de um objeto.');
    expect(trechoDaQuestao(tr('Read the text and answer questions 12 and 13.', 'Water on the Moon could sustain a lunar base, scientists say.'))).toBe('Water on the Moon could sustain a lunar base, scientists say.');
  });
  it('nunca edita o parágrafo por dentro: se ele cita a questão, crédito ou link, fica todo fora', () => {
    expect(trechoDaQuestao(tr('A frase do jornal foi usada na questão 12. Ela discute o sufixo -ção em substantivos abstratos.'))).toBeNull();
    expect(trechoDaQuestao(tr('Leia o texto a seguir. O vírus monkeypox avança no mundo inteiro.'))).toBeNull();
    expect(trechoDaQuestao(tr('No site do programa (www.exemplo.br) há informações para estudantes e pesquisadores.'))).toBeNull();
    expect(trechoDaQuestao(tr('Texto I Jonathan Haidt explica como fazer a geração ansiosa feliz de novo.'))).toBeNull();
  });
  it('tira só as marcas de negrito e itálico, e mantém a lacuna da prova', () => {
    expect(trechoDaQuestao(tr('O **vírus** ~~monkeypox~~ avança e preocupa as autoridades.'))).toBe('O vírus monkeypox avança e preocupa as autoridades.');
    expect(trechoDaQuestao(tr('Paul McCartney ficou famoso como membro da banda ________ nos anos 1960.'))).toBe('Paul McCartney ficou famoso como membro da banda ________ nos anos 1960.');
  });
  it('não pega título curto nem resto de frase', () => {
    expect(trechoDaQuestao(tr('Salmão rosado', 'O salmão nasce no rio, vive no mar e volta para desovar.'))).toBe('O salmão nasce no rio, vive no mar e volta para desovar.');
    expect(trechoDaQuestao(tr('O SOBREVIVENTE', 'e depois disso ninguém mais voltou para casa naquela noite fria.'))).toBeNull();
  });
  it('corta em fim de palavra, com reticências', () => {
    const t = trechoDaQuestao(tr('Palavra '.repeat(80)))!;
    expect(t.length).toBeLessThanOrEqual(MAX_TRECHO + 1);
    expect(t.endsWith('Palavra…')).toBe(true);
  });
  it('pega a palavra "questão" no sentido comum', () => {
    expect(trechoDaQuestao(tr('Ciência não é questão de fé, mas há muitos jeitos de acreditar em algo.'))).toBe('Ciência não é questão de fé, mas há muitos jeitos de acreditar em algo.');
  });
  it('não usa item solto de lista nem texto com acento quebrado do PDF', () => {
    expect(trechoDaQuestao(tr('( ) A queda do oxigênio dissolvido não interfere na atividade das bactérias.'))).toBeNull();
    expect(trechoDaQuestao(tr('I. Em “Até que, de dor e cansaço, ambos cochilam”, a palavra destacada é um adjetivo.'))).toBeNull();
    expect(trechoDaQuestao(tr('Nela, at´e agora, n˜ao pudemos saber que haja ouro, nem prata, nem coisa alguma.'))).toBeNull();
  });
  it('referência bibliográfica, rótulo de excerto e instrução no meio ficam fora', () => {
    expect(trechoDaQuestao(tr('Leia o texto a seguir. O príncipe deve ser temido e amado.', 'MAQUIAVEL, N. Comentários sobre a primeira década de Tito Lívio. Brasília: UnB, 1994. p. 32.'))).toBeNull();
    expect(trechoDaQuestao(tr('Excerto 1 A cidade cresceu depressa demais naqueles anos de ouro.'))).toBeNull();
    expect(trechoDaQuestao(tr('Trecho (1) O livro é uma coleção dedicada à divulgação do conhecimento.'))).toBeNull();
    expect(trechoDaQuestao(tr('Trecho de “A Marselhesa (Hino Nacional Francês traduzido)”:'))).toBeNull();
    expect(trechoDaQuestao(tr('A seca atingiu o sertão em 1915. Leia o trecho e responda ao que se pede.'))).toBeNull();
    expect(trechoDaQuestao(tr('Com base no texto a seguir, identifique a ideia central do autor:'))).toBeNull();
  });
  it('mantém as lacunas do jeito da prova, mesmo com duas no parágrafo', () => {
    const p = 'A planta é formada pelo _____. As folhas são sustentadas pelo _____ durante o crescimento.';
    expect(trechoDaQuestao(tr(p))).toBe(p);
  });
});
