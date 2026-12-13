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
    const t = trechoDaQuestao(tr('A frase do jornal, usada na questão 12, discute o uso do sufixo -ção na formação de substantivos abstratos a partir de verbos, um processo muito produtivo na língua portuguesa e comum em textos jornalísticos.'))!;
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
    expect(trechoDaQuestao(tr('Salmão rosado', 'O salmão nasce no rio e vive no mar.'))).toBe('Salmão rosado O salmão nasce no rio e vive no mar.');
  });
});
