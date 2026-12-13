import { describe, expect, it } from 'vitest';
import { MAX_TRECHO, trechoDaQuestao } from '../logica/trecho';

const tr = (...t: string[]) => ({ transcricao: { enun: t.map((x) => ({ a: 'e' as const, t: x })), alts: {} } });

describe('trecho do enunciado no bloco Revise seus erros', () => {
  it('questão sem transcrição (só print) não tem trecho', () => {
    expect(trechoDaQuestao({})).toBeNull();
    expect(trechoDaQuestao(tr())).toBeNull();
  });
  it('pula cabeçalho da prova, número da questão e instrução de leitura', () => {
    const t = trechoDaQuestao(tr('BIOLOGIA - QUESTÕES 01 A 15', 'Questão 12', 'Leia o texto a seguir.', 'A hemofilia é uma doença genética ligada ao X.'));
    expect(t).toBe('A hemofilia é uma doença genética ligada ao X.');
  });
  it('nunca mostra o número da questão', () => {
    // parágrafo curto que cita a questão é instrução e sai; no longo, só o "questão 12" sai
    expect(trechoDaQuestao(tr('Com base no texto, responda à questão 12 e 13.', 'O sufixo destacado forma substantivos.'))).toBe('O sufixo destacado forma substantivos.');
    const t = trechoDaQuestao(tr('A frase do jornal foi usada na questão 12 do caderno. Ela discute o uso do sufixo -ção na formação de substantivos abstratos a partir de verbos, um processo muito produtivo na língua portuguesa e comum em textos jornalísticos.'))!;
    expect(t.startsWith('Ela discute o uso do sufixo')).toBe(true);
    expect(t).not.toMatch(/quest(ão|ões)\s*\d/i);
    expect(trechoDaQuestao(tr('1) ' + 'Em comparação com outros estados, Santa Catarina possui rede urbana menos concentrada. '.repeat(4)))).not.toMatch(/^1\)/);
  });
  it('tira a frase de instrução do começo do parágrafo e as marcas de negrito e itálico', () => {
    expect(trechoDaQuestao(tr('Leia o texto a seguir. O **vírus** ~~monkeypox~~ avança.'))).toBe('O vírus monkeypox avança.');
  });
  it('corta em fim de palavra, com reticências', () => {
    const t = trechoDaQuestao(tr('palavra '.repeat(80)))!;
    expect(t.length).toBeLessThanOrEqual(MAX_TRECHO + 1);
    expect(t.endsWith('palavra…')).toBe(true);
  });
  it('junta o parágrafo seguinte quando o primeiro é só um título curto', () => {
    expect(trechoDaQuestao(tr('Salmão rosado', 'O salmão nasce no rio e vive no mar.'))).toBe('Salmão rosado. O salmão nasce no rio e vive no mar.');
  });
  it('número da questão sozinho, instrução em inglês, crédito e link ficam fora', () => {
    expect(trechoDaQuestao(tr('14', 'Durante uma atividade, os alunos mediram a massa.'))).toBe('Durante uma atividade, os alunos mediram a massa.');
    expect(trechoDaQuestao(tr('16 Uma família viajou de carro por 300 km.'))).toBe('Uma família viajou de carro por 300 km.');
    expect(trechoDaQuestao(tr('/2027.1) Assinale a alternativa de acordo com as leis da termodinâmica:'))).toBe('Assinale a alternativa de acordo com as leis da termodinâmica:');
    expect(trechoDaQuestao(tr('As questões de 11 a 15 referem-se às obras indicadas. Macunaíma é a obra de Mário de Andrade lida aqui.'))).toBe('Macunaíma é a obra de Mário de Andrade lida aqui.');
    expect(trechoDaQuestao(tr('Read the text and answer questions 12 and 13.', 'Water on the Moon could sustain a lunar base.'))).toBe('Water on the Moon could sustain a lunar base.');
    expect(trechoDaQuestao(tr('https://portal.exemplo.org/obra. Acesso em: 15 abr. 2024.', 'A obra dialoga com o neoconcretismo.'))).toBe('A obra dialoga com o neoconcretismo.');
    expect(trechoDaQuestao(tr('INSTRUÇÃO: Leia o texto para responder às questões 3 e 4. O texto trata da seca.'))).toBe('O texto trata da seca.');
  });
  it('data no começo do parágrafo não é confundida com número da questão', () => {
    expect(trechoDaQuestao(tr('9 de maio de 1888 marcou o fim da escravidão no Brasil.'))).toBe('9 de maio de 1888 marcou o fim da escravidão no Brasil.');
  });
  it('frase que cita a questão pelo número sai inteira, sem deixar buraco', () => {
    const t = trechoDaQuestao(tr('Leia o poema de Conceição Evaristo para responder à questão 5. Vozes-mulheres: a voz de minha bisavó ecoou criança nos porões do navio.'))!;
    expect(t).toBe('Vozes-mulheres: a voz de minha bisavó ecoou criança nos porões do navio.');
    expect(t).not.toMatch(/ \.|à \./);
  });
});
